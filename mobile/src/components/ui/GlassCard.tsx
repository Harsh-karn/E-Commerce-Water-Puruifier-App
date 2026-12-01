import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useTheme } from '../../store/ThemeContext';
import { RADIUS } from '../../theme/tokens';

interface GlassCardProps extends ViewProps {
  padded?: boolean;
  highlight?: boolean;
}

export function GlassCard({
  children,
  style,
  padded = true,
  highlight = false,
  ...rest
}: GlassCardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: highlight ? colors.primary : colors.border,
          padding: padded ? 16 : 0,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
