import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useCatalog } from '../../store/CatalogContext';
import { useAuth } from '../../store/AuthContext';
import { PRODUCT_CATEGORIES } from '../../constants/catalog';
import { ProductCard } from '../../components/ProductCard';
import { ProductCategory } from '../../types/models';
import { RADIUS } from '../../theme/tokens';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating';

export default function CatalogScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const { colors } = useTheme();
  const { products } = useCatalog();
  const { isApprovedDealer } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    if (params.category) {
      setSelectedCategory(params.category as ProductCategory | 'all');
    }
  }, [params.category]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.specs.technology || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) =>
        isApprovedDealer ? a.dealerPrice - b.dealerPrice : a.retailPrice - b.retailPrice
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) =>
        isApprovedDealer ? b.dealerPrice - a.dealerPrice : b.retailPrice - a.retailPrice
      );
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, selectedCategory, search, sortBy, isApprovedDealer]);

  const cycleSort = () => {
    const order: SortOption[] = ['featured', 'price_asc', 'price_desc', 'rating'];
    const idx = order.indexOf(sortBy);
    setSortBy(order[(idx + 1) % order.length]);
  };

  const sortLabel: Record<SortOption, string> = {
    featured: 'Featured',
    price_asc: 'Price ↑',
    price_desc: 'Price ↓',
    rating: 'Top Rated',
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.topHeader}>
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>
            {isApprovedDealer ? 'Wholesale Catalog' : 'Product Catalog'}
          </Text>
          <Text style={[styles.subheading, { color: colors.textSecondary }]}>
            Showing {filtered.length} of {products.length} items
          </Text>
        </View>
        <TouchableOpacity
          onPress={cycleSort}
          style={[styles.sortBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="swap-vertical-outline" size={15} color={colors.primary} />
          <Text style={[styles.sortText, { color: colors.text }]}>{sortLabel[sortBy]}</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          placeholder="Search RO purifiers, pumps, filters, SKU..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <View style={{ marginBottom: 10 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}
        >
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}
                >
                  {cat.shortLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <ProductCard product={item} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={36} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No products matched "{search}".
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50 },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  heading: { fontSize: 22, fontWeight: '800' },
  subheading: { fontSize: 12, marginTop: 2 },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  sortText: { fontSize: 12, fontWeight: '700' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 18,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 12,
  },
  emptyBox: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: { fontSize: 14 },
});
