//Filter system hier nur der Zustand --> siehe in useEvents.ts

export function useEventFilter() {


    // useState statt ref: alle Komponenten teilen sich denselben Filter
    const dateFrom = useState('filter-dateFrom', () => '')
    const dateTo = useState('filter-dateTo', () => '')
    const city = useState('filter-city', () => '')
  
    function reset() {
      city.value = ''
      dateFrom.value = ''
      dateTo.value = ''
    }
  
    return { city, dateFrom, dateTo, reset }
  }