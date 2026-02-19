import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  RefreshControl,
} from 'react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function AnalyticsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalPlayers: 0,
    uniqueTeams: 0,
    avgPlayersPerOrder: 0,
    recentOrders: [] as any[],
  });

  const fade = useRef(new Animated.Value(0)).current;
  const slide1 = useRef(new Animated.Value(40)).current;
  const slide2 = useRef(new Animated.Value(40)).current;
  const slide3 = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) fetchAnalytics();
      else setLoading(false);
    });
    return () => unsub();
  }, []);

  const fetchAnalytics = async () => {
    if (!auth.currentUser) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const q = query(collection(db, 'orders'), where('userId', '==', auth.currentUser.uid));
      const snap = await getDocs(q);

      let totalPlayers = 0;
      const teamSet = new Set<string>();
      const recent: any[] = [];

      snap.forEach((doc) => {
        const data = doc.data();
        totalPlayers += data.players?.length || 0;
        if (data.teamName) teamSet.add(data.teamName);
        recent.push({ id: doc.id, ...data });
      });

      recent.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      setStats({
        totalOrders: snap.size,
        totalPlayers,
        uniqueTeams: teamSet.size,
        avgPlayersPerOrder: snap.size > 0 ? Math.round(totalPlayers / snap.size) : 0,
        recentOrders: recent.slice(0, 5),
      });

      Animated.sequence([
        Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.stagger(100, [
          Animated.spring(slide1, { toValue: 0, useNativeDriver: true, tension: 50 }),
          Animated.spring(slide2, { toValue: 0, useNativeDriver: true, tension: 50 }),
          Animated.spring(slide3, { toValue: 0, useNativeDriver: true, tension: 50 }),
        ]),
      ]).start();
    } catch (e) {
      console.log('Analytics fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a73e8" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAnalytics(); }} tintColor="#1a73e8" />}
    >
      <View style={styles.bg1} />
      <View style={styles.bg2} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fade }]}>
        <Text style={styles.headerIcon}>📊</Text>
        <Text style={styles.headerTitle}>Your Analytics</Text>
        <Text style={styles.headerSub}>Performance overview</Text>
      </Animated.View>

      {/* Stats Cards */}
      <Animated.View style={[styles.statsRow, { opacity: fade, transform: [{ translateY: slide1 }] }]}>
        <View style={[styles.statCard, { borderLeftColor: '#1a73e8' }]}>
          <Text style={[styles.statNum, { color: '#1a73e8' }]}>{stats.totalOrders}</Text>
          <Text style={styles.statLabel}>Total Orders</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#34a853' }]}>
          <Text style={[styles.statNum, { color: '#34a853' }]}>{stats.totalPlayers}</Text>
          <Text style={styles.statLabel}>Total Players</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.statsRow, { opacity: fade, transform: [{ translateY: slide1 }] }]}>
        <View style={[styles.statCard, { borderLeftColor: '#9c27b0' }]}>
          <Text style={[styles.statNum, { color: '#9c27b0' }]}>{stats.uniqueTeams}</Text>
          <Text style={styles.statLabel}>Unique Teams</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#f59e0b' }]}>
          <Text style={[styles.statNum, { color: '#f59e0b' }]}>{stats.avgPlayersPerOrder}</Text>
          <Text style={styles.statLabel}>Avg Players/Order</Text>
        </View>
      </Animated.View>

      {/* Recent Activity */}
      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide2 }] }]}>
        <Text style={styles.cardHead}>🕒 Recent Activity</Text>
        {stats.recentOrders.length === 0 ? (
          <Text style={styles.emptyText}>No recent orders</Text>
        ) : (
          stats.recentOrders.map((order, i) => (
            <View key={order.id} style={styles.activityRow}>
              <View style={styles.activityDot} />
              <View style={styles.activityInfo}>
                <Text style={styles.activityTeam}>{order.teamName || 'Unknown Team'}</Text>
                <Text style={styles.activityMeta}>
                  {order.players?.length || 0} players • {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                </Text>
              </View>
            </View>
          ))
        )}
      </Animated.View>

      {/* Insights */}
      <Animated.View style={[styles.card, { opacity: fade, transform: [{ translateY: slide3 }] }]}>
        <Text style={styles.cardHead}>💡 Insights</Text>
        {stats.totalOrders === 0 ? (
          <Text style={styles.emptyText}>Place your first order to see insights</Text>
        ) : (
          <>
            <View style={styles.insightRow}>
              <Text style={styles.insightIcon}>✅</Text>
              <Text style={styles.insightText}>You've placed {stats.totalOrders} {stats.totalOrders === 1 ? 'order' : 'orders'} so far</Text>
            </View>
            <View style={styles.insightRow}>
              <Text style={styles.insightIcon}>👥</Text>
              <Text style={styles.insightText}>Managing {stats.totalPlayers} {stats.totalPlayers === 1 ? 'player' : 'players'} across {stats.uniqueTeams} {stats.uniqueTeams === 1 ? 'team' : 'teams'}</Text>
            </View>
            <View style={styles.insightRow}>
              <Text style={styles.insightIcon}>📈</Text>
              <Text style={styles.insightText}>Average of {stats.avgPlayersPerOrder} players per order</Text>
            </View>
          </>
        )}
      </Animated.View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  bg1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(26,115,232,0.07)', top: -70, left: -70 },
  bg2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(156,39,176,0.05)', bottom: 80, right: -50 },

  loadingText: { color: '#64748b', fontSize: 14, marginTop: 12 },

  header: { alignItems: 'center', paddingTop: 24, paddingBottom: 20 },
  headerIcon: { fontSize: 48, marginBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  headerSub: { fontSize: 14, color: '#64748b' },

  statsRow: { flexDirection: 'row', paddingHorizontal: 14, gap: 12, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: '#1e293b', borderRadius: 16, padding: 18, borderLeftWidth: 4, borderWidth: 1, borderColor: '#334155' },
  statNum: { fontSize: 26, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 },

  card: { backgroundColor: '#1e293b', margin: 14, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 16 },

  activityRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1a73e8', marginRight: 12 },
  activityInfo: { flex: 1 },
  activityTeam: { fontSize: 14, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  activityMeta: { fontSize: 12, color: '#64748b' },

  insightRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  insightIcon: { fontSize: 20, marginRight: 12 },
  insightText: { flex: 1, fontSize: 14, color: '#94a3b8', lineHeight: 20 },

  emptyText: { fontSize: 14, color: '#64748b', fontStyle: 'italic' },
});