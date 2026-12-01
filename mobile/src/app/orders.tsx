import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import { subscribeUserOrders } from '../services/orders';
import { Order, OrderStatus } from '../types/models';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';

const STATUS_TONE: Record<OrderStatus, 'primary' | 'warning' | 'success' | 'danger' | 'neutral'> = {
  placed: 'warning',
  confirmed: 'primary',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'danger',
};

export default function OrdersScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserOrders(user.uid, setOrders);
  }, [user?.uid]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.heading, { color: colors.text }]}>Order History</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            Live Firestore sync with Admin Panel
          </Text>
        </View>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={42} color={colors.textMuted} />
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              No orders placed yet.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlassCard style={{ gap: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={[styles.orderNum, { color: colors.text }]}>
                {item.orderNumber}
              </Text>
              <Badge
                label={item.orderStatus}
                tone={STATUS_TONE[item.orderStatus] || 'neutral'}
              />
            </View>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
              {new Date(item.createdAt).toLocaleString()} • Payment: {item.paymentId || 'Test'}
            </Text>

            <View style={[styles.itemsBox, { backgroundColor: colors.surfaceAlt }]}>
              {item.items.map((line) => (
                <View key={line.productId} style={styles.rowBetween}>
                  <Text numberOfLines={1} style={{ color: colors.text, fontSize: 13, flex: 1 }}>
                    {line.quantity} × {line.name}
                  </Text>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>
                    ₹{line.lineTotal.toLocaleString('en-IN')}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.rowBetween}>
              <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: 12, flex: 1 }}>
                {item.shippingAddress.formattedAddress}
              </Text>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '800' }}>
                ₹{item.total.toLocaleString('en-IN')}
              </Text>
            </View>
          </GlassCard>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 21, fontWeight: '800' },
  list: { paddingHorizontal: 18, paddingBottom: 30, gap: 12 },
  empty: { paddingVertical: 80, alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  orderNum: { fontSize: 15, fontWeight: '800' },
  itemsBox: { borderRadius: 10, padding: 10, gap: 6 },
});
