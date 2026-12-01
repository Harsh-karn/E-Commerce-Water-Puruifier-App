import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { GlassCard } from '../../components/ui/GlassCard';
import { Badge } from '../../components/ui/Badge';
import { RADIUS } from '../../theme/tokens';

export default function LoginScreen() {
  const { colors, mode, toggleTheme } = useTheme();
  const { signIn, demoSignIn, isLiveFirebase } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (err: any) {
      Alert.alert('Sign In Failed', err?.message || 'Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (role: 'customer' | 'dealer') => {
    await demoSignIn(role);
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topRow}>
          <Badge
            label={isLiveFirebase ? 'Firebase Live Sync' : 'Preview / Demo Ready'}
            tone={isLiveFirebase ? 'success' : 'warning'}
          />
          <TouchableOpacity
            onPress={toggleTheme}
            style={[styles.themeBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons
              name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={
            mode === 'dark'
              ? ['rgba(6,182,212,0.18)', 'rgba(15,19,28,0.0)']
              : ['rgba(2,132,199,0.14)', 'rgba(244,247,251,0.0)']
          }
          style={styles.heroBanner}
        >
          <View style={[styles.logoBox, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
            <Ionicons name="water" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>Califnco Aqua</Text>
          <Text style={[styles.brandSub, { color: colors.textSecondary }]}>
            Smart water purifiers, commercial systems, wholesale dealer supply & 24h RO service.
          </Text>
        </LinearGradient>

        <GlassCard style={styles.formCard}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Welcome back</Text>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            Sign in as a Customer or Approved Dealer
          </Text>

          <AppInput
            label="Email Address"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <AppInput
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <AppButton
            title="Sign In"
            onPress={handleLogin}
            loading={submitting}
            style={{ marginTop: 4 }}
          />

          <View style={styles.registerRow}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              New to Califnco?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </GlassCard>

        {!isLiveFirebase && (
          <GlassCard style={{ marginTop: 16 }}>
            <Text style={[styles.demoHeading, { color: colors.text }]}>
              Instant Preview Mode
            </Text>
            <Text style={[styles.demoSub, { color: colors.textSecondary }]}>
              Add Firebase keys in mobile/.env for live Firestore sync, or explore right now:
            </Text>
            <View style={styles.demoRow}>
              <AppButton
                title="Try Customer"
                variant="secondary"
                onPress={() => handleDemo('customer')}
                style={{ flex: 1 }}
              />
              <AppButton
                title="Try Dealer"
                variant="outline"
                onPress={() => handleDemo('dealer')}
                style={{ flex: 1 }}
              />
            </View>
          </GlassCard>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 54,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBanner: {
    borderRadius: RADIUS.xl,
    padding: 20,
    marginBottom: 18,
  },
  logoBox: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandSub: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  formCard: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 18,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  demoHeading: {
    fontSize: 14,
    fontWeight: '700',
  },
  demoSub: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 12,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
