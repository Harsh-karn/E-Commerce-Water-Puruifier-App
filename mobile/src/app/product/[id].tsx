import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useCatalog } from '../../store/CatalogContext';
import { useAuth } from '../../store/AuthContext';
import { useCart } from '../../store/CartContext';
import { GlassCard } from '../../components/ui/GlassCard';
import { Badge } from '../../components/ui/Badge';
import { AppButton } from '../../components/ui/AppButton';
import { ImageLightboxModal } from '../../components/ImageLightboxModal';
import { RADIUS } from '../../theme/tokens';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { getProductById } = useCatalog();
  const { isApprovedDealer } = useAuth();
  const { getEffectivePrice, addToCart } = useCart();

  const product = getProductById(id || '');
  const [qty, setQty] = useState(
    product ? (isApprovedDealer ? product.minDealerQty : 1) : 1
  );
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!product) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontSize: 16 }}>Product not found.</Text>
        <AppButton title="Go Back" onPress={() => router.back()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  const price = getEffectivePrice(product);
  const minQty = isApprovedDealer ? product.minDealerQty : 1;
  const specEntries = Object.entries(product.specs || {}).filter(
    ([, val]) => Boolean(val)
  );

  const handleAdd = () => {
    addToCart(product, qty);
    Alert.alert('Added to Cart', `${qty} × ${product.name} added to your cart.`, [
      { text: 'Keep Shopping', style: 'cancel' },
      { text: 'View Cart', onPress: () => router.push('/(tabs)/cart') },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Floating Header */}
        <View style={styles.topNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.circleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </TouchableOpacity>
          <Badge label={product.sku} tone="primary" />
        </View>

        {/* Zoomable Product Image */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => setZoomOpen(true)}
          style={[styles.heroImgBox, { borderColor: colors.border }]}
        >
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.heroImg}
            contentFit="contain"
          />
          <View style={styles.zoomBadge}>
            <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
            <Text style={styles.zoomText}>Tap to Zoom</Text>
          </View>
        </TouchableOpacity>

        {/* Title & Pricing */}
        <View style={styles.metaBlock}>
          <View style={styles.badgeRow}>
            <Badge label={product.category} tone="neutral" />
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={[styles.ratingLabel, { color: colors.text }]}>
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

          <View style={styles.priceBox}>
            <Text style={[styles.price, { color: colors.primary }]}>
              ₹{price.toLocaleString('en-IN')}
            </Text>
            {isApprovedDealer ? (
              <View style={{ gap: 2 }}>
                <Text style={[styles.mrp, { color: colors.textMuted }]}>
                  Retail MRP: ₹{product.retailPrice.toLocaleString('en-IN')}
                </Text>
                <Text style={{ color: colors.success, fontSize: 12, fontWeight: '700' }}>
                  Dealer Wholesale Tier • MOQ {product.minDealerQty} units
                </Text>
              </View>
            ) : (
              <Text style={{ color: colors.success, fontSize: 12, fontWeight: '700' }}>
                In Stock ({product.stock} units)
              </Text>
            )}
          </View>

          <Text style={[styles.desc, { color: colors.textSecondary }]}>
            {product.description}
          </Text>
        </View>

        {/* Highlights */}
        <GlassCard style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Key Highlights</Text>
          {product.highlights.map((h) => (
            <View key={h} style={styles.highlightRow}>
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
              <Text style={[styles.highlightText, { color: colors.text }]}>{h}</Text>
            </View>
          ))}
        </GlassCard>

        {/* Specifications */}
        {specEntries.length > 0 && (
          <GlassCard style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Technical Specifications
            </Text>
            {specEntries.map(([key, val]) => (
              <View
                key={key}
                style={[styles.specRow, { borderBottomColor: colors.border }]}
              >
                <Text style={[styles.specKey, { color: colors.textSecondary }]}>
                  {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                </Text>
                <Text style={[styles.specVal, { color: colors.text }]}>{String(val)}</Text>
              </View>
            ))}
          </GlassCard>
        )}
      </ScrollView>

      {/* Bottom Sticky Cart Bar */}
      <View
        style={[
          styles.stickyBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <View style={[styles.stepper, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => setQty((q) => Math.max(minQty, q - 1))}
            style={styles.stepBtn}
          >
            <Ionicons name="remove" size={18} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.stepVal, { color: colors.text }]}>{qty}</Text>
          <TouchableOpacity
            onPress={() => setQty((q) => q + 1)}
            style={styles.stepBtn}
          >
            <Ionicons name="add" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        <AppButton
          title={`Add • ₹${(price * qty).toLocaleString('en-IN')}`}
          onPress={handleAdd}
          style={{ flex: 1 }}
          icon={<Ionicons name="cart-outline" size={18} color={colors.primaryText} />}
        />
      </View>

      <ImageLightboxModal
        visible={zoomOpen}
        imageUrl={product.imageUrl}
        title={product.name}
        onClose={() => setZoomOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  scroll: { padding: 18, paddingTop: 50, paddingBottom: 110, gap: 16 },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImgBox: {
    height: 280,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    position: 'relative',
  },
  heroImg: { width: '100%', height: '100%' },
  zoomBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(7,9,14,0.78)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  zoomText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  metaBlock: { gap: 10 },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingLabel: { fontSize: 13, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', lineHeight: 28 },
  priceBox: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  price: { fontSize: 26, fontWeight: '800' },
  mrp: { fontSize: 12, textDecorationLine: 'line-through' },
  desc: { fontSize: 14, lineHeight: 21 },
  sectionCard: { gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  highlightText: { fontSize: 14, flex: 1 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 12,
  },
  specKey: { fontSize: 11, fontWeight: '700' },
  specVal: { fontSize: 13, fontWeight: '600', textAlign: 'right', flex: 1 },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    paddingBottom: 22,
    borderTopWidth: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    height: 48,
  },
  stepBtn: { width: 38, height: 48, alignItems: 'center', justifyContent: 'center' },
  stepVal: { minWidth: 28, textAlign: 'center', fontSize: 15, fontWeight: '800' },
});
