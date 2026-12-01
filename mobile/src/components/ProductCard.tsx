import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Product } from '../types/models';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import { useCart } from '../store/CartContext';
import { RADIUS } from '../theme/tokens';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { colors } = useTheme();
  const { isApprovedDealer } = useAuth();
  const { getEffectivePrice, addToCart } = useCart();

  const price = getEffectivePrice(product);
  const savingsPct = Math.round(
    ((product.retailPrice - product.dealerPrice) / product.retailPrice) * 100
  );

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => router.push(`/product/${product.id}`)}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.imgBox}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.img}
          contentFit="cover"
          transition={200}
        />
        <View style={[styles.ratingPill, { backgroundColor: 'rgba(7,9,14,0.78)' }]}>
          <Ionicons name="star" size={11} color="#F59E0B" />
          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
        </View>
        {isApprovedDealer && (
          <View style={[styles.discountPill, { backgroundColor: colors.success }]}>
            <Text style={styles.discountText}>-{savingsPct}% B2B</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={[styles.sku, { color: colors.primary }]}>{product.sku}</Text>
        <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
          {product.name}
        </Text>
        <Text numberOfLines={1} style={[styles.tech, { color: colors.textSecondary }]}>
          {product.specs.technology || product.category.toUpperCase()}
        </Text>

        <View style={styles.footer}>
          <View>
            <Text style={[styles.price, { color: colors.text }]}>
              ₹{price.toLocaleString('en-IN')}
            </Text>
            {isApprovedDealer ? (
              <Text style={[styles.moq, { color: colors.textMuted }]}>
                MOQ {product.minDealerQty} • MRP ₹{product.retailPrice.toLocaleString('en-IN')}
              </Text>
            ) : (
              <Text style={[styles.moq, { color: colors.success }]}>
                In Stock ({product.stock})
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={() => addToCart(product)}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="add" size={18} color={colors.primaryText} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imgBox: {
    width: '100%',
    height: 138,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  img: { width: '100%', height: '100%' },
  ratingPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  ratingText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  discountPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  discountText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  body: { padding: 11, gap: 4, flex: 1, justifyContent: 'space-between' },
  sku: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  title: { fontSize: 13, fontWeight: '700', lineHeight: 18, minHeight: 36 },
  tech: { fontSize: 11 },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  price: { fontSize: 15, fontWeight: '800' },
  moq: { fontSize: 10, marginTop: 1 },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
