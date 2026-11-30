/**
 * AddonCard component for selecting optional cleaning add-ons.
 * Clean, typography-driven row with toggle checkbox and clear pricing.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ServiceAddon } from '../../types';
import { Colors, Typography, Spacing, Shadows } from '../../constants';
import { formatPrice } from '../../utils';

interface AddonCardProps {
  addon: ServiceAddon;
  isSelected: boolean;
  onToggle: (addon: ServiceAddon) => void;
  /** Locked until a cleaning type is chosen */
  disabled?: boolean;
  lockHint?: string;
  compact?: boolean;
}

export function AddonCard({
  addon,
  isSelected,
  onToggle,
  disabled = false,
  lockHint,
  compact = false,
}: AddonCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        compact && styles.containerCompact,
        isSelected && styles.containerSelected,
        disabled && styles.containerDisabled,
      ]}
      onPress={() => {
        if (!disabled) onToggle(addon);
      }}
      activeOpacity={disabled ? 1 : 0.85}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected, disabled }}
      accessibilityHint={disabled ? lockHint : undefined}
    >
      <View style={styles.textContainer}>
        <View style={compact ? styles.compactTitleRow : undefined}>
          <Text style={[styles.name, compact && styles.nameCompact]}>{addon.name}</Text>
          {compact && disabled && lockHint ? (
            <View style={styles.lockPillCompact}>
              <Ionicons name="lock-closed" size={11} color="#B45309" />
              <Text style={styles.lockTextCompact} numberOfLines={1}>
                {lockHint}
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.description, compact && styles.descriptionCompact]}>
          {addon.description}
        </Text>
        {!compact && disabled && lockHint ? (
          <View style={styles.lockRow}>
            <Ionicons name="lock-closed" size={13} color="#B45309" />
            <Text style={styles.lockText}>{lockHint}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.rightSection}>
        <Text style={[styles.price, isSelected && styles.priceSelected]}>
          +{formatPrice(addon.price)}
        </Text>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && (
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.cardWhite,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    minHeight: 74,
    ...Shadows.small,
  },
  containerCompact: {
    flex: 0,
    minHeight: 56,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  containerDisabled: {
    opacity: 0.55,
    backgroundColor: '#F8FAFC',
    borderStyle: 'dashed',
  },
  compactTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  lockPillCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  lockTextCompact: {
    fontSize: 11,
    fontWeight: Typography.semiBold,
    color: '#B45309',
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  lockText: {
    fontSize: 12,
    fontWeight: Typography.semiBold,
    color: '#B45309',
    flexShrink: 1,
  },
  containerSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FFFFFF',
    ...Shadows.glow(Colors.primary),
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  name: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  nameCompact: {
    fontSize: 15,
  },
  description: {
    fontSize: 13,
    color: '#475569',
    marginTop: 3,
    lineHeight: 18,
  },
  descriptionCompact: {
    fontSize: 12,
    marginTop: 1,
    lineHeight: 16,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  price: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  priceSelected: {
    color: Colors.primary,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
});
