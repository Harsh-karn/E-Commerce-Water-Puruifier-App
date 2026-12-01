import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { useAuth } from '../store/AuthContext';
import {
  markNotificationRead,
  subscribeUserNotifications,
} from '../services/notifications';
import { AppNotification } from '../types/models';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserNotifications(user.uid, setItems);
  }, [user?.uid]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.heading, { color: colors.text }]}>Notifications</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={40} color={colors.textMuted} />
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              No alerts yet. Order & service updates will appear here live.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => markNotificationRead(item.id)}
          >
            <GlassCard highlight={!item.read} style={{ gap: 6 }}>
              <View style={styles.rowBetween}>
                <Badge label={item.type} tone={item.read ? 'neutral' : 'primary'} />
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>
                {item.title}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 19 }}>
                {item.body}
              </Text>
            </GlassCard>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 50 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 21, fontWeight: '800' },
  list: { paddingHorizontal: 18, paddingBottom: 30, gap: 12 },
  empty: { paddingVertical: 80, alignItems: 'center', gap: 10, paddingHorizontal: 24 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
