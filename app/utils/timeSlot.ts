export const timeSlots = ['Nachmittag', 'Abend', 'Nacht']

export function timeSlot(category: string) {
  const hour = new Date(category).getHours()
  if (hour < 18) return 'Nachmittag'
  if (hour < 22) return 'Abend'
  return 'Nacht'
}