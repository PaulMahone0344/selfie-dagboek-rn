import { useState } from 'react'
import {
  View, Text, TouchableOpacity, Image, Modal,
  ScrollView, StyleSheet, useWindowDimensions
} from 'react-native'

const WEEKDAYS = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo']
const MONTHS = [
  'Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni',
  'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'
]
const MOOD_COLORS = {
  '😊': '#4ade80', '😌': '#60a5fa', '😐': '#a78bfa', '😔': '#f87171', '😤': '#fb923c'
}

function toDateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function formatFullDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('nl-NL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

export default function CalendarView({ entries }) {
  const { width } = useWindowDimensions()
  // card has padding 20, scroll has padding 20 each side → available = width - 80
  const CELL = Math.floor((width - 80) / 7)

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState(null)

  const entryMap = {}
  entries.forEach(e => { entryMap[e.date] = e })

  const totalDays = new Date(year, month + 1, 0).getDate()
  const rawOffset = new Date(year, month, 1).getDay()
  const offset = rawOffset === 0 ? 6 : rawOffset - 1

  const today = now.toISOString().split('T')[0]

  const cells = []
  for (let i = 0; i < offset; i++) cells.push(null)
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = toDateStr(year, month, d)
    cells.push({ day: d, dateStr, entry: entryMap[dateStr] || null })
  }

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  const monthEntries = entries.filter(e => {
    const d = new Date(e.date + 'T12:00:00')
    return d.getFullYear() === year && d.getMonth() === month
  })

  return (
    <View>
      {/* Month navigation */}
      <View style={s.nav}>
        <TouchableOpacity onPress={prevMonth} style={s.navBtn}>
          <Text style={s.arrow}>‹</Text>
        </TouchableOpacity>
        <View style={s.navCenter}>
          <Text style={s.monthTitle}>{MONTHS[month]} {year}</Text>
          <Text style={s.monthCount}>{monthEntries.length} dag{monthEntries.length !== 1 ? 'en' : ''} opgeslagen</Text>
        </View>
        <TouchableOpacity onPress={nextMonth} style={s.navBtn}>
          <Text style={s.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Weekday headers */}
      <View style={s.weekdays}>
        {WEEKDAYS.map(d => (
          <View key={d} style={[s.weekdayCell, { width: CELL }]}>
            <Text style={s.weekdayText}>{d}</Text>
          </View>
        ))}
      </View>

      {/* Day grid */}
      <View style={s.grid}>
        {cells.map((cell, i) => {
          if (!cell) return <View key={`e${i}`} style={{ width: CELL, height: CELL }} />

          const isToday = cell.dateStr === today
          const isFuture = cell.dateStr > today
          const moodColor = cell.entry?.mood ? MOOD_COLORS[cell.entry.mood] : null

          return (
            <TouchableOpacity
              key={cell.dateStr}
              style={{ width: CELL, height: CELL, padding: 1.5 }}
              onPress={() => !isFuture && setSelected(cell.entry || { date: cell.dateStr, empty: true })}
              disabled={isFuture}
              activeOpacity={0.75}
            >
              <View style={[
                s.cellInner,
                isToday && s.cellToday,
                !cell.entry?.photo && moodColor && { backgroundColor: moodColor + '25' },
              ]}>
                {cell.entry?.photo ? (
                  <>
                    <Image source={{ uri: cell.entry.photo }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                    <View style={s.photoOverlay}>
                      <Text style={s.photoDay}>{cell.day}</Text>
                      {cell.entry.mood && <Text style={s.photoMood}>{cell.entry.mood}</Text>}
                    </View>
                  </>
                ) : (
                  <View style={s.emptyCell}>
                    <Text style={[
                      s.dayNum,
                      isFuture && s.dayFuture,
                      isToday && s.dayToday,
                      cell.entry && s.dayHasEntry,
                    ]}>{cell.day}</Text>
                    {cell.entry?.mood && <Text style={s.moodDot}>{cell.entry.mood}</Text>}
                  </View>
                )}
                {isToday && <View style={s.todayDot} />}
              </View>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Detail modal */}
      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setSelected(null)}>
          <TouchableOpacity style={s.modal} activeOpacity={1}>
            {selected?.photo && (
              <Image source={{ uri: selected.photo }} style={s.modalPhoto} resizeMode="cover" />
            )}
            <View style={s.modalBody}>
              <View style={s.modalTop}>
                <Text style={s.modalDate}>{formatFullDate(selected?.date || '')}</Text>
                {selected?.mood && <Text style={s.modalMoodBig}>{selected.mood}</Text>}
              </View>

              {selected?.empty ? (
                <Text style={s.noEntry}>Geen dag opgeslagen voor deze dag.</Text>
              ) : (
                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 220 }}>
                  {!!selected?.note && (
                    <Text style={s.modalNote}>{selected.note}</Text>
                  )}
                  {selected?.tags?.length > 0 && (
                    <View style={s.tagRow}>
                      {selected.tags.map(t => (
                        <View key={t} style={s.tagChip}>
                          <Text style={s.tagText}>{t}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {selected?.moments?.length > 0 && (
                    <View style={s.momentsList}>
                      {selected.moments.map((m, i) => (
                        <View key={i} style={s.momentItem}>
                          <Text style={s.momentTime}>{m.time}</Text>
                          <Text style={s.momentTxt}>{m.text}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </ScrollView>
              )}

              <TouchableOpacity style={s.closeBtn} onPress={() => setSelected(null)}>
                <Text style={s.closeTxt}>Sluiten</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

const s = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  navBtn: { padding: 8 },
  arrow: { fontSize: 30, color: '#7c6af7', fontWeight: '300', lineHeight: 34 },
  navCenter: { alignItems: 'center', gap: 3 },
  monthTitle: { fontSize: 16, fontWeight: '700', color: '#f0f0ff' },
  monthCount: { fontSize: 11, color: 'rgba(240,240,255,0.35)' },

  weekdays: { flexDirection: 'row', marginBottom: 4 },
  weekdayCell: { alignItems: 'center', paddingVertical: 5 },
  weekdayText: { fontSize: 10, color: 'rgba(240,240,255,0.3)', fontWeight: '600', letterSpacing: 0.5 },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cellInner: { flex: 1, borderRadius: 5, overflow: 'hidden', backgroundColor: '#1a1a24' },
  cellToday: { borderWidth: 1.5, borderColor: '#7c6af7' },
  emptyCell: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  dayNum: { fontSize: 11, color: 'rgba(240,240,255,0.45)', fontWeight: '500' },
  dayFuture: { color: 'rgba(240,240,255,0.15)' },
  dayToday: { color: '#7c6af7', fontWeight: '700' },
  dayHasEntry: { color: '#f0f0ff' },
  moodDot: { fontSize: 9 },
  todayDot: {
    position: 'absolute', bottom: 3, alignSelf: 'center',
    width: 3, height: 3, borderRadius: 2, backgroundColor: '#7c6af7',
  },
  photoOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 3, paddingBottom: 3, paddingTop: 6,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  photoDay: { fontSize: 9, color: 'white', fontWeight: '700' },
  photoMood: { fontSize: 9 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: '#111118', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', width: '100%', overflow: 'hidden' },
  modalPhoto: { width: '100%', aspectRatio: 4 / 3 },
  modalBody: { padding: 20, gap: 12 },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  modalDate: { fontSize: 14, fontWeight: '600', color: '#7c6af7', flex: 1, lineHeight: 20 },
  modalMoodBig: { fontSize: 26, marginLeft: 10 },
  noEntry: { fontSize: 14, color: 'rgba(240,240,255,0.35)', fontStyle: 'italic' },
  modalNote: { fontSize: 15, color: '#f0f0ff', lineHeight: 22, marginBottom: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tagChip: { backgroundColor: 'rgba(124,106,247,0.15)', borderWidth: 1, borderColor: 'rgba(124,106,247,0.3)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  tagText: { fontSize: 12, color: '#7c6af7' },
  momentsList: { gap: 8 },
  momentItem: { backgroundColor: '#1a1a24', borderRadius: 10, padding: 10, gap: 3 },
  momentTime: { fontSize: 10, fontWeight: '700', color: '#7c6af7', textTransform: 'uppercase', letterSpacing: 0.8 },
  momentTxt: { fontSize: 14, color: '#f0f0ff', lineHeight: 20 },
  closeBtn: { backgroundColor: '#1a1a24', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  closeTxt: { color: 'rgba(240,240,255,0.5)', fontSize: 14 },
})
