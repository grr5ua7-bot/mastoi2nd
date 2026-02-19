import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, KeyboardAvoidingView, Platform, Animated, ScrollView,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const logoScale = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(80)).current;
  const formFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, tension: 40, friction: 5 }),
      Animated.parallel([
        Animated.spring(formSlide, { toValue: 0, useNativeDriver: true, tension: 50 }),
        Animated.timing(formFade, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const handleSignup = async () => {
    if (!email.trim() || !password.trim() || !confirmPass.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (password !== confirmPass) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await signUp(email.trim(), password);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Signup Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.logoBox, { transform: [{ scale: logoScale }] }]}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>⚽</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.card, { opacity: formFade, transform: [{ translateY: formSlide }] }]}>
          <Text style={styles.title}>MASTOI SPORTS</Text>
          <Text style={styles.subtitle}>Create your account</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput style={styles.input} placeholder="you@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#475569" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>🔐</Text>
              <TextInput style={styles.input} placeholder="Min 6 characters" value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#475569" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirm Password</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputIcon}>🔐</Text>
              <TextInput style={styles.input} placeholder="Re-enter password" value={confirmPass} onChangeText={setConfirmPass} secureTextEntry placeholderTextColor="#475569" />
            </View>
          </View>

          <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleSignup} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.btnText}>{loading ? 'Creating...' : 'Sign Up'}</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
            <Text style={styles.linkText}>Already have an account? <Text style={styles.linkHighlight}>Sign In</Text></Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scrollContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  circle1: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(26,115,232,0.12)', top: -100, left: -100 },
  circle2: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(26,115,232,0.08)', bottom: -50, right: -50 },
  circle3: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(52,168,83,0.06)', top: '40%', right: -30 },
  logoBox: { marginBottom: 24 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', shadowColor: '#1a73e8', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8 },
  logoEmoji: { fontSize: 42 },
  card: { width: '100%', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#fff', letterSpacing: 2, marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#64748b', marginBottom: 28 },
  inputGroup: { width: '100%', marginBottom: 16 },
  inputLabel: { fontSize: 13, color: '#64748b', fontWeight: '600', marginBottom: 6, marginLeft: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 14, paddingHorizontal: 16, height: 52, borderWidth: 1, borderColor: '#334155' },
  inputIcon: { fontSize: 18, marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 15 },
  btn: { width: '100%', backgroundColor: '#1a73e8', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, shadowColor: '#1a73e8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 },
  btnDisabled: { backgroundColor: '#475569', shadowOpacity: 0, elevation: 0 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 22, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#334155' },
  dividerText: { color: '#475569', fontSize: 13, marginHorizontal: 12 },
  linkText: { color: '#64748b', fontSize: 14, textAlign: 'center' },
  linkHighlight: { color: '#1a73e8', fontWeight: 'bold' },
});
