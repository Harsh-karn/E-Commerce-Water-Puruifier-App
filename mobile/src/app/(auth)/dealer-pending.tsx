import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { GlassCard } from '../../components/ui/GlassCard';
import { AppButton } from '../../components/ui/AppButton';
import { Badge } from '../../components/ui/Badge';

export default function DealerPendingScreen() {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (user?.role === 'dealer' && user?.dealerStatus === 'approved') {
      router.replace('/(tabs)');
    }
  }, [user?.role, user?.dealerStatus]);

  const rejected = user?.dealerStatus === 'rejected';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GlassCard style={styles.card}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: rejected ? colors.dangerSoft : colors.warningSoft },
          ]}
        >
          <Ionicons
            name={rejected ? 'close-circle-outline' : 'time-outline'}
            size={38}
            color={rejected ? colors.danger : colors.warning}
          />
        </View>

        <Badge
          label={rejected ? 'Application Rejected' : 'Pending Admin Approval'}
          tone={rejected ? 'danger' : 'warning'}
        />

        <Text style={[styles.title, { color: colors.text }]}>
          {rejected ? 'Dealer Access Not Approved' : 'Wholesale Account Under Review'}
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          {rejected
            ? 'Your dealer registration was declined by the Califnco Admin Desk. Please contact support or register a retail customer account.'
            : `Hi ${user?.name || 'Partner'}, your dealer account for "${user?.businessName || 'your store'}" is awaiting approval on the Admin Panel. This screen unlocks automatically as soon as an admin approves you!`}
        </Text>

        <AppButton
          title="Sign Out"
          variant="outline"
          onPress={async () => {
            await signOut();
            router.replace('/(auth)/login');
          }}
          style={{ width: '100%', marginTop: 18 }}
        />
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
