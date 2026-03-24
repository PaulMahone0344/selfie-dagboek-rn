import { View, Text, TouchableOpacity, StyleSheet, Dimensions, FlatList } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as WebBrowser from 'expo-web-browser'
import * as Google from 'expo-auth-session/providers/google'
import { useEffect, useRef, useState } from 'react'

WebBrowser.maybeCompleteAuthSession()

const GOOGLE_CLIENT_ID_ANDROID = '567891813539-juqjjkvbdhu63h2ujh2eckhn8mdmfei1.apps.googleusercontent.com'
const GOOGLE_CLIENT_ID_WEB = '567891813539-0duf0drdniut70oosmd68os3t7op2il1.apps.googleusercontent.com'

const { width, height } = Dimensions.get('window')

const SLIDES = [
  {
    key: 'welcome',
    emoji: '👋',
    title: 'Welkom!',
    desc: 'Jouw persoonlijke selfie dagboek voor 365 dagen.',
    gradient: ['#7c6af7', '#a78bfa'],
  },
  {
    key: 'selfie',
    emoji: '📷',
    title: 'Elke dag een selfie',
    desc: 'Maak dagelijks een foto van jezelf en schrijf hoe je dag was.',
    gradient: ['#f76ab4', '#fb923c'],
  },
  {
    key: 'timeline',
    emoji: '🗓️',
    title: 'Kijk terug',
    desc: 'Bekijk hoe jij veranderd bent door het hele jaar heen.',
    gradient: ['#06b6d4', '#7c6af7'],
  },
  {
    key: 'start',
    emoji: '🚀',
    title: 'Klaar!',
    desc: 'Log in met Google of begin direct.',
    gradient: ['#10b981', '#7c6af7'],
    isLast: true,
  },
]

export default function WelcomeScreen({ onLogin }) {
  const [index, setIndex] = useState(0)
  const flatRef = useRef(null)

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: GOOGLE_CLIENT_ID_ANDROID,
    webClientId: GOOGLE_CLIENT_ID_WEB,
  })

  useEffect(() => {
    if (response?.type === 'success') {
      fetchGoogleUser(response.authentication.accessToken)
    }
  }, [response])

  async function fetchGoogleUser(token) {
    const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const user = await res.json()
    onLogin({ name: user.name, email: user.email, photo: user.picture, provider: 'google' })
  }

  function goTo(i) {
    flatRef.current?.scrollToIndex({ index: i, animated: true })
    setIndex(i)
  }

  function renderSlide({ item, index: i }) {
    return (
      <View style={s.slide}>
        <LinearGradient colors={['#0a0a0f', '#13101f', '#0a0a0f']} style={StyleSheet.absoluteFill} />
        <View style={[s.blob, s.blob1]} />
        <View style={[s.blob, s.blob2]} />

        {/* Content */}
        <View style={s.hero}>
          <LinearGradient colors={item.gradient} style={s.iconCircle}>
            <Text style={s.emoji}>{item.emoji}</Text>
          </LinearGradient>
          <Text style={s.title}>{item.title}</Text>
          <Text style={s.desc}>{item.desc}</Text>
        </View>

        {/* Bottom */}
        <View style={s.bottom}>

          {/* Dots */}
          <View style={s.dots}>
            {SLIDES.map((_, di) => (
              <View key={di} style={[s.dot, di === index && s.dotActive]} />
            ))}
          </View>

          {/* Navigatie */}
          <View style={s.nav}>
            {/* Pijl links */}
            <TouchableOpacity
              style={[s.arrowBtn, index === 0 && s.arrowDisabled]}
              onPress={() => index > 0 && goTo(index - 1)}
              activeOpacity={0.7}
            >
              <Text style={s.arrowText}>←</Text>
            </TouchableOpacity>

            {/* Midden: X knop op laatste slide, anders leeg */}
            {item.isLast ? (
              <View style={s.centerBtns}>
                <TouchableOpacity
                  style={s.googleBtn}
                  onPress={() => promptAsync()}
                  disabled={!request}
                  activeOpacity={0.8}
                >
                  <Text style={s.googleIcon}>G</Text>
                  <Text style={s.googleBtnText}>Google</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.closeBtn}
                  onPress={() => onLogin({ name: 'Gast', email: '', photo: null, provider: 'guest' })}
                  activeOpacity={0.8}
                >
                  <Text style={s.closeText}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ flex: 1 }} />
            )}

            {/* Pijl rechts */}
            <TouchableOpacity
              style={[s.arrowBtn, item.isLast && s.arrowDisabled]}
              onPress={() => !item.isLast && goTo(index + 1)}
              activeOpacity={0.7}
            >
              <Text style={s.arrowText}>→</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={flatRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={item => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled
        style={{ flex: 1 }}
        onMomentumScrollEnd={e => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width)
          setIndex(i)
        }}
      />
    </View>
  )
}

const s = StyleSheet.create({
  slide: { width, height, backgroundColor: '#0a0a0f', justifyContent: 'space-between', paddingBottom: 60 },

  blob: { position: 'absolute', borderRadius: 999 },
  blob1: { width: 300, height: 300, top: -80, left: -80, backgroundColor: 'rgba(124,106,247,0.10)' },
  blob2: { width: 250, height: 250, top: 200, right: -60, backgroundColor: 'rgba(247,106,180,0.08)' },

  hero: { alignItems: 'center', paddingTop: 140, paddingHorizontal: 40, gap: 20 },
  iconCircle: { width: 110, height: 110, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emoji: { fontSize: 48 },
  title: { fontSize: 32, fontWeight: '800', color: '#f0f0ff', letterSpacing: -0.5, textAlign: 'center' },
  desc: { fontSize: 16, color: 'rgba(240,240,255,0.5)', textAlign: 'center', lineHeight: 24, maxWidth: 280 },

  bottom: { paddingHorizontal: 24, gap: 20 },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.15)' },
  dotActive: { width: 24, backgroundColor: '#7c6af7' },

  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  arrowBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#1a1a24',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  arrowDisabled: { opacity: 0.2 },
  arrowText: { fontSize: 20, color: '#f0f0ff' },

  centerBtns: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },

  googleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 14,
    borderRadius: 99,
  },
  googleIcon: { fontSize: 16, fontWeight: '800', color: '#4285F4' },
  googleBtnText: { fontSize: 15, fontWeight: '700', color: '#111' },

  closeBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#1a1a24',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  closeText: { fontSize: 20, color: 'rgba(240,240,255,0.6)' },
})
