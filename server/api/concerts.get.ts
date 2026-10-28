// Fiktive Testdaten: mainpicture ist ein Platzhalterbild, später kommt hier der gescrapte Bild-Link hin
export default defineEventHandler(() => {
  return [
    { id: 1, mainpicture: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=640&q=80&fm=jpg', title: 'Indie Night', artist: 'The Lakeside', venue: 'Schüür', city: 'Luzern', genre: 'Indie', startsAt: '2026-11-07T20:00:00', url: 'https://example.com/schueuer/indie-night' },
    { id: 2, mainpicture: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=640&q=80&fm=jpg', title: 'Jazz im Keller', artist: 'Mira Trio', venue: 'Jazzkantine', city: 'Luzern', genre: 'Jazz', startsAt: '2026-11-12T19:30:00', url: 'https://example.com/jazzkantine/jazz-im-keller' },
    { id: 3, mainpicture: 'https://images.unsplash.com/photo-1770320606392-84e4c411ddd9?w=640&q=80&fm=jpg', title: 'Klassik am Abend', artist: 'Luzerner Sinfonieorchester', venue: 'KKL', city: 'Luzern', genre: 'Klassik', startsAt: '2026-11-20T19:30:00', url: 'https://example.com/kkl/klassik-am-abend' },
    { id: 4, mainpicture: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=640&q=80&fm=jpg', title: 'Rock Bash', artist: 'Alpine Noise', venue: 'Dynamo', city: 'Zürich', genre: 'Rock', startsAt: '2026-11-28T21:00:00', url: 'https://example.com/dynamo/rock-bash' },
    { id: 5, mainpicture: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=640&q=80&fm=jpg', title: 'Electronic Friday', artist: 'Nordlicht', venue: 'Bierhübeli', city: 'Bern', genre: 'Electronic', startsAt: '2026-12-04T22:00:00', url: 'https://example.com/bierhuebeli/electronic-friday' },
  ]
})
