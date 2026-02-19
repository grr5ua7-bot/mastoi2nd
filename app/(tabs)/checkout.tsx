import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useOrder } from '../../context/OrderContext';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

interface Player {
  id: string;
  playerName: string;
  jerseyNo: string;
  size: string;
  age: string;
  bazoType: string;
  shirtType: string;
}

function AnimatedPlayerRow({ player, index, onRemove }: any) {
  const slideX = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(slideX, { toValue: 0, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 320, useNativeDriver: true }),
      ]).start();
    }, index * 90);
  }, []);

  return (
    <Animated.View style={[styles.playerRow, { opacity, transform: [{ translateX: slideX }] }]}>
      <View style={styles.numBadge}><Text style={styles.numText}>{index + 1}</Text></View>
      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>{player.playerName}</Text>
        <Text style={styles.playerSub}>Jersey #{player.jerseyNo} • {player.size}</Text>
        <Text style={styles.playerSub}>{player.bazoType === 'full' ? 'Full Bazo' : 'Half Bazo'} • {player.shirtType === 'full' ? 'Full Shirt' : 'Only Shirt'}</Text>
      </View>
      <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
        <Text style={styles.removeBtnText}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function SuccessOverlay({ visible, orderId, onGeneratePDF, onViewOrders, pdfLoading }: any) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <Animated.View style={[styles.successBox, { transform: [{ scale }] }]}>
        <Text style={styles.successIcon}>✅</Text>
        <Text style={styles.successTitle}>Order Placed!</Text>
        <Text style={styles.successSub}>ID: {orderId}</Text>
        <TouchableOpacity style={[styles.pdfBtn, pdfLoading && styles.btnDisabled]} onPress={onGeneratePDF} disabled={pdfLoading}>
          {pdfLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.pdfBtnText}>📄 Generate & Share PDF</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.viewOrdersBtn} onPress={onViewOrders}>
          <Text style={styles.viewOrdersBtnText}>View My Orders →</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

export default function CheckoutScreen() {
  const router = useRouter();
  const { pendingTeamName, pendingPlayers, clearPendingOrder } = useOrder();

  const [players, setPlayers] = useState<Player[]>([]);
  const [teamName, setTeamName] = useState('');
  const [placing, setPlacing] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successId, setSuccessId] = useState('');

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => setCurrentUser(user));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (pendingTeamName && pendingPlayers.length > 0) {
      setTeamName(pendingTeamName);
      setPlayers(pendingPlayers);
    }
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(headerSlide, { toValue: 0, useNativeDriver: true }),
    ]).start();
  }, [pendingTeamName, pendingPlayers]);

  const removePlayer = (id: string) => {
    const updated = players.filter((p) => p.id !== id);
    if (updated.length === 0) {
      Alert.alert('Error', 'At least one player is required');
      return;
    }
    setPlayers(updated);
  };

  const generatePDF = async () => {
    setPdfLoading(true);
    try {
      // PDF WITHOUT AGE COLUMN for all players
      const rows = players.map((p, i) => `
        <tr>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${i + 1}</td>
          <td style="padding:10px;border:1px solid #ddd;">${p.playerName}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.jerseyNo}</td>
          <td style="text-align:center;padding:10px;border:1px solid #ddd;">${p.size}</td>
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
        <div class="hdr"><div class="logo">⚽ MASTOI SPORTS</div><p style="color:#666;margin-top:6px">Order Receipt</p></div>
        <div class="info">
          <p><strong>Order ID:</strong> ${successId}</p>
          <p><strong>Team:</strong> ${teamName}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
          <p><strong>Players:</strong> ${players.length}</p>
        </div>
        <table><thead><tr>
          <th style="text-align:center">#</th><th>Name</th><th style="text-align:center">Jersey</th>
          <th style="text-align:center">Size</th>
          <th style="text-align:center">Bazo Type</th><th style="text-align:center">Shirt Type</th>
        </tr></thead><tbody>${rows}</tbody></table>
        <div class="footer"><p><strong>Thank you for choosing Mastoi Sports!</strong></p><p style="margin-top:6px">support@mastoisports.com</p></div>
      </body></html>`;

      const { uri } = await Print.printToFileAsync({ html, base64: false });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Order Receipt' });
      } else {
        Alert.alert('PDF Generated', 'PDF saved successfully!');
      }
    } catch (e) {
      Alert.alert('PDF Error', 'Failed to generate PDF.');
    } finally {
      setPdfLoading(false);
    }
  };

  const placeOrder = async () => {
    if (!currentUser) {
      Alert.alert('Login Required', 'Please login first.');
      return;
    }
    if (!teamName || players.length === 0) {
      Alert.alert('Error', 'Order data is missing.');
      return;
    }

    setPlacing(true);
    try {
      const ref = await addDoc(collection(db, 'orders'), {
        teamName,
        players,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        createdAt: new Date().toISOString(),
        status: 'placed',
      });

      setSuccessId(ref.id.slice(0, 8).toUpperCase());
      setShowSuccess(true);
      clearPendingOrder();
    } catch (e: any) {
      Alert.alert('Order Failed', e?.message || 'Something went wrong.');
    } finally {
      setPlacing(false);
    }
  };

  if (!teamName && players.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>No Order Data</Text>
        <Text style={styles.emptySub}>Go back to Create Order first.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SuccessOverlay visible={showSuccess} orderId={successId} onGeneratePDF={generatePDF} onViewOrders={() => router.replace('/orders')} pdfLoading={pdfLoading} />

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={styles.bg1} />
        <View style={styles.bg2} />

        <Animated.View style={[styles.card, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <Text style={styles.cardHead}>📋 Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Team</Text>
            <Text style={styles.summaryValue}>{teamName || '—'}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Players</Text>
            <Text style={styles.summaryValue}>{players.length}</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.card, { opacity: headerFade }]}>
          <Text style={styles.cardHead}>👥 Players</Text>
          {players.map((p, i) => (
            <AnimatedPlayerRow key={p.id || i} player={p} index={i} onRemove={() => removePlayer(p.id || String(i))} />
          ))}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.placeBtn, placing && styles.btnDisabled]} onPress={placeOrder} disabled={placing || showSuccess}>
          {placing ? (
            <View style={styles.placingRow}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.placeBtnText}>  Placing Order...</Text>
            </View>
          ) : (
            <Text style={styles.placeBtnText}>✅ Place Order ({players.length} {players.length === 1 ? 'Player' : 'Players'})</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bg1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(26,115,232,0.07)', top: -60, right: -60 },
  bg2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(52,168,83,0.05)', bottom: 120, left: -50 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#64748b', marginBottom: 24 },
  backBtn: { backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 28, paddingVertical: 13 },
  backBtnText: { color: '#1a73e8', fontSize: 15, fontWeight: '600' },
  card: { backgroundColor: '#1e293b', margin: 12, marginTop: 8, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  summaryLabel: { fontSize: 15, color: '#64748b' },
  summaryValue: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  summaryDivider: { height: 1, backgroundColor: '#334155' },
  playerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  numBadge: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  numText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  playerInfo: { flex: 1 },
  playerName: { fontSize: 15, fontWeight: 'bold', color: '#fff', marginBottom: 3 },
  playerSub: { fontSize: 11, color: '#64748b', marginBottom: 1 },
  removeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center' },
  removeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  footer: { backgroundColor: '#0f172a', padding: 16, borderTopWidth: 1, borderTopColor: '#1e293b' },
  placeBtn: { backgroundColor: '#1a73e8', borderRadius: 14, padding: 17, alignItems: 'center' },
  placeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  placingRow: { flexDirection: 'row', alignItems: 'center' },
  btnDisabled: { backgroundColor: '#475569' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.94)', zIndex: 999, justifyContent: 'center', alignItems: 'center' },
  successBox: { backgroundColor: '#1e293b', borderRadius: 24, padding: 36, alignItems: 'center', width: '85%' },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  successSub: { fontSize: 14, color: '#64748b', marginBottom: 28 },
  pdfBtn: { width: '100%', backgroundColor: '#34a853', borderRadius: 12, padding: 15, alignItems: 'center', marginBottom: 12 },
  pdfBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  viewOrdersBtn: { width: '100%', backgroundColor: '#1a73e8', borderRadius: 12, padding: 15, alignItems: 'center' },
  viewOrdersBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});