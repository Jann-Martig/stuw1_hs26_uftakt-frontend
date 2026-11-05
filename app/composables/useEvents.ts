const TABLE = 'events'

type EventFilter = {
  city: Ref<string>
  dateFrom: Ref<string>
  dateTo: Ref<string>
}

export function useEventList(filter: EventFilter) {
  const supabase = useSupabaseClient()
  const { city, dateFrom, dateTo } = filter

  return useAsyncData(
    'events',
    async () => {
      let query = supabase.from(TABLE).select().order('event_date')
      if (city.value)    query = query.eq('city', city.value)
      if (dateFrom.value) query = query.gte('event_date', dateFrom.value)
      if (dateTo.value)   query = query.lte('event_date', dateTo.value)

      const { data, error } = await query
      if (error) throw error
      return data
    },
    { watch: [city, dateFrom, dateTo], default: () => [] }
  )
}

// useEvent(id) 

export function useEvent(id: string) {
    const supabase = useSupabaseClient()
  
    return useAsyncData(`event-${id}`, async () => {
      const { data, error } = await supabase
        .from(TABLE)
        .select()
        .eq('id', id)
        .single()
  
      if (error) throw createError({ statusCode: 404, statusMessage: 'Event not found' })
      return data
    })
  }