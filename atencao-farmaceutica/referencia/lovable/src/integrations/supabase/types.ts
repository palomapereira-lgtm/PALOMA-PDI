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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      agendamento: {
        Row: {
          created_at: string
          data: string
          exame_id: string
          hora: string
          id: string
          loja_id: string
          paciente_id: string
          status: Database["public"]["Enums"]["agendamento_status"]
        }
        Insert: {
          created_at?: string
          data: string
          exame_id: string
          hora: string
          id?: string
          loja_id: string
          paciente_id: string
          status?: Database["public"]["Enums"]["agendamento_status"]
        }
        Update: {
          created_at?: string
          data?: string
          exame_id?: string
          hora?: string
          id?: string
          loja_id?: string
          paciente_id?: string
          status?: Database["public"]["Enums"]["agendamento_status"]
        }
        Relationships: [
          {
            foreignKeyName: "agendamento_exame_id_fkey"
            columns: ["exame_id"]
            isOneToOne: false
            referencedRelation: "exame"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agendamento_loja_id_fkey"
            columns: ["loja_id"]
            isOneToOne: false
            referencedRelation: "loja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agendamento_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "paciente"
            referencedColumns: ["id"]
          },
        ]
      }
      atendimento: {
        Row: {
          agendamento_id: string | null
          created_at: string
          exame_id: string
          farmaceutico_id: string | null
          id: string
          loja_id: string
          observacao: string | null
          paciente_id: string
          realizado_em: string
          valor_cobrado: number
          valor_resultado: number
        }
        Insert: {
          agendamento_id?: string | null
          created_at?: string
          exame_id: string
          farmaceutico_id?: string | null
          id?: string
          loja_id: string
          observacao?: string | null
          paciente_id: string
          realizado_em?: string
          valor_cobrado?: number
          valor_resultado: number
        }
        Update: {
          agendamento_id?: string | null
          created_at?: string
          exame_id?: string
          farmaceutico_id?: string | null
          id?: string
          loja_id?: string
          observacao?: string | null
          paciente_id?: string
          realizado_em?: string
          valor_cobrado?: number
          valor_resultado?: number
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_agendamento_id_fkey"
            columns: ["agendamento_id"]
            isOneToOne: true
            referencedRelation: "agendamento"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_exame_id_fkey"
            columns: ["exame_id"]
            isOneToOne: false
            referencedRelation: "exame"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_loja_id_fkey"
            columns: ["loja_id"]
            isOneToOne: false
            referencedRelation: "loja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_paciente_id_fkey"
            columns: ["paciente_id"]
            isOneToOne: false
            referencedRelation: "paciente"
            referencedColumns: ["id"]
          },
        ]
      }
      bandeira: {
        Row: {
          id: string
          logo: string | null
          nome: string
        }
        Insert: {
          id?: string
          logo?: string | null
          nome: string
        }
        Update: {
          id?: string
          logo?: string | null
          nome?: string
        }
        Relationships: []
      }
      exame: {
        Row: {
          ativo: boolean
          casas_decimais: number
          categoria: string
          descricao: string | null
          faixa_max: number
          faixa_min: number
          id: string
          nome: string
          orientacao: string | null
          preco_padrao: number
          selo_preparo: string | null
          unidade: string
        }
        Insert: {
          ativo?: boolean
          casas_decimais?: number
          categoria: string
          descricao?: string | null
          faixa_max: number
          faixa_min: number
          id?: string
          nome: string
          orientacao?: string | null
          preco_padrao?: number
          selo_preparo?: string | null
          unidade: string
        }
        Update: {
          ativo?: boolean
          casas_decimais?: number
          categoria?: string
          descricao?: string | null
          faixa_max?: number
          faixa_min?: number
          id?: string
          nome?: string
          orientacao?: string | null
          preco_padrao?: number
          selo_preparo?: string | null
          unidade?: string
        }
        Relationships: []
      }
      loja: {
        Row: {
          bandeira_id: string
          cidade: string
          codigo_convite: string | null
          endereco: string
          id: string
          nome: string
          uf: string
        }
        Insert: {
          bandeira_id: string
          cidade: string
          codigo_convite?: string | null
          endereco: string
          id?: string
          nome: string
          uf: string
        }
        Update: {
          bandeira_id?: string
          cidade?: string
          codigo_convite?: string | null
          endereco?: string
          id?: string
          nome?: string
          uf?: string
        }
        Relationships: [
          {
            foreignKeyName: "loja_bandeira_id_fkey"
            columns: ["bandeira_id"]
            isOneToOne: false
            referencedRelation: "bandeira"
            referencedColumns: ["id"]
          },
        ]
      }
      paciente: {
        Row: {
          celular: string | null
          cpf: string
          created_at: string
          cronico: boolean
          id: string
          loja_id: string
          nascimento: string
          nome: string
          user_id: string | null
        }
        Insert: {
          celular?: string | null
          cpf: string
          created_at?: string
          cronico?: boolean
          id?: string
          loja_id: string
          nascimento: string
          nome: string
          user_id?: string | null
        }
        Update: {
          celular?: string | null
          cpf?: string
          created_at?: string
          cronico?: boolean
          id?: string
          loja_id?: string
          nascimento?: string
          nome?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paciente_loja_id_fkey"
            columns: ["loja_id"]
            isOneToOne: false
            referencedRelation: "loja"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      horarios_ocupados: {
        Args: { _ate: string; _de: string; _loja: string }
        Returns: {
          data: string
          hora: string
        }[]
      }
      meu_paciente_id: { Args: never; Returns: string }
      recarregar_seed: { Args: never; Returns: undefined }
    }
    Enums: {
      agendamento_status:
        | "agendado"
        | "realizado"
        | "nao_compareceu"
        | "cancelado"
      app_role: "farmaceutico" | "paciente"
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
      agendamento_status: [
        "agendado",
        "realizado",
        "nao_compareceu",
        "cancelado",
      ],
      app_role: ["farmaceutico", "paciente"],
    },
  },
} as const
