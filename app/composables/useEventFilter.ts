import type { PostgrestError } from '@supabase/supabase-js'

export function useEventFilter() {
    const supabase = useSupabase()

    // ein ref pro Filter
    // (kein Stadt-Filter: die Tabelle "eventsnew" hat keine Spalte city)
    const genre = ref('')
    const dateFrom = ref('')   // YYYY-MM-DD, kommt aus <input type="date">
    const dateTo = ref('')

    const events = ref<any[]>([])
    const error = ref<PostgrestError | null>(null)

    async function load() {
      let query = supabase.from('eventsnew').select().order('date')

      // nur anwenden, wenn etwas gewählt ist
      if (genre.value)    query = query.eq('genre', genre.value)
      if (dateFrom.value) query = query.gte('date', dateFrom.value)  // ab Datum
      if (dateTo.value)   query = query.lte('date', dateTo.value)    // bis Datum

      const { data, error: fetchError } = await query
      if (fetchError) {
        console.error('Events laden fehlgeschlagen:', fetchError)
        error.value = fetchError
        return
      }
      error.value = null
      events.value = data
    }

    watch([genre, dateFrom, dateTo], load)   // eine Änderung bei irgendeinem Filter → neu laden
    load()

    return { genre, dateFrom, dateTo, events, error }
  }
