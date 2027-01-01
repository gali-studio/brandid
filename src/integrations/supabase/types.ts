export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      access_sessions: {
        Row: {
          brand_book_id: string
          country: string | null
          created_at: string
          device: string | null
          duration_seconds: number
          id: string
          referrer: string | null
          sections_viewed: number
          visitor_name: string | null
          visitor_role: string | null
          visits_count: number
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          country?: string | null
          created_at?: string
          device?: string | null
          duration_seconds?: number
          id?: string
          referrer?: string | null
          sections_viewed?: number
          visitor_name?: string | null
          visitor_role?: string | null
          visits_count?: number
        }
        Update: {
          brand_book_id?: string
          country?: string | null
          created_at?: string
          device?: string | null
          duration_seconds?: number
          id?: string
          referrer?: string | null
          sections_viewed?: number
          visitor_name?: string | null
          visitor_role?: string | null
          visits_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "access_sessions_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_actions: {
        Row: {
          action: string
          admin_id: string
          brand_book_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          brand_book_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
        }
        Update: {
          action?: string
          admin_id?: string
          brand_book_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      assets: {
        Row: {
          brand_book_id: string
          cdn_url: string | null
          created_at: string
          expires_at: string | null
          file_url: string | null
          format: string
          hits: number
          id: string
          name: string
          size_bytes: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          cdn_url?: string | null
          created_at?: string
          expires_at?: string | null
          file_url?: string | null
          format?: string
          hits?: number
          id?: string
          name: string
          size_bytes?: number
          type?: string
          updated_at?: string
        }
        Update: {
          brand_book_id?: string
          cdn_url?: string | null
          created_at?: string
          expires_at?: string | null
          file_url?: string | null
          format?: string
          hits?: number
          id?: string
          name?: string
          size_bytes?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assets_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_book_changelog: {
        Row: {
          action: string
          brand_book_id: string
          created_at: string
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          user_id: string | null
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          brand_book_id: string
          created_at?: string
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          action?: string
          brand_book_id?: string
          created_at?: string
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      brand_book_invitations: {
        Row: {
          accepted_at: string | null
          brand_book_id: string
          created_at: string
          email: string
          expires_at: string | null
          id: string
          invited_by: string | null
          role: string
          token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          brand_book_id: string
          created_at?: string
          email: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          role?: string
          token?: string
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          brand_book_id?: string
          created_at?: string
          email?: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          role?: string
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_book_invitations_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_book_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_book_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_books: {
        Row: {
          assets_count: number
          chapters_count: number
          country: string | null
          created_at: string
          custom_slug: string | null
          description: string
          id: string
          members_count: number
          name: string
          primary_color: string
          scheduled_at: string | null
          score: number
          sector: string | null
          share_password: string | null
          share_token: string | null
          slug: string
          status: string
          tags: string[]
          unresolved_comments: number
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          assets_count?: number
          chapters_count?: number
          country?: string | null
          created_at?: string
          custom_slug?: string | null
          description?: string
          id?: string
          members_count?: number
          name: string
          primary_color?: string
          scheduled_at?: string | null
          score?: number
          sector?: string | null
          share_password?: string | null
          share_token?: string | null
          slug: string
          status?: string
          tags?: string[]
          unresolved_comments?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          assets_count?: number
          chapters_count?: number
          country?: string | null
          created_at?: string
          custom_slug?: string | null
          description?: string
          id?: string
          members_count?: number
          name?: string
          primary_color?: string
          scheduled_at?: string | null
          score?: number
          sector?: string | null
          share_password?: string | null
          share_token?: string | null
          slug?: string
          status?: string
          tags?: string[]
          unresolved_comments?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_books_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_score_history: {
        Row: {
          assets_score: number | null
          brand_book_id: string
          id: string
          score: number
          sections_score: number | null
          snapshot_at: string
        }
        ComputedFields: never
        Insert: {
          assets_score?: number | null
          brand_book_id: string
          id?: string
          score?: number
          sections_score?: number | null
          snapshot_at?: string
        }
        Update: {
          assets_score?: number | null
          brand_book_id?: string
          id?: string
          score?: number
          sections_score?: number | null
          snapshot_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_score_history_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          brand_book_id: string
          created_at: string
          id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          created_at?: string
          id?: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          brand_book_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapters_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author_name: string | null
          body: string
          brand_book_id: string
          created_at: string
          id: string
          parent_id: string | null
          resolved_at: string | null
          review_link_id: string | null
          section_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          body: string
          brand_book_id: string
          created_at?: string
          id?: string
          parent_id?: string | null
          resolved_at?: string | null
          review_link_id?: string | null
          section_id: string
          user_id?: string | null
        }
        Update: {
          author_name?: string | null
          body?: string
          brand_book_id?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          resolved_at?: string | null
          review_link_id?: string | null
          section_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_review_link_id_fkey"
            columns: ["review_link_id"]
            isOneToOne: false
            referencedRelation: "review_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      licences: {
        Row: {
          brand_book_id: string
          created_at: string
          id: string
          payer: string
          period_end: string
          period_start: string
          status: Database["public"]["Enums"]["licence_status"]
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          created_at?: string
          id?: string
          payer?: string
          period_end: string
          period_start?: string
          status: Database["public"]["Enums"]["licence_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          brand_book_id?: string
          created_at?: string
          id?: string
          payer?: string
          period_end?: string
          period_start?: string
          status?: Database["public"]["Enums"]["licence_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "licences_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: true
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "licences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      live_cdn_links: {
        Row: {
          asset_id: string | null
          brand_book_id: string
          created_at: string
          format: string
          hits: number
          id: string
          referers: NonNullable<Json>
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          brand_book_id: string
          created_at?: string
          format?: string
          hits?: number
          id?: string
          referers?: NonNullable<Json>
          slug: string
          updated_at?: string
        }
        Update: {
          asset_id?: string | null
          brand_book_id?: string
          created_at?: string
          format?: string
          hits?: number
          id?: string
          referers?: NonNullable<Json>
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_cdn_links_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_cdn_links_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link_page: string | null
          link_param: string | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link_page?: string | null
          link_param?: string | null
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link_page?: string | null
          link_param?: string | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_xof: number
          created_at: string
          id: string
          licence_id: string | null
          provider: string
          provider_transaction_id: string
          raw: Json | null
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          amount_xof: number
          created_at?: string
          id?: string
          licence_id?: string | null
          provider?: string
          provider_transaction_id: string
          raw?: Json | null
          status: string
          workspace_id: string
        }
        Update: {
          amount_xof?: number
          created_at?: string
          id?: string
          licence_id?: string | null
          provider?: string
          provider_transaction_id?: string
          raw?: Json | null
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_licence_id_fkey"
            columns: ["licence_id"]
            isOneToOne: false
            referencedRelation: "licences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      publication_configs: {
        Row: {
          brand_book_id: string
          created_at: string
          expires_at: string | null
          id: string
          layout: string
          link_name: string | null
          password_hash: string | null
          revoked_at: string | null
          scope: string
          selected_ids: string[]
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          created_at?: string
          expires_at?: string | null
          id?: string
          layout?: string
          link_name?: string | null
          password_hash?: string | null
          revoked_at?: string | null
          scope?: string
          selected_ids?: string[]
          token?: string
          updated_at?: string
        }
        Update: {
          brand_book_id?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          layout?: string
          link_name?: string | null
          password_hash?: string | null
          revoked_at?: string | null
          scope?: string
          selected_ids?: string[]
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "publication_configs_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      publication_unlock_attempts: {
        Row: {
          created_at: string
          id: number
          ip_hash: string
          publication_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          ip_hash: string
          publication_id: string
        }
        Update: {
          created_at?: string
          id?: number
          ip_hash?: string
          publication_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "publication_unlock_attempts_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "publication_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      publication_unlocks: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          publication_id: string
          unlock_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          publication_id: string
          unlock_token: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          publication_id?: string
          unlock_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "publication_unlocks_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "publication_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      review_actions: {
        Row: {
          created_at: string
          id: number
          review_link_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          review_link_id: string
        }
        Update: {
          created_at?: string
          id?: number
          review_link_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_actions_review_link_id_fkey"
            columns: ["review_link_id"]
            isOneToOne: false
            referencedRelation: "review_links"
            referencedColumns: ["id"]
          },
        ]
      }
      review_links: {
        Row: {
          brand_book_id: string
          completed_at: string | null
          created_at: string
          created_by: string
          expires_at: string
          id: string
          reviewer_email: string
          reviewer_name: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          brand_book_id: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          reviewer_email: string
          reviewer_name: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          brand_book_id?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          reviewer_email?: string
          reviewer_name?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_links_brand_book_id_fkey"
            columns: ["brand_book_id"]
            isOneToOne: false
            referencedRelation: "brand_books"
            referencedColumns: ["id"]
          },
        ]
      }
      section_blocks: {
        Row: {
          block_type: string
          content: NonNullable<Json>
          created_at: string
          height: number
          id: string
          position: number
          section_id: string
          width: string
        }
        ComputedFields: never
        Insert: {
          block_type?: string
          content?: NonNullable<Json>
          created_at?: string
          height?: number
          id?: string
          position?: number
          section_id: string
          width?: string
        }
        Update: {
          block_type?: string
          content?: NonNullable<Json>
          created_at?: string
          height?: number
          id?: string
          position?: number
          section_id?: string
          width?: string
        }
        Relationships: [
          {
            foreignKeyName: "section_blocks_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      sections: {
        Row: {
          chapter_id: string
          comments_count: number
          content_json: NonNullable<Json>
          content_type: string
          created_at: string
          id: string
          sort_order: number
          title: string
          updated_at: string
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          comments_count?: number
          content_json?: NonNullable<Json>
          content_type?: string
          created_at?: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
          validation_status?: string
        }
        Update: {
          chapter_id?: string
          comments_count?: number
          content_json?: NonNullable<Json>
          content_type?: string
          created_at?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      session_section_views: {
        Row: {
          created_at: string
          duration_seconds: number
          id: string
          section_id: string
          section_title: string
          session_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number
          id?: string
          section_id: string
          section_title: string
          session_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          duration_seconds?: number
          id?: string
          section_id?: string
          section_title?: string
          session_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "session_section_views_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_section_views_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "access_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          features: NonNullable<Json>
          id: string
          max_collaborators: number
          max_projects: number
          plan: Database["public"]["Enums"]["subscription_plan"]
          status: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at: string | null
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          features?: NonNullable<Json>
          id?: string
          max_collaborators?: number
          max_projects?: number
          plan?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          features?: NonNullable<Json>
          id?: string
          max_collaborators?: number
          max_projects?: number
          plan?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      workspace_members: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invitation_token: string | null
          invited_by: string | null
          invited_email: string | null
          role: Database["public"]["Enums"]["workspace_role"]
          status: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invitation_token?: string | null
          invited_by?: string | null
          invited_email?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invitation_token?: string | null
          invited_by?: string | null
          invited_email?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          contact_email: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          id?: string
          name: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      request_account_deletion: { Args: { p_workspace_name: string }; Returns: string }
      cancel_account_deletion: { Args: Record<PropertyKey, never>; Returns: boolean }
      add_review_comment: {
        Args: { p_body: string; p_section_id: string; p_token: string }
        Returns: Json
      }
      admin_end_beta: { Args: { p_brand_book_id: string }; Returns: Json }
      admin_grant_beta: {
        Args: { p_brand_book_id: string; p_months: number }
        Returns: Json
      }
      admin_list_brand_books: {
        Args: Record<PropertyKey, never>
        Returns: {
          brand_book_id: string
          created_at: string
          licence_end: string
          licence_status: string
          name: string
          owner_email: string
          sections_filled: number
          sections_total: number
          status: string
          workspace_name: string
        }[]
      }
      calc_brand_score: { Args: { p_brand_book_id: string }; Returns: number }
      create_review_link: {
        Args: {
          p_brand_book_id: string
          p_reviewer_email: string
          p_reviewer_name: string
        }
        Returns: Json
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_brand_book_by_publication_token: {
        Args: { p_token: string }
        Returns: {
          assets_count: number
          chapters_count: number
          country: string
          created_at: string
          custom_slug: string
          description: string
          id: string
          members_count: number
          name: string
          primary_color: string
          score: number
          sector: string
          slug: string
          status: string
          tags: string[]
          updated_at: string
          workspace_id: string
        }[]
      }
      get_brand_book_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          brand_book_id: string
          brand_book_name: string
          email: string
          id: string
          role: string
          workspace_id: string
          workspace_name: string
        }[]
      }
      get_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          id: string
          invited_email: string
          role: Database["public"]["Enums"]["workspace_role"]
          status: string
          workspace_id: string
          workspace_name: string
        }[]
      }
      get_public_brand_book: {
        Args: { p_share_token: string }
        Returns: {
          assets_count: number
          chapters_count: number
          country: string
          created_at: string
          custom_slug: string
          description: string
          id: string
          members_count: number
          name: string
          primary_color: string
          score: number
          sector: string
          slug: string
          status: string
          tags: string[]
          updated_at: string
          workspace_id: string
        }[]
      }
      get_public_content: {
        Args: { p_token: string; p_unlock?: string }
        Returns: Json
      }
      get_review_content: { Args: { p_token: string }; Returns: Json }
      grant_beta_licence: {
        Args: { p_brand_book_id: string; p_months: number }
        Returns: {
          brand_book_id: string
          created_at: string
          id: string
          payer: string
          period_end: string
          period_start: string
          status: Database["public"]["Enums"]["licence_status"]
          updated_at: string
          workspace_id: string
        }
        SetofOptions: {
          from: "*"
          to: "licences"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_publish_licence: {
        Args: { p_brand_book_id: string }
        Returns: boolean
      }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      notify_review: {
        Args: {
          p_link: Omit<
            Database["public"]["Tables"]["review_links"]["Row"],
            Database["public"]["Tables"]["review_links"]["ComputedFields"]
          >
          p_title: string
          p_type: string
        }
        Returns: undefined
      }
      purge_expired_data: { Args: Record<PropertyKey, never>; Returns: Json }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      resolve_comment: {
        Args: { p_id: string; p_resolved: boolean }
        Returns: Json
      }
      review_link_for_token: {
        Args: { p_token: string }
        Returns: {
          brand_book_id: string
          completed_at: string | null
          created_at: string
          created_by: string
          expires_at: string
          id: string
          reviewer_email: string
          reviewer_name: string
          revoked_at: string | null
          token_hash: string
        }
        SetofOptions: {
          from: "*"
          to: "review_links"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_token_hash: { Args: { p_token: string }; Returns: string }
      review_write_guard: {
        Args: {
          p_link: Omit<
            Database["public"]["Tables"]["review_links"]["Row"],
            Database["public"]["Tables"]["review_links"]["ComputedFields"]
          >
          p_section_id: string
        }
        Returns: string
      }
      revoke_review_link: { Args: { p_id: string }; Returns: Json }
      set_review_decision: {
        Args: { p_decision: string; p_section_id: string; p_token: string }
        Returns: Json
      }
    }
    Enums: {
      licence_status: "beta" | "active" | "grace" | "expired"
      subscription_plan: "starter" | "pro" | "studio" | "bespoke"
      subscription_status: "active" | "trial" | "expired" | "cancelled"
      workspace_role: "viewer" | "editor" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      licence_status: ["beta", "active", "grace", "expired"],
      subscription_plan: ["starter", "pro", "studio", "bespoke"],
      subscription_status: ["active", "trial", "expired", "cancelled"],
      workspace_role: ["viewer", "editor", "admin"],
    },
  },
} as const
