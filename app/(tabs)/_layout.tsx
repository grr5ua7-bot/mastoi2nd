import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/firebase';

function CustomDrawerContent(props: any) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        {/* Header */}
        <View style={styles.drawerHeader}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>⚽</Text>
          </View>
          <Text style={styles.drawerTitle}>MASTOI SPORTS</Text>
          <Text style={styles.drawerSubtitle}>Shahdad Kot</Text>
        </View>

        {/* Navigation Items */}
        <DrawerItemList {...props} />

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </DrawerContentScrollView>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: {
          backgroundColor: '#000000',
          width: 280,
        },
        drawerActiveTintColor: '#1a73e8',
        drawerInactiveTintColor: '#94a3b8',
        drawerActiveBackgroundColor: 'rgba(26, 115, 232, 0.15)',
        drawerLabelStyle: {
          marginLeft: -16,
          fontSize: 16,
          fontWeight: '700',
        },
        drawerItemStyle: {
          borderRadius: 10,
          marginHorizontal: 10,
          paddingVertical: 4,
        },
        headerStyle: {
          backgroundColor: '#000000',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          drawerLabel: 'Home',
          title: '🏠 Home',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '🏠' : '🏚️'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="explore"
        options={{
          drawerLabel: 'Create Order',
          title: '➕ Create Order',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '➕' : '✚'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="orders"
        options={{
          drawerLabel: 'My Orders',
          title: '📦 My Orders',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '📦' : '📋'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="chat"
        options={{
          drawerLabel: 'Chat',
          title: '💬 Chat',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '💬' : '💭'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="analytics"
        options={{
          drawerLabel: 'Analytics',
          title: '📊 Analytics',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '📊' : '📈'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="settings"
        options={{
          drawerLabel: 'Settings',
          title: '⚙️ Settings',
          drawerIcon: ({ focused }) => (
            <Text style={{ fontSize: 26 }}>{focused ? '⚙️' : '🔧'}</Text>
          ),
        }}
      />
      <Drawer.Screen
        name="checkout"
        options={{
          drawerLabel: () => null,
          title: '🛒 Checkout',
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="edit-order"
        options={{
          drawerLabel: () => null,
          title: '✏️ Edit Order',
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerHeader: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#0a0a0a',
    borderBottomWidth: 2,
    borderBottomColor: '#1a1a1a',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#1a73e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 48,
  },
  drawerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 6,
    letterSpacing: 1,
  },
  drawerSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginHorizontal: 10,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  logoutIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ef4444',
    letterSpacing: 0.5,
  },
});