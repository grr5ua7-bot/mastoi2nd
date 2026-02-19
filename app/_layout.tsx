import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { AuthProvider } from '../context/AuthContext';
import { OrderProvider } from '../context/OrderContext';

function RootLayoutNav() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('[Auth] User state changed:', user?.email || 'No user');
      setUser(user);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initializing) return;

    const inAuthGroup = segments[0] === '(auth)';

    console.log('[Navigation] User:', user?.email, 'In Auth Group:', inAuthGroup, 'Segments:', segments);

    if (!user && !inAuthGroup) {
      // User not logged in, redirect to login
      console.log('[Navigation] Redirecting to login');
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // User logged in but on auth screen, redirect to tabs
      console.log('[Navigation] Redirecting to tabs');
      router.replace('/(tabs)');
    }
  }, [user, initializing, segments]);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' }}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <OrderProvider>
        <RootLayoutNav />
      </OrderProvider>
    </AuthProvider>
  );
}