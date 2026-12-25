import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type SubmissionRow = {
  id: string;
  full_name: string | null;
  member_email: string | null;
  wilaya: string | null;
  specialty: string | null;
  contact_info: string | null;
  phone: string | null;
  portfolio_url: string | null;
  notes: string | null;
  request_type: "join_club" | "national_network" | "production_service" | "initiative" | null;
  status: "pending" | "approved" | "rejected" | null;
  created_at: string;
};

export type ProjectRow = {
  id: string;
  title: string;
  category: string | null;
  creator_name: string | null;
  media_url: string | null;
  thumbnail_url: string | null;
  description: string | null;
  created_at: string;
};

export type NewsWorkshopRow = {
  id: string;
  title: string;
  type: "news" | "workshop" | null;
  event_date: string | null;
  date: string | null;
  published_at: string | null;
  summary: string | null;
  description: string | null;
  image_url: string | null;
  category: string | null;
  created_at: string;
};

export type SiteStatsRow = {
  id: number;
  members_count: number;
  wilayas_count: number;
  projects_count: number;
  workshops_count: number;
  updated_at: string;
};

export type ActivityCompetitionRow = {
  id: string;
  title: string;
  kind: "competition" | "activity";
  theme: string | null;
  description: string | null;
  rules: string | null;
  prizes: string | null;
  status: "open" | "ongoing" | "soon" | "closed";
  start_date: string | null;
  end_date: string | null;
  location_or_link: string | null;
  cover_image_url: string | null;
  is_published: boolean;
  winner_name: string | null;
  winner_work_title: string | null;
  created_at: string;
  updated_at: string;
};

export type MemberWorkRow = {
  id: string;
  member_user_id: string | null;
  member_email: string;
  creator_name: string;
  creator_wilaya: string | null;
  title: string;
  category: string;
  description: string;
  media_url: string;
  thumbnail_url: string | null;
  competition_id: string | null;
  competition_title: string | null;
  status: "pending" | "approved" | "rejected";
  is_featured: boolean;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
};

export type ConversationRow = {
  id: string;
  member_email: string;
  member_name: string;
  created_at: string;
  last_message_at: string | null;
  last_sender_role: "member" | "admin" | null;
};

export type MessageRow = {
  id: string;
  conversation_id: string;
  sender_role: "member" | "admin";
  sender_user_id: string | null;
  body: string;
  created_at: string;
};

export type PublicNetworkCreatorRow = {
  id: string;
  full_name: string | null;
  wilaya: string | null;
  specialty: string | null;
  notes: string | null;
  portfolio_url: string | null;
  created_at: string;
};

export type PublicNationalNetworkRow = {
  id: string;
  full_name: string | null;
  wilaya: string | null;
  specialty: string | null;
  portfolio_url: string | null;
  created_at: string;
};

export type PublicMemberWorkRow = {
  id: string;
  thumbnail_url: string | null;
  category: string;
  is_featured: boolean;
  creator_name: string;
  creator_wilaya: string | null;
  title: string;
  competition_title: string | null;
  description: string;
  media_url: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      submissions: { Row: SubmissionRow; Insert: Omit<SubmissionRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<SubmissionRow>; Relationships: [] };
      projects: { Row: ProjectRow; Insert: Omit<ProjectRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<ProjectRow>; Relationships: [] };
      news_workshops: { Row: NewsWorkshopRow; Insert: Omit<NewsWorkshopRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<NewsWorkshopRow>; Relationships: [] };
      site_stats: { Row: SiteStatsRow; Insert: Partial<SiteStatsRow> & Pick<SiteStatsRow, "id">; Update: Partial<SiteStatsRow>; Relationships: [] };
      activities_competitions: {
        Row: ActivityCompetitionRow;
        Insert: Omit<ActivityCompetitionRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<ActivityCompetitionRow>;
        Relationships: [];
      };
      member_works: {
        Row: MemberWorkRow;
        Insert: Omit<MemberWorkRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<MemberWorkRow>;
        Relationships: [];
      };
      conversations: {
        Row: ConversationRow;
        Insert: Pick<ConversationRow, "member_email" | "member_name"> &
          Partial<Omit<ConversationRow, "member_email" | "member_name">>;
        Update: Partial<ConversationRow>;
        Relationships: [];
      };
      messages: {
        Row: MessageRow;
        Insert: Pick<MessageRow, "conversation_id" | "sender_role" | "body"> &
          Partial<Pick<MessageRow, "id" | "sender_user_id" | "created_at">>;
        Update: Partial<MessageRow>;
        Relationships: [];
      };
    };
    Views: {
      public_network_creators: { Row: PublicNetworkCreatorRow; Relationships: [] };
      public_national_network: { Row: PublicNationalNetworkRow; Relationships: [] };
      public_member_works: { Row: PublicMemberWorkRow; Relationships: [] };
    };
    Functions: Record<string, never>;
  };
};

let browserClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!browserClient) browserClient = createClient<Database>(url, key);
  return browserClient;
}
