import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import { useCart } from '../store/CartContext';
import { createOrder } from '../services/orders';
import { dispatchCustomerNotifications } from '../services/notifications';
import { GeoSuggestion } from '../services/geoapify';
import { GlassCard } from '../components/ui/GlassCard';
import { AppInput } from '../components/ui/AppInput';
import { AppButton } from '../components/ui/AppButton';
import { Badge } from '../components/ui/Badge';
import { OsmMapPickerModal } from '../components/OsmMapPickerModal';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import { RADIUS } from '../theme/tokens';

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const { user, saveAddress, consumeReferralCredit } = useAuth();
  const { items, subtotal, referralDiscount, total, toOrderItems, clearCart } = useCart();

  const defaultAddr = user?.addresses?.[0];
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [formattedAddress, setFormattedAddress] = useState(
    defaultAddr?.formattedAddress || ''
  );
  const [landmark, setLandmark] = useState(defaultAddr?.landmark || '');
  const [coords, setCoords] = useState({
    lat: defaultAddr?.lat || 19.076,
    lng: defaultAddr?.lng || 72.8777,
    city: defaultAddr?.city || 'Mumbai',
    state: defaultAddr?.state || 'Maharashtra',
    pincode: defaultAddr?.pincode || '400001',
  });
  const [notes, setNotes] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [rzpOpen, setRzpOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const handleSelectGeo = (geo: GeoSuggestion) => {
    setFormattedAddress(geo.formatted);
    setCoords({
      lat: geo.lat,
      lng: geo.lng,
      city: geo.city,
      state: geo.state,
      pincode: geo.pincode,
    });
  };

  const validateAndPay = () => {
    if (!recipientName.trim() || !phone.trim() || !formattedAddress.trim()) {
      Alert.alert(
        'Delivery Details Required',
        'Please fill recipient name, phone, and select a delivery address.'
      );
      return;
    }
    if (items.length === 0) {
      Alert.alert('Cart Empty', 'Add products before checking out.');
      return;
    }
    setRzpOpen(true);
  };

  const finalizeOrder = async (paymentId: string) => {
    if (!user) return;
    setRzpOpen(false);
    setPlacing(true);
    try {
      const now = new Date().toISOString();
      const orderNumber = `CAL-${Math.floor(100000 + Math.random() * 900000)}`;

      await saveAddress({
        id: `addr-${Date.now()}`,
        label: 'Recent',
        formattedAddress: formattedAddress.trim(),
        city: coords.city,
        state: coords.state,
        pincode: coords.pincode,
        lat: coords.lat,
        lng: coords.lng,
        landmark: landmark.trim(),
      });

      const created = await createOrder({
        orderNumber,
        userId: user.uid,
        userName: user.name,
        userEmail: user.email,
        userPhone: phone.trim(),
        userRole: user.role,
        items: toOrderItems(),
        subtotal,
        referralDiscount,
        total,
        shippingAddress: {
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          formattedAddress: formattedAddress.trim(),
          city: coords.city,
          state: coords.state,
          pincode: coords.pincode,
          lat: coords.lat,
          lng: coords.lng,
          landmark: landmark.trim(),
        },
        paymentMethod: 'razorpay_test',
        paymentId,
        paymentStatus: 'test_paid',
        orderStatus: 'placed',
        notes: notes.trim(),
        createdAt: now,
        updatedAt: now,
      });

      if (referralDiscount > 0) {
        await consumeReferralCredit(referralDiscount);
      }
      clearCart();

      await dispatchCustomerNotifications({
        userId: user.uid,
        email: user.email,
        name: recipientName.trim(),
        phone: phone.trim(),
        title: `Order ${created.orderNumber} Confirmed`,
        body: `Your Califnco order of ₹${total.toLocaleString('en-IN')} is placed (Payment: ${paymentId}).`,
        type: 'order',
        relatedId: created.id,
      });

      Alert.alert(
        'Order Confirmed!',
        `Order ${created.orderNumber} placed with payment ID ${paymentId}.`,
        [{ text: 'Track Order', onPress: () => router.replace('/orders') }]
      );
    } catch (err: any) {
      Alert.alert('Order Error', err?.message || 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.heading, { color: colors.text }]}>Checkout</Text>
          <Badge label="Razorpay Test" tone="primary" />
        </View>

        <GlassCard style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Delivery Address
            </Text>
            <TouchableOpacity
              onPress={() => setMapOpen(true)}
              style={[styles.mapPill, { backgroundColor: colors.primarySoft }]}
            >
              <Ionicons name="map-outline" size={14} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
                Pick on Map
              </Text>
            </TouchableOpacity>
          </View>

          <AppInput
            label="Recipient Name"
            value={recipientName}
            onChangeText={setRecipientName}
          />
          <AppInput
            label="Contact Number"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <AppInput
            label="Street / Area / Pincode"
            placeholder="Tap 'Pick on Map' or type address..."
            multiline
            value={formattedAddress}
            onChangeText={setFormattedAddress}
          />
          <AppInput
            label="Flat / Landmark (Optional)"
            placeholder="Near Metro Station..."
            value={landmark}
            onChangeText={setLandmark}
          />
          <AppInput
            label="Delivery Instructions (Optional)"
            placeholder="Call before arrival..."
            value={notes}
            onChangeText={setNotes}
          />
        </GlassCard>

        <GlassCard style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Order Summary ({items.length} products)
          </Text>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.textSecondary }}>Subtotal</Text>
            <Text style={{ color: colors.text, fontWeight: '700' }}>
              ₹{subtotal.toLocaleString('en-IN')}
            </Text>
          </View>
          {referralDiscount > 0 && (
            <View style={styles.rowBetween}>
              <Text style={{ color: colors.success }}>Referral Credit Applied</Text>
              <Text style={{ color: colors.success, fontWeight: '700' }}>
                -₹{referralDiscount.toLocaleString('en-IN')}
              </Text>
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>
              Grand Total
            </Text>
            <Text style={{ color: colors.primary, fontSize: 20, fontWeight: '800' }}>
              ₹{total.toLocaleString('en-IN')}
            </Text>
          </View>
        </GlassCard>

        <AppButton
          title={`Pay ₹${total.toLocaleString('en-IN')} via Razorpay Test`}
          onPress={validateAndPay}
          loading={placing}
          icon={<Ionicons name="lock-closed-outline" size={18} color={colors.primaryText} />}
        />
      </ScrollView>

      <OsmMapPickerModal
        visible={mapOpen}
        initialLat={coords.lat}
        initialLng={coords.lng}
        onSelect={handleSelectGeo}
        onClose={() => setMapOpen(false)}
      />

      <RazorpayCheckoutModal
        visible={rzpOpen}
        amountInr={total}
        customerName={recipientName}
        customerEmail={user?.email || 'customer@califnco.com'}
        customerPhone={phone}
        description={`Califnco Aqua Order (${items.length} items)`}
        onSuccess={finalizeOrder}
        onClose={() => setRzpOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingTop: 50, paddingBottom: 40, gap: 16 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: '800', flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  mapPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1, marginVertical: 4 },
});
