export type BusinessIndustry =
  | "clinic"
  | "gym"
  | "restaurant"
  | "salon"
  | "real_estate"
  | "retail"
  | "other";

export type ReviewPlatform =
  | "google"
  | "practo"
  | "magicbricks"
  | "justdial"
  | "zomato";

export type FeedbackRequestStatus = "active" | "expired";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      businesses: {
        Row: {
          id: string;
          owner_user_id: string;
          name: string;
          industry: BusinessIndustry;
          city: string;
          owner_phone_e164: string;
          primary_review_platform: ReviewPlatform;
          review_url: string | null;
          onboarding_completed_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id: string;
          name: string;
          industry: BusinessIndustry;
          city: string;
          owner_phone_e164: string;
          primary_review_platform: ReviewPlatform;
          review_url?: string | null;
          onboarding_completed_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_user_id?: string;
          name?: string;
          industry?: BusinessIndustry;
          city?: string;
          owner_phone_e164?: string;
          primary_review_platform?: ReviewPlatform;
          review_url?: string | null;
          onboarding_completed_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      feedback_requests: {
        Row: {
          id: string;
          business_id: string;
          token: string;
          label: string | null;
          status: FeedbackRequestStatus;
          created_at: string;
          expires_at: string | null;
        };
        Insert: {
          id?: string;
          business_id: string;
          token: string;
          label?: string | null;
          status?: FeedbackRequestStatus;
          created_at?: string;
          expires_at?: string | null;
        };
        Update: {
          id?: string;
          business_id?: string;
          token?: string;
          label?: string | null;
          status?: FeedbackRequestStatus;
          created_at?: string;
          expires_at?: string | null;
        };
        Relationships: [];
      };
      feedback_responses: {
        Row: {
          id: string;
          request_id: string;
          business_id: string;
          rating: number;
          comment: string | null;
          cta_clicked: boolean;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          business_id: string;
          rating: number;
          comment?: string | null;
          cta_clicked?: boolean;
          resolved_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          request_id?: string;
          business_id?: string;
          rating?: number;
          comment?: string | null;
          cta_clicked?: boolean;
          resolved_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_feedback_request_info: {
        Args: { p_token: string };
        Returns: {
          valid: boolean;
          expired: boolean;
          business_name: string | null;
        };
      };
      submit_feedback: {
        Args: { p_token: string; p_rating: number; p_comment: string | null };
        Returns: {
          ok: boolean;
          error: string | null;
          review_url: string | null;
          response_id: string | null;
        };
      };
      mark_cta_clicked: {
        Args: { p_response_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      business_industry: BusinessIndustry;
      review_platform: ReviewPlatform;
      feedback_request_status: FeedbackRequestStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
