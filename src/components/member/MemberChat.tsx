"use client";

import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseClient, type MessageRow } from "@/lib/supabase";

type MemberChatProps = {
  memberEmail: string;
  memberName: string;
};

type ChatFeedback = {
  type: "error";
  message: string;
};

function mergeMessages(current: MessageRow[], incoming: MessageRow[]) {
  const messagesById = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) messagesById.set(message.id, message);
  return [...messagesById.values()].sort((left, right) =>
    left.created_at.localeCompare(right.created_at),
  );
}

function isMessageRow(message: Record<string, unknown>): message is MessageRow {
  return (
    typeof message.id === "string" &&
    typeof message.conversation_id === "string" &&
    (message.sender_role === "member" || message.sender_role === "admin") &&
    (typeof message.sender_user_id === "string" || message.sender_user_id === null) &&
    typeof message.body === "string" &&
    typeof message.created_at === "string"
  );
}

function formatMessageTime(createdAt: string) {
  return new Date(createdAt).toLocaleString("ar-DZ", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  });
}

export function MemberChat({ memberEmail, memberName }: MemberChatProps) {
  const supabase = getSupabaseClient();
  const normalizedEmail = memberEmail.trim().toLowerCase();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [conversationReady, setConversationReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<ChatFeedback | null>(null);
  const activeChannelRef = useRef<{
    conversationId: string;
    channel: RealtimeChannel;
  } | null>(null);
  const sendingRef = useRef(false);
  const isMountedRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const addMessages = useCallback((incoming: MessageRow[]) => {
    setMessages((current) => mergeMessages(current, incoming));
  }, []);

  const subscribeToConversation = useCallback((id: string) => {
    if (!supabase || !isMountedRef.current) return;
    const activeChannel = activeChannelRef.current;
    if (activeChannel?.conversationId === id) return;
    if (activeChannel) {
      activeChannelRef.current = null;
      void supabase.removeChannel(activeChannel.channel);
    }

    const channel = supabase
      .channel(`chat-${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${id}`,
        },
        (payload) => {
          if (isMessageRow(payload.new)) addMessages([payload.new]);
        },
      );

    activeChannelRef.current = { conversationId: id, channel };
    channel.subscribe((status) => {
      if (
        isMountedRef.current &&
        (status === "CHANNEL_ERROR" || status === "TIMED_OUT")
      ) {
        setFeedback({
          type: "error",
          message: "تعذر الاتصال المباشر بالمحادثة. يمكنك متابعة إرسال رسالتك.",
        });
      }
    });
  }, [addMessages, supabase]);

  useEffect(() => {
    if (conversationId) subscribeToConversation(conversationId);
  }, [conversationId, subscribeToConversation]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      const activeChannel = activeChannelRef.current;
      if (activeChannel) {
        activeChannelRef.current = null;
        void supabase?.removeChannel(activeChannel.channel);
      }
    };
  }, [supabase]);

  useEffect(() => {
    let isCurrent = true;

    const previousChannel = activeChannelRef.current;
    if (previousChannel) {
      activeChannelRef.current = null;
      void supabase?.removeChannel(previousChannel.channel);
    }

    const loadConversation = async () => {
      if (!supabase || !normalizedEmail) {
        setFeedback({ type: "error", message: "تعذر التحقق من بريد العضو." });
        setLoading(false);
        return;
      }

      const { data: conversation, error: conversationError } = await supabase
        .from("conversations")
        .select("id")
        .eq("member_email", normalizedEmail)
        .maybeSingle();

      if (!isCurrent) return;
      if (conversationError) {
        setFeedback({
          type: "error",
          message: "تعذر تحميل المحادثة، حاول مجدداً.",
        });
        setLoading(false);
        return;
      }

      if (!conversation) {
        setConversationReady(true);
        setLoading(false);
        return;
      }

      setConversationId(conversation.id);
      setConversationReady(true);
      subscribeToConversation(conversation.id);

      const { data: history, error: historyError } = await supabase
        .from("messages")
        .select("id,conversation_id,sender_role,sender_user_id,body,created_at")
        .eq("conversation_id", conversation.id)
        .order("created_at", { ascending: true })
        .limit(200);

      if (!isCurrent) return;
      if (historyError) {
        setFeedback({
          type: "error",
          message: "تعذر تحميل الرسائل، حاول مجدداً.",
        });
      } else {
        setMessages((current) => mergeMessages(current, history || []));
      }
      setLoading(false);
    };

    void loadConversation();
    return () => {
      isCurrent = false;
    };
  }, [normalizedEmail, subscribeToConversation, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const sendMessage = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const body = draft.trim();
    if (!body || body.length > 2000 || !conversationReady || sendingRef.current || !supabase) return;

    sendingRef.current = true;
    setSending(true);
    setFeedback(null);

    try {
      let activeConversationId = conversationId;
      if (!activeConversationId) {
        const { data: conversation, error: conversationError } = await supabase
          .from("conversations")
          .insert({ member_email: normalizedEmail, member_name: memberName })
          .select("id")
          .single();

        if (!isMountedRef.current) return;
        if (conversationError || !conversation) {
          setFeedback({
            type: "error",
            message: "تعذر بدء المحادثة، حاول مجدداً.",
          });
          return;
        }

        activeConversationId = conversation.id;
        setConversationId(conversation.id);
        subscribeToConversation(conversation.id);
      }

      const { data: sentMessage, error: messageError } = await supabase
        .from("messages")
        .insert({
          conversation_id: activeConversationId,
          sender_role: "member",
          body,
        })
        .select("id,conversation_id,sender_role,sender_user_id,body,created_at")
        .single();

      if (!isMountedRef.current) return;
      if (messageError || !sentMessage) {
        setFeedback({
          type: "error",
          message: "تعذر إرسال الرسالة، حاول مجدداً.",
        });
        return;
      }

      addMessages([sentMessage]);
      setDraft("");
    } catch {
      if (isMountedRef.current) {
        setFeedback({
          type: "error",
          message: "تعذر إرسال الرسالة، حاول مجدداً.",
        });
      }
    } finally {
      sendingRef.current = false;
      if (isMountedRef.current) setSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  return (
    <section
      id="member-admin-chat"
      dir="rtl"
      aria-label="محادثة مع إدارة النادي"
      className="mt-4 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#0D1B30]/90 shadow-[0_16px_40px_rgba(2,8,23,0.3)]"
    >
      <header className="border-b border-[#D4AF37]/15 px-4 py-3">
        <h2 className="font-bold text-[#F3D06B]">محادثة مع إدارة النادي</h2>
        <p className="mt-1 text-xs text-slate-400">اكتب رسالتك وسيجيبك فريق النادي هنا.</p>
      </header>

      <div className="max-h-96 min-h-40 space-y-3 overflow-y-auto p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">جارٍ تحميل المحادثة...</p>
        ) : messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            اكتب رسالتك وسيردّ عليك فريق النادي
          </p>
        ) : (
          messages.map((message) => {
            const isMemberMessage = message.sender_role === "member";
            return (
              <div
                key={message.id}
                className={`flex ${isMemberMessage ? "justify-end" : "justify-start"}`}
                dir="ltr"
              >
                <article
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    isMemberMessage
                      ? "rounded-br-md bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]"
                      : "rounded-bl-md border border-white/10 bg-[#071120]/80 text-slate-100"
                  }`}
                  dir="rtl"
                >
                  {!isMemberMessage ? (
                    <p className="mb-1 text-xs font-bold text-[#F3D06B]">إدارة النادي</p>
                  ) : null}
                  <p className="whitespace-pre-wrap break-words text-sm leading-7" dir="auto">
                    {message.body}
                  </p>
                  <time
                    className={`mt-2 block text-left text-[10px] ${
                      isMemberMessage ? "text-[#071120]/65" : "text-slate-400"
                    }`}
                    dateTime={message.created_at}
                    dir="ltr"
                  >
                    {formatMessageTime(message.created_at)}
                  </time>
                </article>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {feedback ? (
        <p role="alert" className="mx-4 mb-3 rounded-xl border border-red-400/25 bg-red-400/10 px-3 py-2 text-sm text-red-200">
          {feedback.message}
        </p>
      ) : null}

      <form onSubmit={(event) => void sendMessage(event)} className="border-t border-[#D4AF37]/15 p-3">
        <label htmlFor="member-chat-message" className="sr-only">رسالتك</label>
        <textarea
          id="member-chat-message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={2000}
          rows={3}
          disabled={!conversationReady || sending}
          placeholder="اكتب رسالتك..."
          className="w-full resize-y rounded-xl border border-[#D4AF37]/20 bg-[#071120]/70 px-3 py-2.5 text-sm leading-6 text-[#F8FAFC] outline-none placeholder:text-slate-500 focus:border-[#D4AF37]/55 disabled:opacity-60"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400" aria-live="polite">
            {draft.length}/2000
          </span>
          <button
            type="submit"
            disabled={!conversationReady || sending || !draft.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] px-4 py-2 text-sm font-bold text-[#071120] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={15} />
            {sending ? "جارٍ الإرسال..." : "إرسال"}
          </button>
        </div>
      </form>
    </section>
  );
}
