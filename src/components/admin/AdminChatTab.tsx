"use client";

import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  getSupabaseClient,
  type ConversationRow,
  type MessageRow,
} from "@/lib/supabase";

type AdminChatTabProps = {
  onWaitingCountChange: (count: number) => void;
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

function formatChatTime(date: string) {
  return new Date(date).toLocaleString("ar-DZ", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  });
}

export function AdminChatTab({ onWaitingCountChange }: AdminChatTabProps) {
  const supabase = getSupabaseClient();
  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationRow | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [draft, setDraft] = useState("");
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState("");
  const channelRef = useRef<RealtimeChannel | null>(null);
  const selectedConversationIdRef = useRef<string | null>(null);
  const mountedRef = useRef(false);
  const sendingRef = useRef(false);
  const lastSentAtRef = useRef(0);
  const conversationFetchRef = useRef(0);
  const onWaitingCountChangeRef = useRef(onWaitingCountChange);

  useEffect(() => {
    onWaitingCountChangeRef.current = onWaitingCountChange;
  }, [onWaitingCountChange]);

  const addMessage = useCallback((message: MessageRow) => {
    setMessages((current) => mergeMessages(current, [message]));
  }, []);

  const refreshConversations = useCallback(async () => {
    if (!supabase) {
      setFeedback("تعذر تحميل المحادثات.");
      setLoadingConversations(false);
      return;
    }

    const requestId = ++conversationFetchRef.current;
    const { data, error } = await supabase
      .from("conversations")
      .select("id,member_email,member_name,created_at,last_message_at,last_sender_role")
      .order("last_message_at", { ascending: false, nullsFirst: false });

    if (!mountedRef.current || requestId !== conversationFetchRef.current) return;
    if (error) {
      setFeedback("تعذر تحميل المحادثات.");
      setLoadingConversations(false);
      return;
    }

    const rows = data || [];
    setConversations(rows);
    onWaitingCountChangeRef.current(rows.filter((conversation) => conversation.last_sender_role === "member").length);
    setLoadingConversations(false);
  }, [supabase]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!supabase || channelRef.current) return;

    const channel = supabase
      .channel("admin-chat")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          if (!mountedRef.current || !isMessageRow(payload.new)) return;
          if (selectedConversationIdRef.current === payload.new.conversation_id) {
            addMessage(payload.new);
          } else {
            void refreshConversations();
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "conversations" },
        () => void refreshConversations(),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "conversations" },
        () => void refreshConversations(),
      );

    channelRef.current = channel;
    channel.subscribe((status) => {
      if (mountedRef.current && (status === "CHANNEL_ERROR" || status === "TIMED_OUT")) {
        setFeedback("تعذر الاتصال المباشر بالمحادثات.");
      }
    });

    return () => {
      if (channelRef.current === channel) {
        channelRef.current = null;
        void supabase.removeChannel(channel);
      }
    };
  }, [addMessage, refreshConversations, supabase]);

  useEffect(() => {
    void Promise.resolve().then(refreshConversations);
  }, [refreshConversations]);

  useEffect(() => {
    if (!selectedConversation || !supabase) return;
    let isCurrent = true;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id,conversation_id,sender_role,sender_user_id,body,created_at")
        .eq("conversation_id", selectedConversation.id)
        .order("created_at", { ascending: true })
        .limit(200);

      if (!isCurrent || !mountedRef.current) return;
      if (error) {
        setFeedback("تعذر تحميل الرسائل.");
      } else {
        setMessages((current) => mergeMessages(current, data || []));
      }
      setLoadingMessages(false);
    };

    void loadMessages();
    return () => {
      isCurrent = false;
    };
  }, [selectedConversation, supabase]);

  const openConversation = (conversation: ConversationRow) => {
    selectedConversationIdRef.current = conversation.id;
    setSelectedConversation(conversation);
    setMessages([]);
    setDraft("");
    setFeedback("");
    setConfirmDelete(false);
    setLoadingMessages(true);
  };

  const sendMessage = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const body = draft.trim();
    if (!selectedConversation || !body || body.length > 2000 || sendingRef.current || !supabase) return;

    const now = Date.now();
    if (now - lastSentAtRef.current < 1500) {
      setFeedback("يرجى الانتظار قليلاً قبل إرسال رسالة أخرى.");
      return;
    }

    lastSentAtRef.current = now;
    sendingRef.current = true;
    setSending(true);
    setFeedback("");

    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: selectedConversation.id,
          sender_role: "admin",
          body,
        })
        .select("id,conversation_id,sender_role,sender_user_id,body,created_at")
        .single();

      if (!mountedRef.current) return;
      if (error || !data) {
        setFeedback("تعذر إرسال الرسالة.");
        return;
      }

      addMessage(data);
      setDraft("");
    } catch {
      if (mountedRef.current) setFeedback("تعذر إرسال الرسالة.");
    } finally {
      sendingRef.current = false;
      if (mountedRef.current) setSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const deleteConversation = async () => {
    if (!selectedConversation || !supabase || deleting) return;
    setDeleting(true);
    setFeedback("");

    try {
      const { error } = await supabase
        .from("conversations")
        .delete()
        .eq("id", selectedConversation.id);

      if (!mountedRef.current) return;
      if (error) {
        setFeedback("تعذر حذف المحادثة.");
        return;
      }

      const remaining = conversations.filter((conversation) => conversation.id !== selectedConversation.id);
      setConversations(remaining);
      onWaitingCountChange(remaining.filter((conversation) => conversation.last_sender_role === "member").length);
      selectedConversationIdRef.current = null;
      setSelectedConversation(null);
      setMessages([]);
      setDraft("");
      setConfirmDelete(false);
    } catch {
      if (mountedRef.current) setFeedback("تعذر حذف المحادثة.");
    } finally {
      if (mountedRef.current) setDeleting(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.5fr)]" dir="rtl">
      <section className="overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#071120]/55">
        <header className="border-b border-[#D4AF37]/15 px-4 py-3">
          <h2 className="font-bold text-[#F3D06B]">المحادثات</h2>
        </header>
        {feedback && !selectedConversation ? (
          <p role="alert" className="mx-3 mt-3 rounded-xl border border-red-400/25 bg-red-400/10 px-3 py-2 text-sm text-red-200">
            {feedback}
          </p>
        ) : null}
        <div className="max-h-[36rem] overflow-y-auto">
          {loadingConversations ? (
            <p className="p-5 text-center text-sm text-slate-400">جارٍ تحميل المحادثات...</p>
          ) : conversations.length === 0 ? (
            <p className="p-5 text-center text-sm text-slate-400">لا توجد محادثات حالياً.</p>
          ) : (
            conversations.map((conversation) => {
              const isSelected = selectedConversation?.id === conversation.id;
              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => openConversation(conversation)}
                  className={`w-full border-b border-white/5 px-4 py-3 text-right transition hover:bg-white/5 ${
                    isSelected ? "bg-[#D4AF37]/10" : ""
                  }`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[#F8FAFC]">{conversation.member_name}</span>
                    {conversation.last_sender_role === "member" ? (
                      <span className="shrink-0 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/15 px-2 py-1 text-[10px] font-bold text-[#F3D06B]">
                        بانتظار الرد
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block break-all text-xs text-slate-400" dir="ltr">
                    {conversation.member_email}
                  </span>
                  <time className="mt-2 block text-[11px] text-slate-500">
                    {formatChatTime(conversation.last_message_at || conversation.created_at)}
                  </time>
                </button>
              );
            })
          )}
        </div>
      </section>

      <section className="flex min-h-[30rem] flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#071120]/55">
        {selectedConversation ? (
          <>
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/15 px-4 py-3">
              <div>
                <h2 className="font-bold text-[#F8FAFC]">{selectedConversation.member_name}</h2>
                <p className="mt-1 break-all text-xs text-slate-400" dir="ltr">
                  {selectedConversation.member_email}
                </p>
              </div>
              {confirmDelete ? (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تأكيد حذف المحادثة">
                  <span className="text-xs text-red-200">حذف هذه المحادثة؟</span>
                  <button
                    type="button"
                    onClick={() => void deleteConversation()}
                    disabled={deleting || sending}
                    className="rounded-lg bg-red-500/20 px-3 py-2 text-xs font-bold text-red-200 disabled:opacity-50"
                  >
                    {deleting ? "جارٍ الحذف..." : "تأكيد الحذف"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={deleting}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-400/25 px-3 py-2 text-xs font-bold text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  حذف المحادثة
                </button>
              )}
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {loadingMessages ? (
                <p className="py-8 text-center text-sm text-slate-400">جارٍ تحميل الرسائل...</p>
              ) : messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">لا توجد رسائل في هذه المحادثة.</p>
              ) : (
                messages.map((message) => {
                  const isAdminMessage = message.sender_role === "admin";
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isAdminMessage ? "justify-start" : "justify-end"}`}
                      dir="ltr"
                    >
                      <article
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          isAdminMessage
                            ? "rounded-bl-md bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]"
                            : "rounded-br-md border border-white/10 bg-[#071120]/90 text-slate-100"
                        }`}
                        dir="rtl"
                      >
                        {isAdminMessage ? (
                          <p className="mb-1 text-xs font-bold text-[#071120]/70">الإدارة</p>
                        ) : null}
                        <p className="whitespace-pre-wrap break-words text-sm leading-7" dir="auto">
                          {message.body}
                        </p>
                        <time
                          className={`mt-2 block text-left text-[10px] ${
                            isAdminMessage ? "text-[#071120]/65" : "text-slate-400"
                          }`}
                          dateTime={message.created_at}
                          dir="ltr"
                        >
                          {formatChatTime(message.created_at)}
                        </time>
                      </article>
                    </div>
                  );
                })
              )}
            </div>

            {feedback ? (
              <p role="alert" className="mx-4 mb-3 rounded-xl border border-red-400/25 bg-red-400/10 px-3 py-2 text-sm text-red-200">
                {feedback}
              </p>
            ) : null}

            <form onSubmit={(event) => void sendMessage(event)} className="border-t border-[#D4AF37]/15 p-3">
              <label htmlFor="admin-chat-message" className="sr-only">رسالتك للإدارة</label>
              <textarea
                id="admin-chat-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={2000}
                rows={3}
                disabled={loadingMessages || sending || deleting}
                placeholder="اكتب رسالتك..."
                className="w-full resize-y rounded-xl border border-[#D4AF37]/20 bg-[#0D1B30]/80 px-3 py-2.5 text-sm leading-6 text-[#F8FAFC] outline-none placeholder:text-slate-500 focus:border-[#D4AF37]/55 disabled:opacity-60"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400" aria-live="polite">
                  {draft.length}/2000
                </span>
                <button
                  type="submit"
                  disabled={loadingMessages || sending || deleting || !draft.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] px-4 py-2 text-sm font-bold text-[#071120] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={15} />
                  {sending ? "جارٍ الإرسال..." : "إرسال"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center text-sm text-slate-400">
            <div>
              <MessageSquare className="mx-auto mb-3 text-[#D4AF37]/65" size={28} />
              اختر محادثة لعرض الرسائل.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
