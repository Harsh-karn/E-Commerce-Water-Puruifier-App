import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../store/ThemeContext';

export default function CatalogScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: colors.text }}>Catalog loading...</Text>
    </View>
  );
}
