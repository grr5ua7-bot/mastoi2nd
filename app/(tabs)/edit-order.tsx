import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { Picker } from '@react-native-picker/picker';

export default function EditOrderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [teamName, setTeamName] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false); // ✅ NEW: Prevent infinite loop

  useEffect(() => {
    // ✅ FIXED: Only run once when component mounts
    if (!initialized) {
      console.log('[EditOrder] Initializing...');
      
      // Load existing data
      if (params.teamName) {
        setTeamName(params.teamName as string);
      }
      
      if (params.playersData) {
        try {
          const playersData = JSON.parse(params.playersData as string);
          setPlayers(playersData);
          console.log('[EditOrder] Loaded players:', playersData.length);
        } catch (e) {
          console.error('[EditOrder] Parse error:', e);
        }
      }
      
      setInitialized(true);
    }
  }, [initialized, params.teamName, params.playersData]); // ✅ FIXED: Proper dependencies

  const updatePlayer = (index: number, field: string, value: string) => {
    const updated = [...players];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-update size options when age changes
    if (field === 'age') {
      const ageNum = parseInt(value);
      if (!isNaN(ageNum)) {
        if (ageNum >= 5 && ageNum <= 14) {
          updated[index].size = `${ageNum} Years`;
        } else if (ageNum >= 15) {
          if (!['XS', 'Small', 'Medium', 'Large', 'XL', '2XL', '3XL', '4XL'].includes(updated[index].size)) {
            updated[index].size = 'Medium';
          }
        }
      }
    }

    setPlayers(updated);
  };

  // ✅ NEW: Add Player function
  const addPlayer = () => {
    const newPlayer = {
      playerName: '',
      jerseyNo: '',
      age: '',
      size: '',
      bazoType: 'full',
      shirtType: 'full',
    };
    setPlayers([...players, newPlayer]);
  };

  // ✅ NEW: Remove Player function
  const removePlayer = (index: number) => {
    if (players.length === 1) {
      Alert.alert('Error', 'At least one player is required');
      return;
    }
    const updated = players.filter((_, i) => i !== index);
    setPlayers(updated);
  };

  const getSizeOptions = (age: string) => {
    const ageNum = parseInt(age);
    if (isNaN(ageNum)) return [];

    if (ageNum >= 5 && ageNum <= 14) {
      const options = [];
      for (let i = 5; i <= 14; i++) {
        options.push(`${i} Years`);
      }
      return options;
    } else if (ageNum >= 15) {
      return ['XS', 'Small', 'Medium', 'Large', 'XL', '2XL', '3XL', '4XL'];
    }
    return [];
  };

  const saveChanges = async () => {
    if (!teamName.trim()) return Alert.alert('Error', 'Team name is required');
    if (players.length === 0) return Alert.alert('Error', 'At least one player is required');

    setSaving(true);
    try {
      await updateDoc(doc(db, 'orders', params.orderId as string), {
        teamName: teamName.trim(),
        players,
      });

      Alert.alert('Success', 'Order updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e: any) {
      console.error('[EditOrder] Save error:', e);
      Alert.alert('Error', e?.message || 'Failed to update order');
    } finally {
      setSaving(false);
    }
  };

  if (!initialized) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: '#94a3b8', fontSize: 16 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Text style={styles.cardHead}>🏆 Team Name</Text>
        <TextInput
          style={styles.input}
          value={teamName}
          onChangeText={setTeamName}
          placeholder="Enter team name"
          placeholderTextColor="#475569"
        />
      </View>

      <View style={styles.card}>
        {/* ✅ NEW: Header with Add Player button */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text style={styles.cardHead}>👥 Players ({players.length})</Text>
          <TouchableOpacity 
            style={{ backgroundColor: '#1a73e8', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 }}
            onPress={addPlayer}
          >
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>+ Add Player</Text>
          </TouchableOpacity>
        </View>

        {players.map((player, index) => {
          const sizeOptions = getSizeOptions(player.age);

          return (
            <View key={index} style={styles.playerCard}>
              {/* ✅ Player header with remove button */}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={styles.playerNum}>Player {index + 1}</Text>
                {players.length > 1 && (
                  <TouchableOpacity 
                    style={{ backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
                    onPress={() => removePlayer(index)}
                  >
                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>✕ Remove</Text>
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={player.playerName}
                onChangeText={(val) => updatePlayer(index, 'playerName', val)}
                placeholderTextColor="#475569"
              />

              <Text style={styles.label}>Jersey Number</Text>
              <TextInput
                style={styles.input}
                value={player.jerseyNo}
                onChangeText={(val) => updatePlayer(index, 'jerseyNo', val)}
                keyboardType="numeric"
                placeholderTextColor="#475569"
              />

              <Text style={styles.label}>Age</Text>
              <TextInput
                style={styles.input}
                value={player.age}
                onChangeText={(val) => updatePlayer(index, 'age', val)}
                keyboardType="numeric"
                placeholderTextColor="#475569"
              />

              {sizeOptions.length > 0 && (
                <>
                  <Text style={styles.label}>Size</Text>
                  <View style={styles.pickerBox}>
                    <Picker
                      selectedValue={player.size}
                      onValueChange={(val) => updatePlayer(index, 'size', val)}
                      style={styles.picker}
                    >
                      {sizeOptions.map((sz) => (
                        <Picker.Item key={sz} label={sz} value={sz} />
                      ))}
                    </Picker>
                  </View>
                </>
              )}

              <Text style={styles.label}>Bazo Type</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleBtn, player.bazoType === 'half' && styles.toggleBtnOn]}
                  onPress={() => updatePlayer(index, 'bazoType', 'half')}
                >
                  <Text style={[styles.toggleText, player.bazoType === 'half' && styles.toggleTextOn]}>
                    Half Bazo
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, player.bazoType === 'full' && styles.toggleBtnOn]}
                  onPress={() => updatePlayer(index, 'bazoType', 'full')}
                >
                  <Text style={[styles.toggleText, player.bazoType === 'full' && styles.toggleTextOn]}>
                    Full Bazo
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Shirt Type</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleBtn, player.shirtType === 'only' && styles.toggleBtnOn]}
                  onPress={() => updatePlayer(index, 'shirtType', 'only')}
                >
                  <Text style={[styles.toggleText, player.shirtType === 'only' && styles.toggleTextOn]}>
                    Only Shirt
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, player.shirtType === 'full' && styles.toggleBtnOn]}
                  onPress={() => updatePlayer(index, 'shirtType', 'full')}
                >
                  <Text style={[styles.toggleText, player.shirtType === 'full' && styles.toggleTextOn]}>
                    Full Shirt
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.btnDisabled]}
        onPress={saveChanges}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>{saving ? 'Saving...' : '💾 Save Changes'}</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  card: { backgroundColor: '#1e293b', margin: 12, marginTop: 8, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#334155' },
  cardHead: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  playerCard: { backgroundColor: '#0f172a', borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#334155' },
  playerNum: { fontSize: 14, fontWeight: 'bold', color: '#1a73e8', marginBottom: 12 },
  label: { fontSize: 13, color: '#64748b', fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#1e293b', borderRadius: 12, paddingHorizontal: 14, height: 50, color: '#fff', fontSize: 15, borderWidth: 1, borderColor: '#334155' },
  pickerBox: { backgroundColor: '#1e293b', borderRadius: 12, borderWidth: 1, borderColor: '#334155', overflow: 'hidden' },
  picker: { height: 50, color: '#fff' },
  toggleRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  toggleBtn: { flex: 1, padding: 13, borderRadius: 12, alignItems: 'center', backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155' },
  toggleBtnOn: { backgroundColor: '#1a73e8', borderColor: '#1a73e8' },
  toggleText: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  toggleTextOn: { color: '#fff' },
  saveBtn: { backgroundColor: '#34a853', margin: 12, padding: 18, borderRadius: 16, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  btnDisabled: { backgroundColor: '#475569' },
});