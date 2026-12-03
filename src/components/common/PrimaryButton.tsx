/**
 * Primary action button with gradient-like styling and press animation.
 * Preserves Desktop Web sizing while providing ergonomic tablet touchscreen height in tablet mode.
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants';
import { useResponsive } from '../../hooks';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'accent' | 'outline';
  size?: 'default' | 'large';
  style?: ViewStyle;
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'default',
  style,
}: PrimaryButtonProps) {
  const { isTabletKiosk, isShortLandscape } = useResponsive();
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        size === 'large' && styles.large,
        isTabletKiosk && styles.baseTablet,
        isTabletKiosk && size === 'large' && (isShortLandscape ? styles.largeTabletShort : styles.largeTablet),
        variant === 'primary' && styles.primary,
        variant === 'accent' && styles.accent,
        variant === 'outline' && styles.outline,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? Colors.primary : Colors.textPrimary}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.text,
            variant === 'primary' && styles.textPrimaryVariant,
            size === 'large' && styles.textLarge,
            isTabletKiosk && size === 'large' && styles.textLargeTablet,
            variant === 'outline' && styles.textOutline,
            isDisabled && styles.textDisabled,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    ...Shadows.medium,
  },
  large: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xxl,
    minHeight: 68,
    borderRadius: BorderRadius.xl,
  },
  baseTablet: {
    paddingVertical: 10,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
  },
  largeTablet: {
    paddingVertical: 12,
    paddingHorizontal: Spacing.xl,
    minHeight: 54,
    borderRadius: BorderRadius.lg,
  },
  largeTabletShort: {
    paddingVertical: 10,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
    borderRadius: BorderRadius.lg,
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  accent: {
    backgroundColor: Colors.accent,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary,
    ...Shadows.small,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: Colors.textPrimary,
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
    letterSpacing: 0.5,
  },
  textPrimaryVariant: {
    color: Colors.textInverse,
    fontWeight: Typography.bold,
  },
  textLarge: {
    fontSize: Typography.h4,
    fontWeight: Typography.bold,
  },
  textLargeTablet: {
    fontSize: 15.5,
    fontWeight: Typography.bold,
  },
  textOutline: {
    color: Colors.primary,
  },
  textDisabled: {
    opacity: 0.7,
  },
});
