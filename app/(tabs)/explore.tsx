import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { useOrder } from '../../context/OrderContext';

interface Player {
  id: string;
  playerName: string;
  jerseyNo: string;
  size: string;
  age: string;
  bazoType: string;
  shirtType: string;
}

export default function ExploreScreen() {
  const router = useRouter();
  const { setPendingOrder } = useOrder();

  const [teamName, setTeamName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [jerseyNo, setJerseyNo] = useState('');
  const [age, setAge] = useState('');
  const [size, setSize] = useState('');
  const [bazoType, setBazoType] = useState('full');
  const [shirtType, setShirtType] = useState('full');
  const [players, setPlayers] = useState<Player[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const cardFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardFade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(cardSlide, { toValue: 0, useNativeDriver: true, tension: 50 }),
    ]).start();
  }, []);

  // Size options based on age
  useEffect(() => {
    const ageNum = parseInt(age);
    if (!age || isNaN(ageNum)) {
      setSizeOptions([]);
      setSize('');
      return;
    }

    if (ageNum >= 5 && ageNum <= 14) {
      // Kids: 5-14 Years
      const kidSizes = [];
      for (let i = 5; i <= 14; i++) {
        kidSizes.push(`${i} Years`);
      }
      setSizeOptions(kidSizes);
      setSize(`${ageNum} Years`);
    } else if (ageNum >= 15) {
      // Adults: XS to 4XL
      setSizeOptions(['XS', 'Small', 'Medium', 'Large', 'XL', '2XL', '3XL', '4XL']);
      setSize('Medium');
    } else {
      setSizeOptions([]);
      setSize('');
    }
  }, [age]);

  const addPlayer = () => {
    if (!playerName.trim()) return Alert.alert('Error', 'Player name is required');
    if (!jerseyNo.trim()) return Alert.alert('Error', 'Jersey number is required');
    if (!age.trim()) return Alert.alert('Error', 'Age is required');
    if (!size) return Alert.alert('Error', 'Please enter age first to select size');

    setPlayers((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        playerName: playerName.trim(),
        jerseyNo: jerseyNo.trim(),
        size,
        age: age.trim(),
        bazoType,
        shirtType,
      },
    ]);

    // Reset
    setPlayerName('');
    setJerseyNo('');
    setAge('');
    setSize('');
    setBazoType('full');
    setShirtType('full');
  };

  const removePlayer = (id: string) => setPlayers((prev) => prev.filter((p) => p.id !== id));

  const goCheckout = () => {
    if (!teamName.trim()) return Alert.alert('Error', 'Please enter team name');
    if (players.length === 0) return Alert.alert('Error', 'Add at least one player');
    setPendingOrder(teamName.trim(), players);
    router.push('/checkout');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.bg1} />

      <Animated.View style={[styles.card, { opacity: cardFade, transform: [{ translateY: cardSlide }] }]}>
        <Text style={styles.cardHead}>🏆 Team Name</Text>
        <TextInput style={styles.input} placeholder="Enter team name" value={teamName} onChangeText={setTeamName} placeholderTextColor="#475569" />
      </Animated.View>

      <View style={styles.card}>
        <Text style={styles.cardHead}>👤 Player Details</Text>

        <Text style={styles.label}>Player Name *</Text>
        <TextInput style={styles.input} placeholder="Full name" value={playerName} onChangeText={setPlayerName} placeholderTextColor="#475569" />

        <Text style={styles.label}>Jersey Number *</Text>
        <TextInput style={styles.input} placeholder="e.g. 10" value={jerseyNo} onChangeText={setJerseyNo} keyboardType="numeric" placeholderTextColor="#475569" />

        <Text style={styles.label}>Age (Years) *</Text>
        <TextInput style={styles.input} placeholder="e.g. 5 or 22" value={age} onChangeText={setAge} keyboardType="numeric" placeholderTextColor="#475569" />

        {sizeOptions.length > 0 && (
          <>
            <Text style={styles.label}>Size *</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={size} onValueChange={setSize} style={styles.picker}>
                {sizeOptions.map((sz) => <Picker.Item key={sz} label={sz} value={sz} />)}
              </Picker>
            </View>
          </>
        )}

        <Text style={styles.label}>Bazo Type *</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity style={[styles.toggleBtn, bazoType === 'half' && styles.toggleBtnOn]} onPress={() => setBazoType('half')}>
            <Text style={[styles.toggleText, bazoType === 'half' && styles.toggleTextOn]}>Half Bazo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toggleBtn, bazoType === 'full' && styles.toggleBtnOn]} onPress={() => setBazoType('full')}>
            <Text style={[styles.toggleText, bazoType === 'full' && styles.toggleTextOn]}>Full Bazo</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Shirt Type *</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity style={[styles.toggleBtn, shirtType === 'only' && styles.toggleBtnOn]} onPress={() => setShirtType('only')}>
            <Text style={[styles.toggleText, shirtType === 'only' && styles.toggleTextOn]}>Only Shirt</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toggleBtn, shirtType === 'full' && styles.toggleBtnOn]} onPress={() => setShirtType('full')}>
            <Text style={[styles.toggleText, shirtType === 'full' && styles.toggleTextOn]}>Full Shirt</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={addPlayer}>
          <Text style={styles.addBtnText}>+ Add Player</Text>
        </TouchableOpacity>
      </View>

      {players.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardHead}>📋 Players ({players.length})</Text>
          {players.map((p, i) => (
            <View key={p.id} style={styles.playerRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>{i + 1}</Text>
              </View>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{p.playerName}</Text>
                <Text style={styles.playerSub}>#{p.jerseyNo} • {p.size}</Text>
                <Text style={styles.playerSub}>
                  {p.bazoType === 'full' ? 'Full Bazo' : 'Half Bazo'} • {p.shirtType === 'full' ? 'Full Shirt' : 'Only Shirt'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => removePlayer(p.id)} style={styles.removeBtn}>
                <Text style={styles.removeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {players.length > 0 && (
        <TouchableOpacity style={styles.checkoutBtn} onPress={goCheckout}>
          <Text style={styles.checkoutBtnText}>Checkout ({players.length} {players.length === 1 ? 'Player' : 'Players'}) →</Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  bg1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(26,115,232,0.07)', top: -50, right: -50 },
  card: { backgroundColor: '#1e293b', margin: 12, marginTop: 8, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  label: { fontSize: 13, color: '#64748b', fontWeight: '600', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: '#0f172a', borderRadius: 12, paddingHorizontal: 14, height: 50, color: '#fff', fontSize: 15, borderWidth: 1, borderColor: '#334155' },
  pickerBox: { backgroundColor: '#0f172a', borderRadius: 12, borderWidth: 1, borderColor: '#334155', overflow: 'hidden' },
  picker: { height: 50, color: '#fff' },
  toggleRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  toggleBtn: { flex: 1, padding: 13, borderRadius: 12, alignItems: 'center', backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155' },
  toggleBtnOn: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  toggleText: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  toggleTextOn: { color: '#fff' },
  addBtn: { backgroundColor: '#34a853', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 22 },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  playerRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f172a', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  numBadge: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#1a73e8', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  numBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  playerInfo: { flex: 1 },
  playerName: { fontSize: 15, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  playerSub: { fontSize: 11, color: '#64748b', marginBottom: 1 },
  removeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center' },
  removeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  checkoutBtn: { backgroundColor: '#1a73e8', margin: 12, padding: 18, borderRadius: 16, alignItems: 'center' },
  checkoutBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
});