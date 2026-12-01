import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { useCatalog } from '../../store/CatalogContext';
import { useCart } from '../../store/CartContext';
import { PRODUCT_CATEGORIES } from '../../constants/catalog';
import { GlassCard } from '../../components/ui/GlassCard';
import { Badge } from '../../components/ui/Badge';
import { RADIUS } from '../../theme/tokens';

export default function HomeScreen() {
  const { colors, mode, toggleTheme } = useTheme();
  const { user, isApprovedDealer } = useAuth();
  const { products, source } = useCatalog();
  const { getEffectivePrice, addToCart } = useCart();

  const featured = products.filter((p) => p.isFeatured).slice(0, 6);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            {isApprovedDealer ? 'Wholesale Dealer Portal' : 'Pure Water, Smarter Living'}
          </Text>
          <Text style={[styles.name, { color: colors.text }]}>
            Hi, {user?.name?.split(' ')[0] || 'Guest'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Badge
            label={isApprovedDealer ? 'Dealer Rate' : source === 'firestore' ? 'Live' : '55 Items'}
            tone={isApprovedDealer ? 'success' : 'primary'}
          />
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="notifications-outline" size={18} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={toggleTheme}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons
              name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Card */}
      <LinearGradient
        colors={
          mode === 'dark'
            ? ['#0B2535', '#0F131C']
            : ['#E0F2FE', '#FFFFFF']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, { borderColor: colors.borderStrong }]}
      >
        <Badge
          label={isApprovedDealer ? 'B2B Bulk Pricing Active' : '8-Stage Smart RO + Copper'}
          tone="primary"
        />
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          {isApprovedDealer
            ? 'Stock Up at Up to 35% Wholesale Margin'
            : 'Intelligent Water Purification for Every Home'}
        </Text>
        <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
          {isApprovedDealer
            ? 'Direct MOQ bulk dispatch across purifiers, dispensers, booster pumps & spares.'
            : 'Explore 55+ certified purifiers, dispensers, pumps, and genuine RO spares.'}
        </Text>
        <View style={styles.heroBtnRow}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/catalog')}
            style={[styles.heroBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.heroBtnText, { color: colors.primaryText }]}>
              Browse Catalog
            </Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primaryText} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/services')}
            style={[styles.heroSecBtn, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]}
          >
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>
              Book RO Service
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Categories Strip */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingBottom: 6 }}
      >
        {PRODUCT_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() =>
              router.push({ pathname: '/(tabs)/catalog', params: { category: cat.id } })
            }
            style={[
              styles.catPill,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name={cat.icon as any} size={18} color={colors.primary} />
            <Text style={[styles.catLabel, { color: colors.text }]}>{cat.shortLabel}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Featured Products */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 0 }]}>
          Featured Systems
        </Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/catalog')}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
            See all ({products.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        horizontal
        data={featured}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 14 }}
        renderItem={({ item }) => {
          const price = getEffectivePrice(item);
          return (
            <GlassCard style={styles.featuredCard} padded={false}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push(`/product/${item.id}`)}
              >
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.featuredImg}
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.featuredBody}>
                  <Text style={[styles.skuText, { color: colors.primary }]}>
                    {item.sku}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[styles.featuredTitle, { color: colors.text }]}
                  >
                    {item.name}
                  </Text>
                  <View style={styles.priceRow}>
                    <View>
                      <Text style={[styles.priceText, { color: colors.text }]}>
                        ₹{price.toLocaleString('en-IN')}
                      </Text>
                      {isApprovedDealer && (
                        <Text style={[styles.strikePrice, { color: colors.textMuted }]}>
                          MRP ₹{item.retailPrice.toLocaleString('en-IN')}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => addToCart(item)}
                      style={[styles.miniAdd, { backgroundColor: colors.primarySoft }]}
                    >
                      <Ionicons name="add" size={18} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            </GlassCard>
          );
        }}
      />

      {/* Quick Actions */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
      <View style={styles.quickGrid}>
        <TouchableOpacity
          style={[styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push('/orders')}
        >
          <Ionicons name="receipt-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickTitle, { color: colors.text }]}>Order History</Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>Live status</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push('/(tabs)/services')}
        >
          <Ionicons name="calendar-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickTitle, { color: colors.text }]}>Service Desk</Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>24h technician</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <Ionicons name="gift-outline" size={22} color={colors.primary} />
          <Text style={[styles.quickTitle, { color: colors.text }]}>Refer & Earn</Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>₹500 credit</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingTop: 52, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  greeting: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  heroTitle: { fontSize: 21, fontWeight: '800', lineHeight: 27, marginTop: 4 },
  heroSub: { fontSize: 13, lineHeight: 19 },
  heroBtnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  heroBtnText: { fontWeight: '700', fontSize: 13 },
  heroSecBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 22,
    marginBottom: 12,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  catLabel: { fontSize: 13, fontWeight: '600' },
  featuredCard: { width: 205 },
  featuredImg: { width: '100%', height: 145, backgroundColor: '#FFFFFF' },
  featuredBody: { padding: 12, gap: 6 },
  skuText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  featuredTitle: { fontSize: 14, fontWeight: '700', minHeight: 38 },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  priceText: { fontSize: 16, fontWeight: '800' },
  strikePrice: { fontSize: 11, textDecorationLine: 'line-through' },
  miniAdd: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGrid: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: 6,
  },
  quickTitle: { fontSize: 13, fontWeight: '700' },
  quickSub: { fontSize: 11 },
});
