import React, { useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '../store/ThemeContext';
import { AuthProvider, useAuth } from '../store/AuthContext';
import { CatalogProvider } from '../store/CatalogContext';
import { CartProvider } from '../store/CartContext';
import {
  registerForPushNotificationsAsync,
  subscribeUserNotifications,
  triggerLocalPushAlert,
} from '../services/notifications';

function RootNavigator() {
  const { mode, colors } = useTheme();
  const { user } = useAuth();
  const seenIds = useRef<Set<string>>(new Set());
  const firstBatch = useRef(true);

  useEffect(() => {
    if (!user) return;
    registerForPushNotificationsAsync(user.uid).catch(() => {});

    firstBatch.current = true;
    return subscribeUserNotifications(user.uid, (list) => {
      if (firstBatch.current) {
        list.forEach((n) => seenIds.current.add(n.id));
        firstBatch.current = false;
        return;
      }
      list.forEach((n) => {
        if (!seenIds.current.has(n.id)) {
          seenIds.current.add(n.id);
          if (!n.read) {
            triggerLocalPushAlert(n.title, n.body);
          }
        }
      });
    });
  }, [user?.uid]);

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" options={{ presentation: 'card' }} />
        <Stack.Screen name="checkout" options={{ presentation: 'modal' }} />
        <Stack.Screen name="orders" />
        <Stack.Screen name="notifications" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <CatalogProvider>
            <CartProvider>
              <RootNavigator />
            </CartProvider>
          </CatalogProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
