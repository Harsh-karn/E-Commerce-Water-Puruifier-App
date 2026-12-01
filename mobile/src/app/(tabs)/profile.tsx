import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Share,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { GlassCard } from '../../components/ui/GlassCard';
import { Badge } from '../../components/ui/Badge';
import { AppButton } from '../../components/ui/AppButton';
import { RADIUS } from '../../theme/tokens';

export default function ProfileScreen() {
  const { colors, mode, toggleTheme } = useTheme();
  const { user, isApprovedDealer, isLiveFirebase, signOut } = useAuth();

  const shareReferral = async () => {
    if (!user) return;
    await Share.share({
      message: `Join Califnco Aqua for smart RO water purifiers & get ₹500 off with my referral code: ${user.referralCode}`,
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.heading, { color: colors.text }]}>Account & Profile</Text>

      <GlassCard style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {(user?.name || 'C').slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{user?.email}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <Badge
              label={isApprovedDealer ? 'Approved Dealer' : user?.role || 'customer'}
              tone={isApprovedDealer ? 'success' : 'primary'}
            />
            <Badge
              label={isLiveFirebase ? 'Firebase Sync' : 'Demo Mode'}
              tone={isLiveFirebase ? 'success' : 'warning'}
            />
          </View>
        </View>
      </GlassCard>

      {/* Referral Wallet Card (+5 Bonus Polish) */}
      <GlassCard highlight style={{ gap: 10 }}>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="gift-outline" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Referral & Wallet Credits
            </Text>
          </View>
          <Text style={{ color: colors.success, fontWeight: '800', fontSize: 18 }}>
            ₹{user?.walletCredits || 0}
          </Text>
        </View>
        <Text style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 19 }}>
          Share your code below. Both you and your friend earn ₹500 credit on signup!
        </Text>
        <View style={styles.refRow}>
          <View
            style={[
              styles.refCodeBox,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.borderStrong },
            ]}
          >
            <Text style={[styles.refCode, { color: colors.primary }]}>
              {user?.referralCode || 'AQUA500'}
            </Text>
          </View>
          <AppButton title="Invite" onPress={shareReferral} style={{ paddingHorizontal: 22 }} />
        </View>
      </GlassCard>

      {/* Menu Links */}
      <GlassCard padded={false}>
        <TouchableOpacity
          onPress={() => router.push('/orders')}
          style={[styles.menuItem, { borderBottomColor: colors.border }]}
        >
          <Ionicons name="receipt-outline" size={20} color={colors.primary} />
          <Text style={[styles.menuLabel, { color: colors.text }]}>Order History</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/(tabs)/services')}
          style={[styles.menuItem, { borderBottomColor: colors.border }]}
        >
          <Ionicons name="construct-outline" size={20} color={colors.primary} />
          <Text style={[styles.menuLabel, { color: colors.text }]}>Service Bookings</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.menuItem}>
          <Ionicons
            name={mode === 'dark' ? 'moon-outline' : 'sunny-outline'}
            size={20}
            color={colors.primary}
          />
          <Text style={[styles.menuLabel, { color: colors.text }]}>Dark Mode</Text>
          <Switch
            value={mode === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ true: colors.primary }}
          />
        </View>
      </GlassCard>

      <AppButton
        title="Sign Out"
        variant="danger"
        onPress={async () => {
          await signOut();
          router.replace('/(auth)/login');
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingTop: 52, paddingBottom: 40, gap: 16 },
  heading: { fontSize: 22, fontWeight: '800' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  refRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  refCodeBox: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refCode: { fontSize: 17, fontWeight: '800', letterSpacing: 1.5 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
});
