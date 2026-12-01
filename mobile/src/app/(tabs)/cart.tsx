import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '../../store/ThemeContext';
import { useCart } from '../../store/CartContext';
import { useAuth } from '../../store/AuthContext';
import { GlassCard } from '../../components/ui/GlassCard';
import { AppButton } from '../../components/ui/AppButton';
import { Badge } from '../../components/ui/Badge';
import { RADIUS } from '../../theme/tokens';

export default function CartScreen() {
  const { colors } = useTheme();
  const { user, isApprovedDealer } = useAuth();
  const {
    items,
    subtotal,
    referralDiscount,
    total,
    applyWalletCredit,
    setApplyWalletCredit,
    getEffectivePrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const hasCredits = (user?.walletCredits || 0) > 0;

  if (items.length === 0) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: colors.background }]}>
        <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="cart-outline" size={38} color={colors.primary} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Your Cart is Empty</Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
          Explore 55+ purifiers, dispensers, pumps, filters, and RO spares.
        </Text>
        <AppButton
          title="Browse Catalog"
          onPress={() => router.push('/(tabs)/catalog')}
          style={{ marginTop: 12, paddingHorizontal: 28 }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>Shopping Cart</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            {isApprovedDealer ? 'Dealer Wholesale Rates Applied' : 'Retail Pricing'}
          </Text>
        </View>
        <TouchableOpacity onPress={clearCart}>
          <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 13 }}>
            Clear All
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(entry) => entry.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: entry }) => {
          const unitPrice = getEffectivePrice(entry.product);
          return (
            <GlassCard style={styles.itemCard}>
              <Image
                source={{ uri: entry.product.imageUrl }}
                style={styles.thumb}
                contentFit="cover"
              />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.sku, { color: colors.primary }]}>
                    {entry.product.sku}
                  </Text>
                  <TouchableOpacity onPress={() => removeFromCart(entry.product.id)}>
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                <Text numberOfLines={2} style={[styles.itemName, { color: colors.text }]}>
                  {entry.product.name}
                </Text>
                <Text style={[styles.itemPrice, { color: colors.text }]}>
                  ₹{unitPrice.toLocaleString('en-IN')} × {entry.quantity} ={' '}
                  <Text style={{ color: colors.primary }}>
                    ₹{(unitPrice * entry.quantity).toLocaleString('en-IN')}
                  </Text>
                </Text>

                <View style={styles.qtyRow}>
                  <View
                    style={[
                      styles.stepper,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => updateQuantity(entry.product.id, entry.quantity - 1)}
                      style={styles.stepBtn}
                    >
                      <Ionicons name="remove" size={15} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.stepNum, { color: colors.text }]}>
                      {entry.quantity}
                    </Text>
                    <TouchableOpacity
                      onPress={() => updateQuantity(entry.product.id, entry.quantity + 1)}
                      style={styles.stepBtn}
                    >
                      <Ionicons name="add" size={15} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  {isApprovedDealer && (
                    <TouchableOpacity
                      onPress={() => updateQuantity(entry.product.id, entry.quantity + 5)}
                      style={[styles.bulkPill, { backgroundColor: colors.primarySoft }]}
                    >
                      <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700' }}>
                        +5 Bulk
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </GlassCard>
          );
        }}
        ListFooterComponent={
          <View style={{ gap: 14, marginTop: 4 }}>
            {hasCredits && (
              <GlassCard style={styles.creditCard}>
                <View style={{ flex: 1 }}>
                  <Badge label="Referral Wallet" tone="success" />
                  <Text style={[styles.creditTitle, { color: colors.text }]}>
                    Use ₹{user?.walletCredits} Referral Credit
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                    Saves up to 25% on this order
                  </Text>
                </View>
                <Switch
                  value={applyWalletCredit}
                  onValueChange={setApplyWalletCredit}
                  trackColor={{ true: colors.primary }}
                />
              </GlassCard>
            )}

            <GlassCard style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={{ color: colors.textSecondary }}>Subtotal</Text>
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  ₹{subtotal.toLocaleString('en-IN')}
                </Text>
              </View>
              {referralDiscount > 0 && (
                <View style={styles.rowBetween}>
                  <Text style={{ color: colors.success }}>Referral Discount</Text>
                  <Text style={{ color: colors.success, fontWeight: '700' }}>
                    -₹{referralDiscount.toLocaleString('en-IN')}
                  </Text>
                </View>
              )}
              <View style={styles.rowBetween}>
                <Text style={{ color: colors.textSecondary }}>Delivery</Text>
                <Text style={{ color: colors.success, fontWeight: '700' }}>FREE</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.rowBetween}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>Total Payable</Text>
                <Text style={[styles.totalVal, { color: colors.primary }]}>
                  ₹{total.toLocaleString('en-IN')}
                </Text>
              </View>
            </GlassCard>

            <AppButton
              title="Proceed to Checkout"
              onPress={() => router.push('/checkout')}
              icon={<Ionicons name="card-outline" size={18} color={colors.primaryText} />}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 52 },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    gap: 10,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  heading: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2 },
  list: { paddingHorizontal: 18, paddingBottom: 30, gap: 12 },
  itemCard: { flexDirection: 'row', gap: 12, padding: 12 },
  thumb: { width: 82, height: 82, borderRadius: RADIUS.md, backgroundColor: '#FFFFFF' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sku: { fontSize: 10, fontWeight: '700' },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemPrice: { fontSize: 13, fontWeight: '600' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    height: 32,
  },
  stepBtn: { width: 30, height: 32, alignItems: 'center', justifyContent: 'center' },
  stepNum: { minWidth: 24, textAlign: 'center', fontWeight: '700', fontSize: 13 },
  bulkPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  creditCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  creditTitle: { fontSize: 14, fontWeight: '700', marginTop: 6 },
  divider: { height: 1, marginVertical: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800' },
  totalVal: { fontSize: 20, fontWeight: '800' },
});
