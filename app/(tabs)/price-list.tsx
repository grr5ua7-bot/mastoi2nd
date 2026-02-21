import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';

export default function PriceListScreen() {
  const router = useRouter();

  const prices = [
    { item: 'ONLY SHIRT', price: '900' },
    { item: 'FULL SHIRT', price: '1500' },
    { item: 'FULL SHIRT AND CAP', price: '1800' },
    { item: 'UPPER FULL BAZO', price: '2500' },
    { item: 'SANDO HALF BAZO', price: '2000' },
    { item: 'NIKKER', price: '600' },
  ];

  const handleCall = () => {
    Linking.openURL('tel:03313932109');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>⚽</Text>
        <Text style={styles.title}>MASTOI SPORTS</Text>
        <Text style={styles.subtitle}>SHAHDAD KOT</Text>
      </View>

      {/* Rate Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>RATE LIST</Text>
      </View>

      {/* Price Items */}
      <View style={styles.priceContainer}>
        {prices.map((item, index) => (
          <View key={index} style={styles.priceItem}>
            <Text style={styles.itemName}>{item.item}</Text>
            <Text style={styles.itemPrice}>{item.price}</Text>
          </View>
        ))}
      </View>

      {/* Contact Section */}
      <View style={styles.contactSection}>
        <Text style={styles.contactName}>NADIR MASTOI</Text>
        <TouchableOpacity style={styles.phoneButton} onPress={handleCall}>
          <Text style={styles.phoneText}>0331-3932109</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e3a8a',
  },

  // Header Section
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  logo: {
    fontSize: 80,
    marginBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fbbf24',
    marginTop: 5,
    letterSpacing: 1,
  },

  // Rate Banner
  banner: {
    backgroundColor: '#dc2626',
    paddingVertical: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bannerText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 4,
  },

  // Price Items
  priceContainer: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  priceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    letterSpacing: 0.5,
  },
  itemPrice: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fbbf24',
  },

  // Contact Section
  contactSection: {
    alignItems: 'center',
    marginTop: 30,
    marginHorizontal: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 25,
    borderRadius: 16,
  },
  contactName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 15,
    letterSpacing: 2,
  },
  phoneButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#60a5fa',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  phoneText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
});