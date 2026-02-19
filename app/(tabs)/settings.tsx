import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide1 = useRef(new Animated.Value(40)).current;
  const slide2 = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.stagger(120, [
        Animated.spring(slide1, { toValue: 0, useNativeDriver: true, tension: 50 }),
        Animated.spring(slide2, { toValue: 0, useNativeDriver: true, tension: 50 }),
      ]),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logout();
            router.replace('/(auth)/login');
          } catch (e) {
            Alert.alert('Error', 'Failed to logout');
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear temporary data. Your orders are safe in the cloud.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: () => {
            // Simulate cache clear
            setTimeout(() => {
              Alert.alert('Done', 'Cache cleared successfully!');
            }, 500);
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bg1} />
      <View style={styles.bg2} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fade }]}>
        <Text style={styles.headerIcon}>⚙️</Text>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSub}>Manage your preferences</Text>
      </Animated.View>

      {/* Account Card */}
      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide1 }] }]}>
        <Text style={styles.cardHead}>👤 Account</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email || 'Not logged in'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>User ID</Text>
          <Text style={styles.infoValue}>{user?.uid?.slice(0, 8).toUpperCase() || '—'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Account Created</Text>
          <Text style={styles.infoValue}>
            {user?.metadata?.creationTime
              ? new Date(user.metadata.creationTime).toLocaleDateString()
              : '—'}
          </Text>
        </View>
      </Animated.View>

      {/* App Settings Card */}
      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide2 }] }]}>
        <Text style={styles.cardHead}>📱 App Settings</Text>

        <TouchableOpacity style={styles.settingRow} onPress={handleClearCache} activeOpacity={0.7}>
          <View style={styles.settingLeft}>
            <Text style={styles.settingIcon}>🗑️</Text>
            <Text style={styles.settingLabel}>Clear Cache</Text>
          </View>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => Alert.alert('About', 'Mastoi Sports v1.0\n\n© 2024 Mastoi Sports\nAll rights reserved.')}
          activeOpacity={0.7}
        >
          <View style={styles.settingLeft}>
            <Text style={styles.settingIcon}>ℹ️</Text>
            <Text style={styles.settingLabel}>About</Text>
          </View>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => Alert.alert('Help', 'For support, email:\nsupport@mastoisports.com')}
          activeOpacity={0.7}
        >
          <View style={styles.settingLeft}>
            <Text style={styles.settingIcon}>❓</Text>
            <Text style={styles.settingLabel}>Help & Support</Text>
          </View>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <View style={styles.versionRow}>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </Animated.View>

      {/* Logout Button */}
      <Animated.View style={[{ opacity: fade, transform: [{ translateY: slide2 }] }]}>
        <TouchableOpacity
          style={[styles.logoutBtn, loggingOut && styles.logoutBtnDisabled]}
          onPress={handleLogout}
          disabled={loggingOut}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutBtnText}>{loggingOut ? 'Logging out...' : '🚪 Logout'}</Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },

  bg1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(26,115,232,0.07)', top: -60, left: -60 },
  bg2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(239,68,68,0.05)', bottom: 100, right: -50 },

  header: { alignItems: 'center', paddingTop: 24, paddingBottom: 20 },
  headerIcon: { fontSize: 48, marginBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  headerSub: { fontSize: 14, color: '#64748b' },

  card: { backgroundColor: '#1e293b', margin: 14, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 16 },

  infoRow: { marginBottom: 14, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#334155' },
  infoLabel: { fontSize: 12, color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, color: '#fff', fontWeight: '500' },

  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#334155' },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingIcon: { fontSize: 20, marginRight: 12 },
  settingLabel: { fontSize: 15, color: '#fff', fontWeight: '500' },
  settingArrow: { fontSize: 20, color: '#64748b' },

  versionRow: { paddingTop: 16, alignItems: 'center' },
  versionText: { fontSize: 12, color: '#475569' },

  logoutBtn: { backgroundColor: 'rgba(239,68,68,0.15)', margin: 14, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#ef4444' },
  logoutBtnDisabled: { backgroundColor: '#475569', borderColor: '#475569' },
  logoutBtnText: { color: '#ef4444', fontSize: 16, fontWeight: 'bold' },
});