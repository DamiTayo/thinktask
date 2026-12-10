/**
 * TypeScript description of the database schema in supabase/migrations.
 * Keep in sync with the migration (or regenerate with `npx supabase gen types typescript`).
 */
export type Database = {
  public: {
    Tables: {
      lists: {
        Row: { id: string; user_id: string; name: string; created_at: string; updated_at: string };
        Insert: { name: string };
        Update: { name?: string };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          list_id: string;
          text: string;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: { list_id: string; text: string };
        Update: { text?: string; is_completed?: boolean };
        Relationships: [
          {
            foreignKeyName: "tasks_list_id_fkey";
            columns: ["list_id"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
