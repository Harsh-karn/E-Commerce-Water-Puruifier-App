import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { SERVICE_TYPES } from '../../constants/catalog';
import { createServiceBooking, subscribeUserBookings } from '../../services/orders';
import { dispatchCustomerNotifications } from '../../services/notifications';
import { GeoSuggestion } from '../../services/geoapify';
import { ServiceBooking, ServiceType } from '../../types/models';
import { GlassCard } from '../../components/ui/GlassCard';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { Badge } from '../../components/ui/Badge';
import { OsmMapPickerModal } from '../../components/OsmMapPickerModal';
import { RADIUS } from '../../theme/tokens';

const TIME_SLOTS = ['10:00 AM - 12:00 PM', '12:00 PM - 03:00 PM', '03:00 PM - 06:00 PM'];

export default function ServicesScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [serviceType, setServiceType] = useState<ServiceType>('ro_service');
  const [purifierModel, setPurifierModel] = useState('Califnco AquaEdge Pro 12L');
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [issueDescription, setIssueDescription] = useState('');
  const [addressText, setAddressText] = useState(
    user?.addresses?.[0]?.formattedAddress || ''
  );
  const [coords, setCoords] = useState({ lat: 19.076, lng: 72.8777 });
  const [mapOpen, setMapOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserBookings(user.uid, setBookings);
  }, [user?.uid]);

  const handleBook = async () => {
    if (!user) return;
    if (!purifierModel.trim() || !addressText.trim()) {
      Alert.alert('Missing Details', 'Enter purifier model and service address.');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const created = await createServiceBooking({
        bookingNumber: `SRV-${Math.floor(10000 + Math.random() * 90000)}`,
        userId: user.uid,
        customerName: user.name,
        phone: user.phone || '+91 9876543210',
        email: user.email,
        purifierModel: purifierModel.trim(),
        serviceType,
        issueDescription: issueDescription.trim() || 'Routine maintenance & TDS check',
        preferredDate: preferredDate.trim(),
        preferredSlot,
        address: {
          recipientName: user.name,
          phone: user.phone || '+91 9876543210',
          formattedAddress: addressText.trim(),
          lat: coords.lat,
          lng: coords.lng,
        },
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });

      setIssueDescription('');
      await dispatchCustomerNotifications({
        userId: user.uid,
        email: user.email,
        name: user.name,
        phone: user.phone || '+91 9876543210',
        title: `Service Booking ${created.bookingNumber}`,
        body: `Technician visit scheduled for ${preferredDate} (${preferredSlot}).`,
        type: 'service',
        relatedId: created.id,
      });

      Alert.alert(
        'Service Booked',
        `Booking ${created.bookingNumber} created and synced with the Admin Service Desk.`
      );
    } catch (err: any) {
      Alert.alert('Booking Failed', err?.message || 'Unable to book service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.heading, { color: colors.text }]}>RO Service Desk</Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        Book installation, membrane change, or emergency technician visit.
      </Text>

      <GlassCard style={{ gap: 12 }}>
        <Text style={[styles.label, { color: colors.text }]}>Select Service Type</Text>
        <View style={styles.grid}>
          {SERVICE_TYPES.map((item) => {
            const active = serviceType === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setServiceType(item.id)}
                style={[
                  styles.typeCard,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surfaceAlt,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={18}
                  color={active ? colors.primary : colors.textSecondary}
                />
                <Text style={[styles.typeTitle, { color: colors.text }]}>
                  {item.label}
                </Text>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
                  ₹{item.estimatedFee} • {item.eta}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <AppInput
          label="Purifier / Dispenser Model"
          value={purifierModel}
          onChangeText={setPurifierModel}
        />

        <AppInput
          label="Preferred Date (YYYY-MM-DD)"
          value={preferredDate}
          onChangeText={setPreferredDate}
        />

        <Text style={[styles.slotTitle, { color: colors.textSecondary }]}>
          Preferred Time Slot
        </Text>
        <View style={styles.slotRow}>
          {TIME_SLOTS.map((slot) => {
            const active = preferredSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                onPress={() => setPreferredSlot(slot)}
                style={[
                  styles.slotChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceAlt,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? colors.primaryText : colors.text,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.addrHeader}>
          <Text style={[styles.slotTitle, { color: colors.textSecondary }]}>
            Service Address
          </Text>
          <TouchableOpacity onPress={() => setMapOpen(true)}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
              Pick on Map
            </Text>
          </TouchableOpacity>
        </View>
        <AppInput
          label=""
          placeholder="Enter address or pick via OSM map..."
          multiline
          value={addressText}
          onChangeText={setAddressText}
        />

        <AppInput
          label="Issue / Notes"
          placeholder="Low flow rate, high TDS reading, installation..."
          multiline
          value={issueDescription}
          onChangeText={setIssueDescription}
        />

        <AppButton
          title="Book Technician Visit"
          onPress={handleBook}
          loading={submitting}
        />
      </GlassCard>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Your Service Requests ({bookings.length})
      </Text>
      {bookings.map((b) => (
        <GlassCard key={b.id} style={{ gap: 6 }}>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>
              {b.bookingNumber}
            </Text>
            <Badge
              label={b.status}
              tone={b.status === 'completed' ? 'success' : 'warning'}
            />
          </View>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>
            {b.purifierModel}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
            {b.preferredDate} • {b.preferredSlot}
          </Text>
          {b.technicianName ? (
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
              Technician: {b.technicianName}
            </Text>
          ) : null}
        </GlassCard>
      ))}

      <OsmMapPickerModal
        visible={mapOpen}
        onSelect={(geo: GeoSuggestion) => {
          setAddressText(geo.formatted);
          setCoords({ lat: geo.lat, lng: geo.lng });
        }}
        onClose={() => setMapOpen(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingTop: 52, paddingBottom: 40, gap: 12 },
  heading: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 13, marginBottom: 4 },
  label: { fontSize: 14, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeCard: {
    width: '48%',
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 5,
  },
  typeTitle: { fontSize: 12, fontWeight: '700' },
  slotTitle: { fontSize: 12, fontWeight: '600' },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  slotChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  addrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: -14,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginTop: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
