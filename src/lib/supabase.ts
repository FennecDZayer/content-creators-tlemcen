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

export type PublicNetworkCreatorRow = {
  id: string;
  full_name: string | null;
  wilaya: string | null;
  specialty: string | null;
  notes: string | null;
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
      submissions: { Row: SubmissionRow; Insert: Omit<SubmissionRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<SubmissionRow> };
      projects: { Row: ProjectRow; Insert: Omit<ProjectRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<ProjectRow> };
      news_workshops: { Row: NewsWorkshopRow; Insert: Omit<NewsWorkshopRow, "id" | "created_at"> & { id?: string; created_at?: string }; Update: Partial<NewsWorkshopRow> };
      site_stats: { Row: SiteStatsRow; Insert: Partial<SiteStatsRow> & Pick<SiteStatsRow, "id">; Update: Partial<SiteStatsRow> };
      activities_competitions: {
        Row: ActivityCompetitionRow;
        Insert: Omit<ActivityCompetitionRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<ActivityCompetitionRow>;
      };
      member_works: {
        Row: MemberWorkRow;
        Insert: Omit<MemberWorkRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<MemberWorkRow>;
      };
    };
    Views: {
      public_network_creators: { Row: PublicNetworkCreatorRow };
      public_member_works: { Row: PublicMemberWorkRow };
    };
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
