import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ScrollView, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState({ orders: 0, players: 0, teams: 0 });

  const fade = useRef(new Animated.Value(0)).current;
  const slide1 = useRef(new Animated.Value(50)).current;
  const slide2 = useRef(new Animated.Value(50)).current;
  const slide3 = useRef(new Animated.Value(50)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.stagger(120, [
        Animated.spring(slide1, { toValue: 0, useNativeDriver: true, tension: 50 }),
        Animated.spring(slide2, { toValue: 0, useNativeDriver: true, tension: 50 }),
        Animated.spring(slide3, { toValue: 0, useNativeDriver: true, tension: 50 }),
      ]),
    ]).start();

    const p = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.06, duration: 1800, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
    ]));
    p.start();
    return () => p.stop();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
        const snap = await getDocs(q);
        let totalPlayers = 0;
        const teamSet = new Set<string>();
        snap.forEach((doc) => {
          const d = doc.data();
          totalPlayers += d.players?.length || 0;
          if (d.teamName) teamSet.add(d.teamName);
        });
        setStats({ orders: snap.size, players: totalPlayers, teams: teamSet.size });
      } catch (e) {
        console.log('Stats fetch error:', e);
      }
    };
    fetchStats();
  }, [user]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bg1} />
      <View style={styles.bg2} />

      {/* Hero */}
      <Animated.View style={[styles.hero, { opacity: fade, transform: [{ translateY: slide1 }] }]}>
        <Animated.View style={[styles.logoWrap, { transform: [{ scale: pulse }] }]}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>⚽</Text>
          </View>
        </Animated.View>
        <Text style={styles.heroTitle}>MASTOI SPORTS</Text>
        <Text style={styles.heroSub}>Welcome, {user?.email?.split('@')[0] || 'User'}!</Text>
      </Animated.View>

      {/* Stats */}
      <Animated.View style={[styles.statsRow, { opacity: fade, transform: [{ translateY: slide2 }] }]}>
        {[
          { label: 'Orders', value: stats.orders, color: '#1a73e8' },
          { label: 'Players', value: stats.players, color: '#34a853' },
          { label: 'Teams', value: stats.teams, color: '#9c27b0' },
        ].map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Actions */}
      <Animated.View style={[styles.actionsWrap, { opacity: fade, transform: [{ translateY: slide3 }] }]}>
        {[
          { icon: '➕', title: 'Create Order', sub: 'Add team & players', color: 'rgba(26,115,232,0.15)', route: '/explore' },
          { icon: '📦', title: 'My Orders', sub: 'View all orders', color: 'rgba(52,168,83,0.15)', route: '/orders' },
          { icon: '📊', title: 'Analytics', sub: 'View your stats', color: 'rgba(156,39,176,0.15)', route: '/analytics' },
          { icon: '⚙️', title: 'Settings', sub: 'App preferences', color: 'rgba(234,67,53,0.15)', route: '/settings' },
        ].map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.actionCard}
            onPress={() => router.push(item.route)}
            activeOpacity={0.82}
          >
            <View style={[styles.actionIconBg, { backgroundColor: item.color }]}>
              <Text style={styles.actionIconText}>{item.icon}</Text>
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionSub}>{item.sub}</Text>
            </View>
            <Text style={styles.actionArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  bg1: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(26,115,232,0.07)', top: -60, right: -60 },
  bg2: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(52,168,83,0.05)', bottom: 120, left: -50 },

  hero: { alignItems: 'center', paddingTop: 36, paddingBottom: 28 },
  logoWrap: { marginBottom: 14 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', shadowColor: '#1a73e8', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 14, elevation: 7 },
  logoEmoji: { fontSize: 38 },
  heroTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', letterSpacing: 2, marginBottom: 4 },
  heroSub: { fontSize: 15, color: '#64748b' },

  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 22 },
  statCard: { flex: 1, backgroundColor: '#1e293b', borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  statNum: { fontSize: 22, fontWeight: 'bold', marginBottom: 3 },
  statLabel: { fontSize: 11, color: '#64748b' },

  actionsWrap: { paddingHorizontal: 16 },
  actionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  actionIconBg: { width: 50, height: 50, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  actionIconText: { fontSize: 24 },
  actionTextWrap: { flex: 1 },
  actionTitle: { fontSize: 15, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  actionSub: { fontSize: 12, color: '#64748b' },
  actionArrow: { fontSize: 22, color: '#64748b' },
});