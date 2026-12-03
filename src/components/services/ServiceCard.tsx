/**
 * ServiceCard component for a cleaning lane (Disinfectant or Deodorizer).
 * Multi-select: customers can tick one or both cards.
 * Supports optional `compact` / `dense` scaling for zero-scroll tablet kiosks.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CleaningService } from '../../types';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants';
import { formatPrice, formatDuration } from '../../utils';

interface ServiceCardProps {
  service: CleaningService;
  isSelected: boolean;
  onSelect: (service: CleaningService) => void;
  compact?: boolean;
  dense?: boolean;
}

export function ServiceCard({
  service,
  isSelected,
  onSelect,
  compact = false,
  dense = false,
}: ServiceCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        compact && styles.containerCompact,
        dense && styles.containerDense,
        isSelected && styles.containerSelected,
      ]}
      onPress={() => onSelect(service)}
      activeOpacity={0.88}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={`${service.name}, ${formatPrice(service.price)}`}
    >
      <View>
        {/* Top Row: Service Name, Duration & Checkbox */}
        <View style={[styles.header, compact && styles.headerCompact]}>
          <Text style={[styles.title, compact && styles.titleCompact, dense && styles.titleDense]}>
            {service.name}
          </Text>
          <View style={styles.badgeRow}>
            <View style={[styles.durationBadge, isSelected && styles.durationBadgeSelected]}>
              <Text style={[styles.durationText, isSelected && styles.durationTextSelected]}>
                {formatDuration(service.durationMinutes)}
              </Text>
            </View>
            <View style={[styles.radio, isSelected && styles.radioSelected]}>
              {isSelected && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
            </View>
          </View>
        </View>

        {/* Plain, readable description */}
        <Text
          style={[
            styles.description,
            compact && styles.descriptionCompact,
            dense && styles.descriptionDense,
          ]}
        >
          {service.description}
        </Text>

        {/* Concise Feature List */}
        <View
          style={[
            styles.featureList,
            compact && styles.featureListCompact,
            dense && styles.featureListDense,
          ]}
        >
          {service.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={[styles.bulletDot, isSelected && styles.bulletDotSelected]} />
              <Text
                style={[
                  styles.featureText,
                  compact && styles.featureTextCompact,
                  dense && styles.featureTextDense,
                ]}
              >
                {feature}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Price Footer */}
      <View style={[styles.footer, compact && styles.footerCompact]}>
        <Text style={styles.priceLabel}>Price</Text>
        <Text
          style={[
            styles.priceValue,
            compact && styles.priceValueCompact,
            isSelected && styles.priceValueSelected,
          ]}
        >
          {formatPrice(service.price)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cardWhite,
    borderRadius: 16,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    minHeight: 220,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  containerCompact: {
    minHeight: 0,
    padding: 15,
  },
  containerDense: {
    minHeight: 0,
    padding: 11,
  },
  containerSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FFFFFF',
    ...Shadows.glow(Colors.primary),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  headerCompact: {
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  titleCompact: {
    fontSize: 18,
  },
  titleDense: {
    fontSize: 16.5,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  durationBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  durationBadgeSelected: {
    backgroundColor: 'rgba(2, 132, 199, 0.1)',
  },
  durationText: {
    fontSize: Typography.caption,
    color: '#475569',
    fontWeight: Typography.semiBold,
  },
  durationTextSelected: {
    color: Colors.primary,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  radioSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  description: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
    lineHeight: 20,
  },
  descriptionCompact: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  descriptionDense: {
    fontSize: 12,
    marginTop: 1,
    lineHeight: 16,
  },
  featureList: {
    marginVertical: Spacing.md,
    gap: 8,
  },
  featureListCompact: {
    marginVertical: 8,
    gap: 5,
  },
  featureListDense: {
    marginVertical: 5,
    gap: 3,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#94A3B8',
  },
  bulletDotSelected: {
    backgroundColor: Colors.primary,
  },
  featureText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: Typography.regular,
    lineHeight: 18,
  },
  featureTextCompact: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  featureTextDense: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
  },
  footerCompact: {
    paddingTop: 6,
    marginTop: 2,
  },
  priceLabel: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: Typography.semiBold,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  priceValueCompact: {
    fontSize: 19,
  },
  priceValueSelected: {
    color: Colors.primary,
  },
});
