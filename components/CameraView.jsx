import { useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, Image, StyleSheet, Alert
} from 'react-native'
import { CameraView as ExpoCameraView, useCameraPermissions } from 'expo-camera'

export default function CameraComponent({ onCapture, existingPhoto }) {
  const [permission, requestPermission] = useCameraPermissions()
  const [photo, setPhoto] = useState(existingPhoto || null)
  const [retaking, setRetaking] = useState(false)
  const cameraRef = useRef(null)

  async function takePicture() {
    if (!cameraRef.current) return
    try {
      const result = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
        mirror: true,
      })
      setPhoto(result.uri)
      setRetaking(false)
      onCapture(result.uri)
    } catch {
      Alert.alert('Fout', 'Kon geen foto maken.')
    }
  }

  if (!permission) return <View style={s.box} />

  if (!permission.granted) {
    return (
      <View style={s.permBox}>
        <Text style={s.permIcon}>📷</Text>
        <Text style={s.permText}>Camera toegang nodig</Text>
        <TouchableOpacity style={s.permBtn} onPress={requestPermission}>
          <Text style={s.permBtnText}>Toegang geven</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (photo && !retaking) {
    return (
      <View style={s.box}>
        <Image source={{ uri: photo }} style={s.preview} />
        <TouchableOpacity style={s.retakeBtn} onPress={() => { setRetaking(true) }}>
          <Text style={s.retakeTxt}>Opnieuw</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={s.box}>
      <ExpoCameraView
        ref={cameraRef}
        style={s.camera}
        facing="front"
      />
      <View style={s.overlay}>
        <TouchableOpacity style={s.captureBtn} onPress={takePicture}>
          <View style={s.captureInner} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  box: {
    borderRadius: 20,
    overflow: 'hidden',
    aspectRatio: 4 / 3,
    backgroundColor: '#111118',
  },
  camera: {
    flex: 1,
  },
  preview: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    paddingBottom: 20,
    alignItems: 'center',
    background: 'transparent',
  },
  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: 'white',
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'white',
  },
  retakeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
  },
  retakeTxt: {
    color: 'white',
    fontSize: 13,
  },
  permBox: {
    aspectRatio: 4 / 3,
    backgroundColor: '#111118',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  permIcon: { fontSize: 48 },
  permText: { color: 'rgba(240,240,255,0.5)', fontSize: 14 },
  permBtn: {
    backgroundColor: '#7c6af7',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 99,
    marginTop: 8,
  },
  permBtnText: { color: 'white', fontWeight: '600', fontSize: 14 },
})
