import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function ModalScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>💬</Text>
        <Text style={styles.title}>Modal</Text>
        <Text style={styles.sub}>This is a modal screen placeholder.</Text>
        <TouchableOpacity style={styles.btn} onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.btnText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#1e293b', borderRadius: 20, padding: 32, width: '85%', alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  sub: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24 },
  btn: { backgroundColor: '#1a73e8', borderRadius: 12, paddingHorizontal: 32, paddingVertical: 13, shadowColor: '#1a73e8', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});
