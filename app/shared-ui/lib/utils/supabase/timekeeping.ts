import { createClient } from "@/lib/utils/supabase/client"

export type TimekeepingRecord = {
  id: string
  user_id: string
  date: string
  check_in_time: string | null
  check_out_time: string | null
  photo_url: string | null
  latitude: number | null
  longitude: number | null
  created_at: string
  updated_at: string
}

export const TimekeepingApi = {
  async today() {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_today_timekeeping_for_user')
    if (error) throw error
    return (Array.isArray(data) && data.length > 0) ? (data[0] as TimekeepingRecord) : null
  },

  async inRange(startDate: string, endDate: string) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('get_timekeeping_for_user_in_range', {
      start_date: startDate,
      end_date: endDate,
    })
    if (error) throw error
    return (data ?? []) as TimekeepingRecord[]
  },

  async checkIn(params: { latitude?: number | null; longitude?: number | null; photo_url?: string | null }) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('add_timekeeping_record', {
      latitude: params.latitude ?? null,
      longitude: params.longitude ?? null,
      photo_url: params.photo_url ?? null,
    })
    if (error) throw error
    return data as any
  },

  async checkOut(recordId: string) {
    const supabase = createClient()
    const { data, error } = await supabase.rpc('checkout_timekeeping_record', {
      record_id: recordId,
    })
    if (error) throw error
    return data as any
  },
} 