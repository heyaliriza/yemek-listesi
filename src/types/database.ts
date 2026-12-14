
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "dish_ingredients": {
                  Row: {
                    "dish_id": string,"household_id": string,"id": string,"is_estimate": boolean,"name": string,"quantity": number | null,"shop_category": Database["public"]['Enums']["shop_category"],"sort_order": number,"unit": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "dish_id": string,"household_id": string,"id"?: string,"is_estimate"?: boolean,"name": string,"quantity"?: number | null,"shop_category"?: Database["public"]['Enums']["shop_category"],"sort_order"?: number,"unit"?: string | null
                  }
                  Update: {
                    "dish_id"?: string,"household_id"?: string,"id"?: string,"is_estimate"?: boolean,"name"?: string,"quantity"?: number | null,"shop_category"?: Database["public"]['Enums']["shop_category"],"sort_order"?: number,"unit"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "dish_ingredients_dish_id_household_id_fkey"
      columns: ["dish_id","household_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id","household_id"]
    }
                  ]
                },"dishes": {
                  Row: {
                    "archived": boolean,"cook_minutes": number | null,"course": Database["public"]['Enums']["course"],"created_at": string,"created_by": string | null,"default_servings": number,"household_id": string,"id": string,"is_favorite": boolean,"name": string,"photo_path": string | null,"prep_ahead_hours": number | null,"prep_ahead_text": string | null,"prep_minutes": number | null,"protein": Database["public"]['Enums']["protein"] | null,"recipe_notes": string | null,"recipe_url": string | null,"tags": (string)[],"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"cook_minutes"?: number | null,"course"?: Database["public"]['Enums']["course"],"created_at"?: string,"created_by"?: string | null,"default_servings"?: number,"household_id": string,"id"?: string,"is_favorite"?: boolean,"name": string,"photo_path"?: string | null,"prep_ahead_hours"?: number | null,"prep_ahead_text"?: string | null,"prep_minutes"?: number | null,"protein"?: Database["public"]['Enums']["protein"] | null,"recipe_notes"?: string | null,"recipe_url"?: string | null,"tags"?: (string)[],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "archived"?: boolean,"cook_minutes"?: number | null,"course"?: Database["public"]['Enums']["course"],"created_at"?: string,"created_by"?: string | null,"default_servings"?: number,"household_id"?: string,"id"?: string,"is_favorite"?: boolean,"name"?: string,"photo_path"?: string | null,"prep_ahead_hours"?: number | null,"prep_ahead_text"?: string | null,"prep_minutes"?: number | null,"protein"?: Database["public"]['Enums']["protein"] | null,"recipe_notes"?: string | null,"recipe_url"?: string | null,"tags"?: (string)[],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "dishes_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"freezer_items": {
                  Row: {
                    "created_at": string,"created_by": string | null,"dish_id": string | null,"frozen_on": string,"household_id": string,"id": string,"name": string,"note": string | null,"portions": number | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"dish_id"?: string | null,"frozen_on"?: string,"household_id": string,"id"?: string,"name": string,"note"?: string | null,"portions"?: number | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"dish_id"?: string | null,"frozen_on"?: string,"household_id"?: string,"id"?: string,"name"?: string,"note"?: string | null,"portions"?: number | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "freezer_items_dish_id_household_id_fkey"
      columns: ["dish_id","household_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id","household_id"]
    },{
      foreignKeyName: "freezer_items_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"household_members": {
                  Row: {
                    "color": string,"created_at": string,"display_name": string,"emoji": string | null,"household_id": string,"role": Database["public"]['Enums']["member_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"display_name": string,"emoji"?: string | null,"household_id": string,"role"?: Database["public"]['Enums']["member_role"],"user_id": string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"display_name"?: string,"emoji"?: string | null,"household_id"?: string,"role"?: Database["public"]['Enums']["member_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "household_members_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"households": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"seeded_at": string | null,"shop_order": (Database["public"]['Enums']["shop_category"])[] | null,"timezone": string,"week_starts_on": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"seeded_at"?: string | null,"shop_order"?: (Database["public"]['Enums']["shop_category"])[] | null,"timezone"?: string,"week_starts_on"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"seeded_at"?: string | null,"shop_order"?: (Database["public"]['Enums']["shop_category"])[] | null,"timezone"?: string,"week_starts_on"?: number
                  }
                  Relationships: [
                    
                  ]
                },"meal_slots": {
                  Row: {
                    "default_time": string | null,"household_id": string,"id": string,"is_active": boolean,"key": string,"label": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "default_time"?: string | null,"household_id": string,"id"?: string,"is_active"?: boolean,"key": string,"label": string,"sort_order"?: number
                  }
                  Update: {
                    "default_time"?: string | null,"household_id"?: string,"id"?: string,"is_active"?: boolean,"key"?: string,"label"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "meal_slots_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"plan_entries": {
                  Row: {
                    "cook_user_id": string | null,"course": Database["public"]['Enums']["course"],"created_at": string,"created_by": string | null,"date": string,"dish_id": string | null,"free_text": string | null,"household_id": string,"id": string,"leftover_of": string | null,"note": string | null,"review": string | null,"servings": number | null,"slot_id": string,"sort_order": number,"status": Database["public"]['Enums']["entry_status"],"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cook_user_id"?: string | null,"course"?: Database["public"]['Enums']["course"],"created_at"?: string,"created_by"?: string | null,"date": string,"dish_id"?: string | null,"free_text"?: string | null,"household_id": string,"id"?: string,"leftover_of"?: string | null,"note"?: string | null,"review"?: string | null,"servings"?: number | null,"slot_id": string,"sort_order"?: number,"status"?: Database["public"]['Enums']["entry_status"],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "cook_user_id"?: string | null,"course"?: Database["public"]['Enums']["course"],"created_at"?: string,"created_by"?: string | null,"date"?: string,"dish_id"?: string | null,"free_text"?: string | null,"household_id"?: string,"id"?: string,"leftover_of"?: string | null,"note"?: string | null,"review"?: string | null,"servings"?: number | null,"slot_id"?: string,"sort_order"?: number,"status"?: Database["public"]['Enums']["entry_status"],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "plan_entries_dish_id_household_id_fkey"
      columns: ["dish_id","household_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id","household_id"]
    },{
      foreignKeyName: "plan_entries_household_id_cook_user_id_fkey"
      columns: ["household_id","cook_user_id"]
isOneToOne: false
      referencedRelation: "household_members"
      referencedColumns: ["household_id","user_id"]
    },{
      foreignKeyName: "plan_entries_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_entries_leftover_of_fkey"
      columns: ["leftover_of"]
isOneToOne: false
      referencedRelation: "plan_entries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_entries_slot_id_household_id_fkey"
      columns: ["slot_id","household_id"]
isOneToOne: false
      referencedRelation: "meal_slots"
      referencedColumns: ["id","household_id"]
    }
                  ]
                },"shopping_items": {
                  Row: {
                    "checked_at": string | null,"checked_by": string | null,"created_at": string,"created_by": string | null,"household_id": string,"id": string,"name": string,"note": string | null,"shop_category": Database["public"]['Enums']["shop_category"],"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string | null,"checked_by"?: string | null,"created_at"?: string,"created_by"?: string | null,"household_id": string,"id"?: string,"name": string,"note"?: string | null,"shop_category"?: Database["public"]['Enums']["shop_category"],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "checked_at"?: string | null,"checked_by"?: string | null,"created_at"?: string,"created_by"?: string | null,"household_id"?: string,"id"?: string,"name"?: string,"note"?: string | null,"shop_category"?: Database["public"]['Enums']["shop_category"],"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "shopping_items_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    }
                  ]
                },"slot_flags": {
                  Row: {
                    "created_at": string,"created_by": string | null,"date": string,"guests_count": number | null,"household_id": string,"id": string,"kind": Database["public"]['Enums']["slot_flag_kind"],"note": string | null,"slot_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"date": string,"guests_count"?: number | null,"household_id": string,"id"?: string,"kind": Database["public"]['Enums']["slot_flag_kind"],"note"?: string | null,"slot_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"date"?: string,"guests_count"?: number | null,"household_id"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["slot_flag_kind"],"note"?: string | null,"slot_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "slot_flags_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "slot_flags_slot_id_household_id_fkey"
      columns: ["slot_id","household_id"]
isOneToOne: false
      referencedRelation: "meal_slots"
      referencedColumns: ["id","household_id"]
    }
                  ]
                }
          }
          Views: {
            "dish_usage": {
                  Row: {
                    "dish_id": string | null,"household_id": string,"last_made": string | null,"last_planned_at": string | null,"slot_id": string,"times_made": number | null,"times_planned": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "plan_entries_dish_id_household_id_fkey"
      columns: ["dish_id","household_id"]
isOneToOne: false
      referencedRelation: "dishes"
      referencedColumns: ["id","household_id"]
    },{
      foreignKeyName: "plan_entries_household_id_fkey"
      columns: ["household_id"]
isOneToOne: false
      referencedRelation: "households"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plan_entries_slot_id_household_id_fkey"
      columns: ["slot_id","household_id"]
isOneToOne: false
      referencedRelation: "meal_slots"
      referencedColumns: ["id","household_id"]
    }
                  ]
                }
          }
          Functions: {
            [_ in never]: never
          }
          Enums: {
            "course": "corba"|"ana_yemek"|"yan_yemek"|"zeytinyagli"|"salata_meze"|"tatli"|"kahvaltilik"|"diger","entry_status": "planned"|"cooked"|"skipped","member_role": "planner"|"member","protein": "kirmizi_et"|"kiyma"|"tavuk"|"balik"|"bakliyat"|"yumurta"|"sebze"|"hamur_isi"|"yok","shop_category": "manav"|"kasap_tavuk_balik"|"sut_sarkuteri"|"kuru_gida_bakliyat"|"firin"|"dondurulmus"|"diger","slot_flag_kind": "eating_out"|"takeaway"|"guests"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "course": ["corba", "ana_yemek", "yan_yemek", "zeytinyagli", "salata_meze", "tatli", "kahvaltilik", "diger"],"entry_status": ["planned", "cooked", "skipped"],"member_role": ["planner", "member"],"protein": ["kirmizi_et", "kiyma", "tavuk", "balik", "bakliyat", "yumurta", "sebze", "hamur_isi", "yok"],"shop_category": ["manav", "kasap_tavuk_balik", "sut_sarkuteri", "kuru_gida_bakliyat", "firin", "dondurulmus", "diger"],"slot_flag_kind": ["eating_out", "takeaway", "guests"]
          }
        }
} as const
