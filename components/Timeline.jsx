import { useState } from 'react'
import {
  View, Text, Image, TouchableOpacity, FlatList,
  Modal, StyleSheet, ScrollView
} from 'react-native'

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('nl-NL', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  })
}

function formatFullDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('nl-NL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

export default function Timeline({ entries }) {
  const [selected, setSelected] = useState(null)
  const sorted = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <>
      <FlatList
        data={sorted}
        keyExtractor={item => item.date}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyText}>Nog geen dagen opgeslagen.{'\n'}Maak je eerste selfie!</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => setSelected(item)} activeOpacity={0.8}>
            {item.photo
              ? <Image source={{ uri: item.photo }} style={s.thumb} />
              : <View style={s.thumbEmpty}><Text style={{ fontSize: 22 }}>📷</Text></View>
            }
            <View style={s.info}>
              <View style={s.dateRow}>
                <Text style={s.date}>{formatDate(item.date)}</Text>
                {item.mood && <Text style={s.moodEmoji}>{item.mood}</Text>}
              </View>
              {item.tags?.length > 0 && (
                <View style={s.tagRow}>
                  {item.tags.slice(0, 3).map(t => (
                    <View key={t} style={s.tagChip}>
                      <Text style={s.tagText}>{t}</Text>
                    </View>
                  ))}
                </View>
              )}
              <Text style={s.note} numberOfLines={2}>
                {item.note
                  || (item.moments?.length > 0 ? `${item.moments.length} moment${item.moments.length > 1 ? 'en' : ''}` : 'Geen notitie')}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setSelected(null)}>
          <TouchableOpacity style={s.modal} activeOpacity={1}>
            {selected?.photo && (
              <Image source={{ uri: selected.photo }} style={s.modalPhoto} resizeMode="cover" />
            )}
            <View style={s.modalBody}>
              <View style={s.modalTop}>
                <Text style={s.modalDate}>{formatFullDate(selected?.date || '')}</Text>
                {selected?.mood && <Text style={s.modalMood}>{selected.mood}</Text>}
              </View>

              <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
                {!!selected?.note && (
                  <Text style={s.modalNote}>{selected.note}</Text>
                )}

                {selected?.tags?.length > 0 && (
                  <View style={s.modalTagRow}>
                    {selected.tags.map(t => (
                      <View key={t} style={s.modalTagChip}>
                        <Text style={s.modalTagText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {selected?.moments?.length > 0 && (
                  <View style={s.momentsList}>
                    <Text style={s.momentsLabel}>Momenten</Text>
                    {selected.moments.map((m, i) => (
                      <View key={i} style={s.momentItem}>
                        <Text style={s.momentTime}>{m.time}</Text>
                        <Text style={s.momentTxt}>{m.text}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {!selected?.note && !selected?.tags?.length && !selected?.moments?.length && (
                  <Text style={s.noContent}>Geen notities toegevoegd.</Text>
                )}
              </ScrollView>

              <TouchableOpacity style={s.closeBtn} onPress={() => setSelected(null)}>
                <Text style={s.closeTxt}>Sluiten</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  )
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row', backgroundColor: '#111118',
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', overflow: 'hidden',
  },
  thumb: { width: 86, height: 86, resizeMode: 'cover' },
  thumbEmpty: { width: 86, height: 86, backgroundColor: '#1a1a24', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, padding: 12, justifyContent: 'center', gap: 5 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  date: { fontSize: 12, fontWeight: '600', color: '#7c6af7' },
  moodEmoji: { fontSize: 14 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tagChip: { backgroundColor: 'rgba(124,106,247,0.12)', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  tagText: { fontSize: 10, color: '#7c6af7' },
  note: { fontSize: 13, color: 'rgba(240,240,255,0.45)', lineHeight: 18 },
  empty: { alignItems: 'center', padding: 40 },
  emptyText: { color: 'rgba(240,240,255,0.4)', fontSize: 14, textAlign: 'center', lineHeight: 22 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: '#111118', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', width: '100%', overflow: 'hidden' },
  modalPhoto: { width: '100%', aspectRatio: 4 / 3 },
  modalBody: { padding: 20, gap: 12 },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  modalDate: { fontSize: 14, fontWeight: '600', color: '#7c6af7', flex: 1, lineHeight: 20 },
  modalMood: { fontSize: 26, marginLeft: 10 },
  modalNote: { fontSize: 15, color: '#f0f0ff', lineHeight: 22, marginBottom: 10 },
  noContent: { fontSize: 14, color: 'rgba(240,240,255,0.35)', fontStyle: 'italic' },
  modalTagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  modalTagChip: { backgroundColor: 'rgba(124,106,247,0.15)', borderWidth: 1, borderColor: 'rgba(124,106,247,0.3)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  modalTagText: { fontSize: 12, color: '#7c6af7' },
  momentsList: { gap: 8 },
  momentsLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(240,240,255,0.3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  momentItem: { backgroundColor: '#1a1a24', borderRadius: 10, padding: 10, gap: 3 },
  momentTime: { fontSize: 10, fontWeight: '700', color: '#7c6af7', textTransform: 'uppercase', letterSpacing: 0.8 },
  momentTxt: { fontSize: 14, color: '#f0f0ff', lineHeight: 20 },
  closeBtn: { backgroundColor: '#1a1a24', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  closeTxt: { color: 'rgba(240,240,255,0.5)', fontSize: 14 },
})
