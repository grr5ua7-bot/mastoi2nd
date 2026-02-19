import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Animated, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../../firebase/firebase';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const snap = await getDoc(doc(db, 'orders', id));
        if (snap.exists()) setOrder(snap.data());
        else Alert.alert('Error', 'Order not found');
      } catch (e) {
        Alert.alert('Error', 'Failed to load order');
      } finally {
        setLoading(false);
        Animated.timing(fade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#fff', fontSize: 16 }}>Order not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'placed': return '#1a73e8';
      case 'processing': return '#ff9800';
      case 'completed': return '#34a853';
      case 'cancelled': return '#ef4444';
      default: return '#64748b';
    }
  };

  // Size breakdown
  const sizeCount: Record<string, number> = {};
  (order.players || []).forEach((p: any) => { sizeCount[p.size] = (sizeCount[p.size] || 0) + 1; });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bg1} />

      <Animated.View style={[{ opacity: fade }]}>
        {/* Header */}
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.teamName}>{order.teamName}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '20', borderColor: getStatusColor(order.status) }]}>
              <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
              </Text>
            </View>
          </View>
          <Text style={styles.orderMeta}>
            Order ID: {id?.slice(0, 8).toUpperCase()} • {new Date(order.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {/* Size Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardHead}>📊 Size Breakdown</Text>
          <View style={styles.sizeRow}>
            {Object.entries(sizeCount).map(([s, count]) => (
              <View key={s} style={styles.sizeChip}>
                <Text style={styles.sizeChipLabel}>{s}</Text>
                <Text style={styles.sizeChipCount}>{count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* All Players */}
        <View style={styles.card}>
          <Text style={styles.cardHead}>👥 All Players ({order.players?.length || 0})</Text>
          {(order.players || []).map((p: any, i: number) => (
            <View key={i} style={styles.playerRow}>
              <View style={styles.numBadge}><Text style={styles.numText}>{i + 1}</Text></View>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{p.playerName}</Text>
                <Text style={styles.playerSub}>
                  Jersey #{p.jerseyNo} • {p.size} • {p.type === 'full' ? 'Full Sleeve' : 'Half Sleeve'}
                  {p.age ? ` • Age ${p.age}` : ''}
                  {p.extraSize ? ` • ${p.extraSize}` : ''}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Back Button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.backBtnText}>← Back to Orders</Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  bg1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(26,115,232,0.07)', top: -40, right: -40 },

  card: { backgroundColor: '#1e293b', margin: 12, marginTop: 8, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 14 },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  teamName: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  statusText: { fontSize: 12, fontWeight: '600' },
  orderMeta: { fontSize: 12, color: '#64748b' },

  sizeRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  sizeChip: { backgroundColor: '#0f172a', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', borderWidth: 1, borderColor: '#334155', minWidth: 60 },
  sizeChipLabel: { fontSize: 13, fontWeight: 'bold', color: '#1a73e8' },
  sizeChipCount: { fontSize: 11, color: '#64748b', marginTop: 2 },

  playerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  numBadge: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  numText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  playerInfo: { flex: 1 },
  playerName: { fontSize: 15, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  playerSub: { fontSize: 12, color: '#64748b' },

  backBtn: { margin: 12, backgroundColor: '#1e293b', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  backBtnText: { color: '#1a73e8', fontSize: 15, fontWeight: '600' },
});
