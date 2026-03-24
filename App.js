import { useEffect, useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, StatusBar
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { LinearGradient } from 'expo-linear-gradient'
import CameraComponent from './components/CameraView'
import Timeline from './components/Timeline'
import CalendarView from './components/CalendarView'
import WelcomeScreen from './screens/WelcomeScreen'

const TOTAL_DAYS = 365
const START_DATE = new Date('2026-01-01')

const MOODS = [
  { emoji: '😊', label: 'Blij' },
  { emoji: '😌', label: 'Rustig' },
  { emoji: '😐', label: 'Neutraal' },
  { emoji: '😔', label: 'Somber' },
  { emoji: '😤', label: 'Gestrest' },
]

const ALL_TAGS = ['Familie', 'Werk', 'Sport', 'Natuur', 'Vrienden', 'Thuis', 'Gezondheid', 'Reizen']
const MOMENT_TIMES = ['Ochtend', 'Middag', 'Avond', 'Nacht']

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function dayNumber(dateStr) {
  const diff = Math.floor((new Date(dateStr) - START_DATE) / (1000 * 60 * 60 * 24))
  return Math.max(1, diff + 1)
}

function formatToday() {
  return new Date().toLocaleDateString('nl-NL', {
    weekday: 'long', day: 'numeric', month: 'long'
  })
}

function calcStreak(entries) {
  if (!entries.length) return 0
  const dates = entries.map(e => e.date).sort().reverse()
  let streak = 0
  let current = new Date()
  for (const dateStr of dates) {
    const diff = Math.floor((current - new Date(dateStr)) / (1000 * 60 * 60 * 24))
    if (diff <= 1) { streak++; current = new Date(dateStr) }
    else break
  }
  return streak
}

export default function App() {
  const [user, setUser] = useState(null)
  const [entries, setEntries] = useState([])
  const [todayEntry, setTodayEntry] = useState(null)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState(null)
  const [mood, setMood] = useState(null)
  const [tags, setTags] = useState([])
  const [moments, setMoments] = useState([])
  const [newMomentText, setNewMomentText] = useState('')
  const [newMomentTime, setNewMomentTime] = useState('Ochtend')
  const [addingMoment, setAddingMoment] = useState(false)
  const [saved, setSaved] = useState(false)
  const [tab, setTab] = useState('today')
  const today = todayStr()

  useEffect(() => {
    AsyncStorage.getItem('user').then(raw => {
      if (raw) setUser(JSON.parse(raw))
    })
    AsyncStorage.getItem('entries').then(raw => {
      const all = raw ? JSON.parse(raw) : []
      setEntries(all)
      const te = all.find(e => e.date === today)
      if (te) {
        setTodayEntry(te)
        setNote(te.note || '')
        setPhoto(te.photo || null)
        setMood(te.mood || null)
        setTags(te.tags || [])
        setMoments(te.moments || [])
      }
    })
  }, [])

  async function handleLogin(userData) {
    await AsyncStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  if (!user) return <WelcomeScreen onLogin={handleLogin} />

  async function save() {
    const entry = { date: today, photo, note, mood, tags, moments }
    const updated = entries.filter(e => e.date !== today)
    updated.push(entry)
    await AsyncStorage.setItem('entries', JSON.stringify(updated))
    setEntries(updated)
    setTodayEntry(entry)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  function toggleTag(tag) {
    setTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag])
  }

  function addMoment() {
    if (!newMomentText.trim()) return
    setMoments(m => [...m, { id: Date.now().toString(), time: newMomentTime, text: newMomentText.trim() }])
    setNewMomentText('')
    setAddingMoment(false)
  }

  function removeMoment(id) {
    setMoments(m => m.filter(x => x.id !== id))
  }

  async function handleLogout() {
    await AsyncStorage.removeItem('user')
    setUser(null)
  }

  const dayNum = dayNumber(today)
  const progress = Math.min(entries.length / TOTAL_DAYS, 1)
  const streak = calcStreak(entries)

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />

      {/* Header */}
      <View style={s.header}>
        <View style={s.logo}>
          <LinearGradient colors={['#7c6af7', '#f76ab4']} style={s.dot} />
          <Text style={s.logoText}>365 Dagen</Text>
        </View>
        <View style={s.headerRight}>
          <View style={s.streakBadge}>
            <Text style={s.streakText}>🔥 <Text style={s.streakNum}>{streak}</Text> op rij</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
            <Text style={s.logoutText}>Uitloggen</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {[
          { key: 'today', label: 'Vandaag' },
          { key: 'calendar', label: 'Kalender' },
          { key: 'timeline', label: 'Terugkijken' },
        ].map(t => (
          <TouchableOpacity
            key={t.key}
            style={[s.tab, tab === t.key && s.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[s.tabText, tab === t.key && s.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === 'today' ? (
          <>
            {/* Date */}
            <View style={s.dateBlock}>
              <Text style={s.dayLabel}>Dag {dayNum} van {TOTAL_DAYS}</Text>
              <Text style={s.dateText}>{formatToday()}</Text>
              {saved && (
                <View style={s.savedBadge}>
                  <Text style={s.savedText}>✓ {todayEntry ? 'Bijgewerkt' : 'Opgeslagen'}</Text>
                </View>
              )}
            </View>

            {/* Camera */}
            <CameraComponent onCapture={setPhoto} existingPhoto={photo} />

            {/* Mood */}
            <View style={s.card}>
              <Text style={s.cardLabel}>Hoe voel je je?</Text>
              <View style={s.moodRow}>
                {MOODS.map(m => (
                  <TouchableOpacity
                    key={m.emoji}
                    style={[s.moodBtn, mood === m.emoji && s.moodBtnActive]}
                    onPress={() => setMood(mood === m.emoji ? null : m.emoji)}
                  >
                    <Text style={s.moodEmoji}>{m.emoji}</Text>
                    <Text style={[s.moodLabel, mood === m.emoji && s.moodLabelActive]}>{m.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Note */}
            <View style={s.card}>
              <Text style={s.cardLabel}>Notitie</Text>
              <TextInput
                style={s.textarea}
                placeholder="Schrijf iets over je dag..."
                placeholderTextColor="rgba(240,240,255,0.3)"
                multiline
                value={note}
                onChangeText={setNote}
                maxLength={500}
              />
              <Text style={s.charCount}>{note.length}/500</Text>
            </View>

            {/* Momenten */}
            <View style={s.card}>
              <View style={s.cardHeader}>
                <Text style={s.cardLabel}>Momenten</Text>
                {!addingMoment && (
                  <TouchableOpacity onPress={() => setAddingMoment(true)} style={s.addBtn}>
                    <Text style={s.addBtnTxt}>+ Toevoegen</Text>
                  </TouchableOpacity>
                )}
              </View>

              {moments.length === 0 && !addingMoment && (
                <Text style={s.emptyMoments}>Voeg momenten toe aan je dag...</Text>
              )}

              {moments.map(m => (
                <View key={m.id} style={s.momentCard}>
                  <View style={s.momentCardHeader}>
                    <Text style={s.momentCardTime}>{m.time}</Text>
                    <TouchableOpacity
                      onPress={() => removeMoment(m.id)}
                      hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                    >
                      <Text style={s.removeBtn}>×</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={s.momentCardText}>{m.text}</Text>
                </View>
              ))}

              {addingMoment && (
                <View style={s.addForm}>
                  <View style={s.timeRow}>
                    {MOMENT_TIMES.map(t => (
                      <TouchableOpacity
                        key={t}
                        style={[s.timeChip, newMomentTime === t && s.timeChipActive]}
                        onPress={() => setNewMomentTime(t)}
                      >
                        <Text style={[s.timeChipTxt, newMomentTime === t && s.timeChipTxtActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TextInput
                    style={s.momentInput}
                    placeholder="Wat gebeurde er?"
                    placeholderTextColor="rgba(240,240,255,0.3)"
                    value={newMomentText}
                    onChangeText={setNewMomentText}
                    multiline
                    autoFocus
                    maxLength={200}
                  />
                  <View style={s.formBtns}>
                    <TouchableOpacity
                      style={s.cancelBtn}
                      onPress={() => { setAddingMoment(false); setNewMomentText('') }}
                    >
                      <Text style={s.cancelTxt}>Annuleren</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[s.confirmBtn, !newMomentText.trim() && s.confirmBtnDisabled]}
                      onPress={addMoment}
                      disabled={!newMomentText.trim()}
                    >
                      <Text style={s.confirmTxt}>Toevoegen</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Tags */}
            <View style={s.card}>
              <Text style={s.cardLabel}>Tags</Text>
              <View style={s.tagRow}>
                {ALL_TAGS.map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[s.tagChip, tags.includes(t) && s.tagChipActive]}
                    onPress={() => toggleTag(t)}
                  >
                    <Text style={[s.tagChipTxt, tags.includes(t) && s.tagChipTxtActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Save button */}
            <TouchableOpacity
              style={[s.saveBtn, !photo && s.saveBtnDisabled]}
              onPress={save}
              disabled={!photo}
            >
              <LinearGradient
                colors={photo ? ['#7c6af7', '#f76ab4'] : ['#2a2a2a', '#2a2a2a']}
                style={s.saveBtnGrad}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={s.saveTxt}>
                  {!photo ? 'Maak eerst een selfie' : todayEntry ? 'Dag bijwerken' : 'Dag opslaan'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Progress */}
            <View style={s.card}>
              <View style={s.progressTop}>
                <Text style={s.progressLabel}>Voortgang jaar</Text>
                <Text style={s.progressValue}>{entries.length}/{TOTAL_DAYS}</Text>
              </View>
              <View style={s.progressBar}>
                <LinearGradient
                  colors={['#7c6af7', '#f76ab4']}
                  style={[s.progressFill, { width: `${progress * 100}%` }]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                />
              </View>
            </View>
          </>
        ) : tab === 'calendar' ? (
          <View style={s.card}>
            <CalendarView entries={entries} />
          </View>
        ) : (
          <View style={s.card}>
            <View style={s.timelineHeader}>
              <Text style={s.cardLabel}>Alle dagen</Text>
              <Text style={s.timelineCount}>{entries.length} opgeslagen</Text>
            </View>
            <Timeline entries={entries} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0f' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  logoText: { fontSize: 17, fontWeight: '600', color: '#f0f0ff' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  streakBadge: {
    backgroundColor: '#1a1a24', paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 99, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  streakText: { fontSize: 13, color: 'rgba(240,240,255,0.5)' },
  streakNum: { color: '#f76ab4', fontWeight: '700' },
  logoutBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  logoutText: { fontSize: 12, color: 'rgba(240,240,255,0.3)' },

  tabs: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, gap: 8 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  tabActive: { backgroundColor: '#1a1a24', borderColor: '#7c6af7' },
  tabText: { fontSize: 13, color: 'rgba(240,240,255,0.4)' },
  tabTextActive: { color: '#7c6af7', fontWeight: '600' },

  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16, paddingBottom: 40 },

  dateBlock: { gap: 4, marginBottom: 4 },
  dayLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 1.5, color: 'rgba(240,240,255,0.4)', textTransform: 'uppercase' },
  dateText: { fontSize: 24, fontWeight: '700', color: '#f0f0ff', letterSpacing: -0.5 },
  savedBadge: {
    alignSelf: 'flex-start', backgroundColor: 'rgba(124,106,247,0.15)',
    borderWidth: 1, borderColor: 'rgba(124,106,247,0.3)',
    paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, marginTop: 6,
  },
  savedText: { fontSize: 12, fontWeight: '600', color: '#7c6af7' },

  card: {
    backgroundColor: '#111118', borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', padding: 20, gap: 12,
  },
  cardLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 1, color: 'rgba(240,240,255,0.4)', textTransform: 'uppercase' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  // Mood
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12,
    borderWidth: 1, borderColor: 'transparent', marginHorizontal: 2,
  },
  moodBtnActive: { backgroundColor: 'rgba(124,106,247,0.15)', borderColor: 'rgba(124,106,247,0.35)' },
  moodEmoji: { fontSize: 22 },
  moodLabel: { fontSize: 10, color: 'rgba(240,240,255,0.3)', marginTop: 3 },
  moodLabelActive: { color: '#7c6af7' },

  // Note
  textarea: {
    backgroundColor: '#1a1a24', borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    color: '#f0f0ff', fontSize: 15, lineHeight: 22,
    padding: 14, minHeight: 100, textAlignVertical: 'top',
  },
  charCount: { fontSize: 12, color: 'rgba(240,240,255,0.35)', textAlign: 'right' },

  // Momenten
  addBtn: {
    backgroundColor: '#1a1a24', borderWidth: 1, borderColor: 'rgba(124,106,247,0.3)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99,
  },
  addBtnTxt: { fontSize: 12, color: '#7c6af7', fontWeight: '600' },
  emptyMoments: { fontSize: 14, color: 'rgba(240,240,255,0.25)', fontStyle: 'italic' },
  momentCard: {
    backgroundColor: '#1a1a24', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', gap: 4,
  },
  momentCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  momentCardTime: { fontSize: 10, fontWeight: '700', color: '#7c6af7', textTransform: 'uppercase', letterSpacing: 0.8 },
  removeBtn: { fontSize: 20, color: 'rgba(240,240,255,0.3)', lineHeight: 22 },
  momentCardText: { fontSize: 14, color: '#f0f0ff', lineHeight: 20 },
  addForm: {
    backgroundColor: '#1a1a24', borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: 'rgba(124,106,247,0.2)', gap: 10,
  },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeChip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', backgroundColor: '#111118',
  },
  timeChipActive: { backgroundColor: 'rgba(124,106,247,0.2)', borderColor: 'rgba(124,106,247,0.4)' },
  timeChipTxt: { fontSize: 12, color: 'rgba(240,240,255,0.4)' },
  timeChipTxtActive: { color: '#7c6af7', fontWeight: '600' },
  momentInput: {
    backgroundColor: '#111118', borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    color: '#f0f0ff', fontSize: 14, lineHeight: 20,
    padding: 10, minHeight: 70, textAlignVertical: 'top',
  },
  formBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  cancelBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  cancelTxt: { fontSize: 13, color: 'rgba(240,240,255,0.4)' },
  confirmBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99,
    backgroundColor: 'rgba(124,106,247,0.2)', borderWidth: 1, borderColor: 'rgba(124,106,247,0.4)',
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmTxt: { fontSize: 13, color: '#7c6af7', fontWeight: '600' },

  // Tags
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: '#1a1a24',
  },
  tagChipActive: { backgroundColor: 'rgba(124,106,247,0.18)', borderColor: 'rgba(124,106,247,0.5)' },
  tagChipTxt: { fontSize: 13, color: 'rgba(240,240,255,0.45)' },
  tagChipTxtActive: { color: '#7c6af7', fontWeight: '600' },

  // Save
  saveBtn: { borderRadius: 16, overflow: 'hidden' },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnGrad: { paddingVertical: 16, alignItems: 'center' },
  saveTxt: { color: 'white', fontWeight: '700', fontSize: 15, letterSpacing: 0.3 },

  // Progress
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 13, color: 'rgba(240,240,255,0.5)' },
  progressValue: { fontSize: 13, fontWeight: '600', color: '#7c6af7' },
  progressBar: { height: 6, backgroundColor: '#1a1a24', borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },

  // Timeline tab
  timelineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timelineCount: { fontSize: 12, color: 'rgba(240,240,255,0.4)', backgroundColor: '#1a1a24', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
})
