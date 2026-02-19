import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Animated, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface Order {
  id: string;
  teamName: string;
  players: any[];
  createdAt: string;
  status: string;
  userEmail: string;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'placed': return '#1a73e8';
    case 'processing': return '#f59e0b';
    case 'completed': return '#34a853';
    case 'cancelled': return '#ef4444';
    default: return '#64748b';
  }
}

function AnimatedOrderCard({ order, index, router, onCancel, onPDF }: any) {
  const slideY = useRef(new Animated.Value(80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideY, { toValue: 0, duration: 2000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ]).start();
    }, index * 200);
  }, [index]);

  const statusColor = getStatusColor(order.status || 'placed');

  const canCancel = () => {
    if (!order.createdAt) return false;
    if (order.status === 'cancelled' || order.status === 'completed') return false;
    return (Date.now() - new Date(order.createdAt).getTime()) < 24 * 60 * 60 * 1000;
  };

  return (
    <Animated.View style={[styles.orderCard, { opacity, transform: [{ translateY: slideY }, { scale }] }]}>
      <View style={[styles.topStripe, { backgroundColor: statusColor }]} />

      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderTeam}>{order.teamName || 'Unknown Team'}</Text>
          <Text style={styles.orderMeta}>
            {order.players?.length || 0} players
            {order.createdAt ? ` • ${new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '22', borderColor: statusColor }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {(order.status || 'placed').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.playersPreview}>
        {(order.players || []).slice(0, 4).map((p: any, idx: number) => (
          <View key={idx} style={[styles.miniAvatar, { marginLeft: idx > 0 ? -9 : 0, zIndex: 5 - idx }]}>
            <Text style={styles.miniAvatarText}>{p?.playerName?.[0]?.toUpperCase() || '?'}</Text>
          </View>
        ))}
        {(order.players?.length || 0) > 4 && (
          <View style={[styles.miniAvatar, { backgroundColor: '#334155', marginLeft: -9, zIndex: 0 }]}>
            <Text style={[styles.miniAvatarText, { fontSize: 10 }]}>+{(order.players?.length || 0) - 4}</Text>
          </View>
        )}
        <Text style={styles.playerNamesText}>
          {(order.players || []).slice(0, 2).map((p: any) => p?.playerName || '').join(', ')}
          {(order.players?.length || 0) > 2 ? ` +${(order.players?.length || 0) - 2} more` : ''}
        </Text>
      </View>

      <View style={styles.orderActions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: '/edit-order',
              params: { orderId: order.id, teamName: order.teamName, playersData: JSON.stringify(order.players) },
            })
          }
        >
          <Text style={styles.editBtnText}>✏️ Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.pdfBtn} onPress={() => onPDF(order)}>
          <Text style={styles.pdfBtnText}>📄 PDF</Text>
        </TouchableOpacity>

        {canCancel() && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => onCancel(order)}>
            <Text style={styles.cancelBtnText}>🗑️</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) fetchOrders();
      else setLoading(false);
    });
    return () => unsub();
  }, []);

  const fetchOrders = async () => {
    if (!auth.currentUser) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const q = query(collection(db, 'orders'), where('userId', '==', auth.currentUser.uid));
      const snap = await getDocs(q);
      const list: Order[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Order));
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      setOrders(list);
      setAnimKey((k) => k + 1);
    } catch (e) {
      console.log('Fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const cancelOrder = (order: Order) => {
    Alert.alert(
      '🗑️ Cancel Order',
      `Cancel order for "${order.teamName}"?\n\nThis cannot be undone.`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'orders', order.id));
              setOrders((prev) => prev.filter((o) => o.id !== order.id));
              Alert.alert('✅ Done', 'Order cancelled.');
            } catch {
              Alert.alert('Error', 'Failed to cancel.');
            }
          },
        },
      ]
    );
  };

  const generatePDF = async (order: Order) => {
    try {
      // PDF WITHOUT AGE COLUMN - For all players (5-14 and 15+)
      const rows = (order.players || []).map((p: any, i: number) => `
        <tr>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${i + 1}</td>
          <td style="padding:10px;border:1px solid #ddd;">${p.playerName || '—'}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.jerseyNo || '—'}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.size || '—'}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.bazoType === 'full' ? 'Full Bazo' : 'Half Bazo'}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.shirtType === 'full' ? 'Full Shirt' : 'Only Shirt'}</td>
        </tr>`).join('');

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:Arial,sans-serif;padding:30px;max-width:900px;margin:0 auto}
        .hdr{text-align:center;border-bottom:3px solid #1a73e8;padding-bottom:18px;margin-bottom:24px}
        .logo{font-size:26px;font-weight:bold;color:#1a73e8}
        .info{background:#f5f5f5;border-radius:8px;padding:16px;margin-bottom:20px}
        .info p{margin:6px 0;font-size:14px} .info strong{color:#333}
        table{width:100%;border-collapse:collapse;margin-top:10px}
        th{background:#1a73e8;color:#fff;padding:12px;font-size:12px;text-align:left}
        td{font-size:12px;color:#333}
        tr:nth-child(even){background:#f9f9f9}
        .footer{margin-top:36px;text-align:center;border-top:2px solid #ddd;padding-top:18px;color:#666;font-size:13px}
      </style></head><body>
        <div class="hdr"><div class="logo">⚽ MASTOI SPORTS</div></div>
        <div class="info">
          <p><strong>Order ID:</strong> ${order.id.slice(0, 8).toUpperCase()}</p>
          <p><strong>Team:</strong> ${order.teamName}</p>
          <p><strong>Date:</strong> ${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}</p>
          <p><strong>Players:</strong> ${order.players?.length || 0}</p>
        </div>
        <table><thead><tr>
          <th style="text-align:center">#</th><th>Name</th><th style="text-align:center">Jersey</th>
          <th style="text-align:center">Size</th>
          <th style="text-align:center">Bazo Type</th><th style="text-align:center">Shirt Type</th>
        </tr></thead><tbody>${rows}</tbody></table>
        <div class="footer"><p><strong>Mastoi Sports</strong></p></div>
      </body></html>`;

      const { uri } = await Print.printToFileAsync({ html, base64: false });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
      } else {
        Alert.alert('Done', 'PDF generated!');
      }
    } catch {
      Alert.alert('Error', 'Failed to generate PDF.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a73e8" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} tintColor="#1a73e8" />}
        contentContainerStyle={styles.center}
      >
        <View style={styles.emptyBox}>
          <View style={styles.emptyIconBg}>
            <Text style={styles.emptyIcon}>📦</Text>
          </View>
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptySub}>Create your first order!</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/explore')}>
            <Text style={styles.emptyBtnText}>+ Create Order</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} tintColor="#1a73e8" />}
    >
      <View style={styles.bg1} />
      <View style={styles.bg2} />

      <View style={styles.listHeader}>
        <Text style={styles.listHeaderLabel}>Your Orders</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>{orders.length}</Text>
        </View>
      </View>

      {orders.map((order, i) => (
        <AnimatedOrderCard
          key={`${order.id}-${animKey}`}
          order={order}
          index={i}
          router={router}
          onCancel={cancelOrder}
          onPDF={generatePDF}
        />
      ))}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bg1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(26,115,232,0.07)', top: -70, left: -70 },
  bg2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(52,168,83,0.05)', bottom: 80, right: -50 },
  loadingText: { color: '#64748b', fontSize: 14, marginTop: 12 },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  listHeaderLabel: { fontSize: 13, color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  countBadge: { backgroundColor: '#1a73e8', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  countBadgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  emptyBox: { alignItems: 'center', paddingHorizontal: 28 },
  emptyIconBg: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center', marginBottom: 22, borderWidth: 1, borderColor: '#334155' },
  emptyIcon: { fontSize: 44 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 28 },
  emptyBtn: { backgroundColor: '#1a73e8', borderRadius: 14, paddingHorizontal: 32, paddingVertical: 15 },
  emptyBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  orderCard: { backgroundColor: '#1e293b', marginHorizontal: 14, marginBottom: 14, borderRadius: 18, borderWidth: 1, borderColor: '#334155', overflow: 'hidden' },
  topStripe: { height: 3 },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, paddingBottom: 10 },
  orderTeam: { fontSize: 17, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  orderMeta: { fontSize: 12, color: '#64748b' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  playersPreview: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 14 },
  miniAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0f172a' },
  miniAvatarText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  playerNamesText: { fontSize: 12, color: '#64748b', marginLeft: 10, flex: 1 },
  orderActions: { flexDirection: 'row', gap: 8, padding: 14, paddingTop: 0 },
  editBtn: { flex: 1, backgroundColor: '#1a73e8', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  editBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  pdfBtn: { flex: 1, backgroundColor: '#34a853', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  pdfBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  cancelBtn: { width: 44, backgroundColor: 'rgba(239,68,68,0.12)', borderRadius: 10, paddingVertical: 11, alignItems: 'center', borderWidth: 1, borderColor: '#ef4444' },
  cancelBtnText: { color: '#ef4444', fontSize: 16, fontWeight: '600' },
});