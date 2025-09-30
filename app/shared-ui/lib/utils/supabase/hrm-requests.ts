import { createClient } from "@/lib/utils/supabase/client"

export type HrmRequest = {
  id: string
  user_id: string
  type: string
  description: string
  start_date: string
  end_date: string
  start_time: string | null
  end_time: string | null
  ot_hours: number | null
  status: "pending" | "approved" | "rejected"
  created_at: string
  updated_at: string
}

export type CreateRequestInput = {
  type: string
  description: string
  start_date: string
  end_date: string
  start_time?: string | null
  end_time?: string | null
  ot_hours?: number | null
}

export type UpdateRequestInput = Partial<Omit<CreateRequestInput, "start_date" | "end_date">> & {
  start_date?: string
  end_date?: string
  status?: HrmRequest["status"]
}

export const HrmRequestsApi = {
  async list(params?: { status?: HrmRequest["status"]; type?: string; offset?: number; limit?: number }) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc("request_list", {
      p_status: params?.status ?? null,
      p_type: params?.type ?? null,
      p_offset: params?.offset ?? 0,
      p_limit: params?.limit ?? 100,
    })
    if (error) throw error
    return data as HrmRequest[]
  },

  async get(id: string) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc("request_get", { p_id: id })
    if (error) throw error
    return data as HrmRequest
  },

  async create(input: CreateRequestInput) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc("request_create", {
      p_type: input.type,
      p_description: input.description,
      p_start_date: input.start_date,
      p_end_date: input.end_date,
      p_start_time: input.start_time ?? null,
      p_end_time: input.end_time ?? null,
      p_ot_hours: input.ot_hours ?? 0,
    })
    if (error) throw error
    return data as HrmRequest
  },

  async update(id: string, input: UpdateRequestInput) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc("request_update", {
      p_id: id,
      p_type: input.type ?? null,
      p_description: input.description ?? null,
      p_start_date: input.start_date ?? null,
      p_end_date: input.end_date ?? null,
      p_start_time: input.start_time ?? null,
      p_end_time: input.end_time ?? null,
      p_ot_hours: input.ot_hours ?? null,
      p_status: input.status ?? null,
    })
    if (error) throw error
    return data as HrmRequest
  },

  async remove(id: string) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc("request_delete", { p_id: id })
    if (error) throw error
    return Boolean(data)
  },
} 