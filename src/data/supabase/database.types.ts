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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          team_id: string
          title: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          team_id: string
          title: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          team_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          event_id: string
          member_id: string
          present: boolean
          recorded_at: string
          recorded_by: string | null
        }
        Insert: {
          event_id: string
          member_id: string
          present: boolean
          recorded_at?: string
          recorded_by?: string | null
        }
        Update: {
          event_id?: string
          member_id?: string
          present?: boolean
          recorded_at?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      availability: {
        Row: {
          answer: Database["public"]["Enums"]["answer"]
          answered_at: string
          answered_by: string | null
          event_id: string
          member_id: string
        }
        Insert: {
          answer: Database["public"]["Enums"]["answer"]
          answered_at?: string
          answered_by?: string | null
          event_id: string
          member_id: string
        }
        Update: {
          answer?: Database["public"]["Enums"]["answer"]
          answered_at?: string
          answered_by?: string | null
          event_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "availability_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      club_admins: {
        Row: {
          club_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          club_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          club_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_admins_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          added_by: string | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["document_kind"]
          mime_type: string | null
          size_bytes: number | null
          storage_path: string | null
          team_id: string
          title: string
          url: string | null
        }
        Insert: {
          added_by?: string | null
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["document_kind"]
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          team_id: string
          title: string
          url?: string | null
        }
        Update: {
          added_by?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["document_kind"]
          mime_type?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          team_id?: string
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      entitlements: {
        Row: {
          created_at: string
          feature: string
          source: string
          user_id: string
          valid_until: string | null
        }
        Insert: {
          created_at?: string
          feature: string
          source: string
          user_id: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          feature?: string
          source?: string
          user_id?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      event_notes: {
        Row: {
          body: string
          event_id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          body: string
          event_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string
          event_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_notes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_plans: {
        Row: {
          attached_at: string
          attached_by: string | null
          event_id: string
          plan_id: string
        }
        Insert: {
          attached_at?: string
          attached_by?: string | null
          event_id: string
          plan_id: string
        }
        Update: {
          attached_at?: string
          attached_by?: string | null
          event_id?: string
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_plans_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_plans_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      event_reminders: {
        Row: {
          event_id: string
          id: string
          kind: string
          recipients: number
          sent_at: string
          sent_by: string | null
        }
        Insert: {
          event_id: string
          id?: string
          kind: string
          recipients?: number
          sent_at?: string
          sent_by?: string | null
        }
        Update: {
          event_id?: string
          id?: string
          kind?: string
          recipients?: number
          sent_at?: string
          sent_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_reminders_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_series: {
        Row: {
          created_at: string
          created_by: string | null
          duration_minutes: number
          ends_on: string
          id: string
          place: string
          start_time: string
          starts_on: string
          team_id: string
          title: string | null
          type: Database["public"]["Enums"]["event_type"]
          weekdays: number[]
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          duration_minutes: number
          ends_on: string
          id?: string
          place?: string
          start_time: string
          starts_on: string
          team_id: string
          title?: string | null
          type?: Database["public"]["Enums"]["event_type"]
          weekdays: number[]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          duration_minutes?: number
          ends_on?: string
          id?: string
          place?: string
          start_time?: string
          starts_on?: string
          team_id?: string
          title?: string | null
          type?: Database["public"]["Enums"]["event_type"]
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "event_series_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      event_squads: {
        Row: {
          event_id: string
          published_at: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          event_id: string
          published_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          event_id?: string
          published_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_squads_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tasks: {
        Row: {
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          title: string
        }
        Insert: {
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          title: string
        }
        Update: {
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tasks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cancelled_at: string | null
          created_at: string
          created_by: string | null
          detached: boolean
          ends_at: string
          id: string
          note: string | null
          place: string
          series_id: string | null
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          team_id: string
          title: string | null
          type: Database["public"]["Enums"]["event_type"]
          updated_at: string
          venue: Database["public"]["Enums"]["venue"] | null
        }
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          created_by?: string | null
          detached?: boolean
          ends_at: string
          id?: string
          note?: string | null
          place?: string
          series_id?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["event_status"]
          team_id: string
          title?: string | null
          type: Database["public"]["Enums"]["event_type"]
          updated_at?: string
          venue?: Database["public"]["Enums"]["venue"] | null
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          created_by?: string | null
          detached?: boolean
          ends_at?: string
          id?: string
          note?: string | null
          place?: string
          series_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["event_status"]
          team_id?: string
          title?: string | null
          type?: Database["public"]["Enums"]["event_type"]
          updated_at?: string
          venue?: Database["public"]["Enums"]["venue"] | null
        }
        Relationships: [
          {
            foreignKeyName: "events_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_assignments: {
        Row: {
          assigned_by: string | null
          created_at: string
          exercise_id: string
          id: string
          member_id: string | null
          note: string | null
          team_id: string
        }
        Insert: {
          assigned_by?: string | null
          created_at?: string
          exercise_id: string
          id?: string
          member_id?: string | null
          note?: string | null
          team_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          exercise_id?: string
          id?: string
          member_id?: string | null
          note?: string | null
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_assignments_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercise_assignments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercise_assignments_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          archived_at: string | null
          category: string | null
          coaching_points: string | null
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          owner_id: string
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          archived_at?: string | null
          category?: string | null
          coaching_points?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          owner_id: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          coaching_points?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      guardians: {
        Row: {
          created_at: string
          member_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          member_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          member_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guardians_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      join_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          invite_id: string | null
          kind: Database["public"]["Enums"]["join_kind"]
          member_id: string | null
          player_name: string
          status: Database["public"]["Enums"]["request_status"]
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          invite_id?: string | null
          kind: Database["public"]["Enums"]["join_kind"]
          member_id?: string | null
          player_name: string
          status?: Database["public"]["Enums"]["request_status"]
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          invite_id?: string | null
          kind?: Database["public"]["Enums"]["join_kind"]
          member_id?: string | null
          player_name?: string
          status?: Database["public"]["Enums"]["request_status"]
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "join_requests_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "team_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "join_requests_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "join_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      lift_offers: {
        Row: {
          created_at: string
          driver_id: string
          event_id: string
          id: string
          leaves_at: string | null
          note: string | null
          seats: number
        }
        Insert: {
          created_at?: string
          driver_id: string
          event_id: string
          id?: string
          leaves_at?: string | null
          note?: string | null
          seats: number
        }
        Update: {
          created_at?: string
          driver_id?: string
          event_id?: string
          id?: string
          leaves_at?: string | null
          note?: string | null
          seats?: number
        }
        Relationships: [
          {
            foreignKeyName: "lift_offers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      lift_passengers: {
        Row: {
          added_by: string | null
          created_at: string
          event_id: string
          member_id: string
          offer_id: string
        }
        Insert: {
          added_by?: string | null
          created_at?: string
          event_id: string
          member_id: string
          offer_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          event_id?: string
          member_id?: string
          offer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lift_passengers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lift_passengers_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lift_passengers_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "lift_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      lift_requests: {
        Row: {
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          member_id: string
          note: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          member_id: string
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          member_id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lift_requests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lift_requests_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          created_at: string
          display_name: string
          id: string
          left_at: string | null
          number: number | null
          position: string | null
          role: Database["public"]["Enums"]["member_role"]
          team_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          left_at?: string | null
          number?: number | null
          position?: string | null
          role: Database["public"]["Enums"]["member_role"]
          team_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          left_at?: string | null
          number?: number | null
          position?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          team_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          team_id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          team_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          data: Json
          event_id: string | null
          id: string
          pushed_at: string | null
          read_at: string | null
          team_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json
          event_id?: string | null
          id?: string
          pushed_at?: string | null
          read_at?: string | null
          team_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json
          event_id?: string | null
          id?: string
          pushed_at?: string | null
          read_at?: string | null
          team_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_blocks: {
        Row: {
          exercise_id: string | null
          id: string
          minutes: number
          notes: string | null
          plan_id: string
          sort: number
          title: string
        }
        Insert: {
          exercise_id?: string | null
          id?: string
          minutes: number
          notes?: string | null
          plan_id: string
          sort?: number
          title: string
        }
        Update: {
          exercise_id?: string | null
          id?: string
          minutes?: number
          notes?: string | null
          plan_id?: string
          sort?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_blocks_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_blocks_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      poll_options: {
        Row: {
          id: string
          label: string
          poll_id: string
          sort: number
        }
        Insert: {
          id?: string
          label: string
          poll_id: string
          sort?: number
        }
        Update: {
          id?: string
          label?: string
          poll_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          option_id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          closes_at: string | null
          created_at: string
          created_by: string | null
          id: string
          multiple: boolean
          question: string
          team_id: string
        }
        Insert: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          multiple?: boolean
          question: string
          team_id: string
        }
        Update: {
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          multiple?: boolean
          question?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "polls_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          language: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          language?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          language?: string
          user_id?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      read_state: {
        Row: {
          announcements_seen_at: string | null
          chat_seen_at: string | null
          team_id: string
          user_id: string
        }
        Insert: {
          announcements_seen_at?: string | null
          chat_seen_at?: string | null
          team_id: string
          user_id: string
        }
        Update: {
          announcements_seen_at?: string | null
          chat_seen_at?: string | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "read_state_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      squad_members: {
        Row: {
          event_id: string
          member_id: string
          sort: number
          starter: boolean
        }
        Insert: {
          event_id: string
          member_id: string
          sort?: number
          starter?: boolean
        }
        Update: {
          event_id?: string
          member_id?: string
          sort?: number
          starter?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "squad_members_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_squads"
            referencedColumns: ["event_id"]
          },
          {
            foreignKeyName: "squad_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      team_invites: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          kind: Database["public"]["Enums"]["invite_kind"]
          revoked_at: string | null
          team_id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["invite_kind"]
          revoked_at?: string | null
          team_id: string
          token?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["invite_kind"]
          revoked_at?: string | null
          team_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_invites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          archived_at: string | null
          chat_mode: Database["public"]["Enums"]["chat_mode"]
          club_id: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          reminder_hours: number | null
          season_start: string
          sport: string
          timezone: string
        }
        Insert: {
          archived_at?: string | null
          chat_mode?: Database["public"]["Enums"]["chat_mode"]
          club_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          reminder_hours?: number | null
          season_start?: string
          sport: string
          timezone?: string
        }
        Update: {
          archived_at?: string | null
          chat_mode?: Database["public"]["Enums"]["chat_mode"]
          club_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          reminder_hours?: number | null
          season_start?: string
          sport?: string
          timezone?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      attendance_summary: {
        Args: { p_team: string }
        Returns: {
          member_id: string
          present: number
          sessions: number
        }[]
      }
      can_act_for: { Args: { p_member: string }; Returns: boolean }
      can_answer: {
        Args: { p_event: string; p_member: string }
        Returns: boolean
      }
      can_read_exercise: { Args: { p_exercise: string }; Returns: boolean }
      can_read_plan: { Args: { p_plan: string }; Returns: boolean }
      cancel_following_events: { Args: { p_event: string }; Returns: number }
      claim_task: {
        Args: { p_claim: boolean; p_task: string }
        Returns: undefined
      }
      create_event_series: {
        Args: {
          p_duration_minutes: number
          p_ends_on: string
          p_place: string
          p_start_time: string
          p_starts_on: string
          p_team: string
          p_title: string
          p_type: Database["public"]["Enums"]["event_type"]
          p_weekdays: number[]
        }
        Returns: string
      }
      create_poll: {
        Args: {
          p_closes_at?: string
          p_multiple?: boolean
          p_options: string[]
          p_question: string
          p_team: string
        }
        Returns: string
      }
      create_team: {
        Args: { p_name: string; p_sport: string; p_timezone?: string }
        Returns: string
      }
      decide_join_request: {
        Args: {
          p_approve: boolean
          p_existing_member?: string
          p_request: string
        }
        Returns: string
      }
      delete_message: { Args: { p_message: string }; Returns: undefined }
      event_is_open: { Args: { p_event: string }; Returns: boolean }
      event_team: { Args: { p_event: string }; Returns: string }
      exercise_owner: { Args: { p_exercise: string }; Returns: string }
      get_invite: {
        Args: { p_token: string }
        Returns: {
          kind: Database["public"]["Enums"]["invite_kind"]
          sport: string
          team_name: string
        }[]
      }
      has_feature: { Args: { p_feature: string }; Returns: boolean }
      is_team_coach: { Args: { p_team: string }; Returns: boolean }
      is_team_person: { Args: { p_team: string }; Returns: boolean }
      leave_team: { Args: { p_member: string }; Returns: undefined }
      member_team: { Args: { p_member: string }; Returns: string }
      my_join_requests: {
        Args: never
        Returns: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["join_kind"]
          player_name: string
          team_id: string
          team_name: string
        }[]
      }
      notify_team: {
        Args: {
          p_audience: string
          p_data: Json
          p_event: string
          p_except?: string
          p_team: string
          p_type: string
        }
        Returns: number
      }
      offer_driver: { Args: { p_offer: string }; Returns: string }
      plan_owner: { Args: { p_plan: string }; Returns: string }
      poll_results: {
        Args: { p_poll: string }
        Returns: {
          option_id: string
          votes: number
        }[]
      }
      poll_team: { Args: { p_poll: string }; Returns: string }
      queue_due_reminders: { Args: never; Returns: number }
      remind_unanswered: { Args: { p_event: string }; Returns: number }
      request_to_join: {
        Args: {
          p_kind?: Database["public"]["Enums"]["join_kind"]
          p_player_name?: string
          p_token: string
        }
        Returns: string
      }
      save_register: {
        Args: { p_entries: Json; p_event: string }
        Returns: number
      }
      send_reminder: {
        Args: { p_event: string; p_kind: string; p_sent_by: string }
        Returns: number
      }
      shares_team_with: { Args: { p_user: string }; Returns: boolean }
      storage_team: { Args: { p_name: string }; Returns: string }
      team_join_requests: {
        Args: { p_team: string }
        Returns: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["join_kind"]
          player_name: string
          requester_name: string
        }[]
      }
      update_following_events: {
        Args: {
          p_duration_minutes: number
          p_event: string
          p_place: string
          p_start_time: string
        }
        Returns: number
      }
      vote_in_poll: {
        Args: { p_options: string[]; p_poll: string }
        Returns: undefined
      }
    }
    Enums: {
      answer: "in" | "out"
      chat_mode: "open" | "coaches_only"
      document_kind: "file" | "link"
      event_status: "scheduled" | "cancelled"
      event_type: "training" | "match" | "tournament"
      invite_kind: "member" | "coach"
      join_kind: "player" | "guardian"
      member_role: "coach" | "assistant_coach" | "player"
      request_status: "pending" | "approved" | "rejected"
      venue: "home" | "away"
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
      answer: ["in", "out"],
      chat_mode: ["open", "coaches_only"],
      document_kind: ["file", "link"],
      event_status: ["scheduled", "cancelled"],
      event_type: ["training", "match", "tournament"],
      invite_kind: ["member", "coach"],
      join_kind: ["player", "guardian"],
      member_role: ["coach", "assistant_coach", "player"],
      request_status: ["pending", "approved", "rejected"],
      venue: ["home", "away"],
    },
  },
} as const
