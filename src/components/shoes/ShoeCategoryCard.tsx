/**
 * ShoeCategoryCard - Selectable card for shoe type selection.
 * Desktop Web preserves its exact vertical card dimensions.
 * Tablet Landscape uses a clean side-by-side horizontal layout; Tablet Portrait
 * stretches evenly within the 2-column viewport grid for a zero-scroll experience.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ShoeCategory } from '../../types';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants';
import { ShoeIllustration } from './ShoeIllustrations';

interface ShoeCategoryCardProps {
  category: ShoeCategory;
  isSelected: boolean;
  onSelect: (category: ShoeCategory) => void;
  basePrice?: number;
  tabletMode?: 'landscape' | 'portrait';
  compact?: boolean;
}

export function ShoeCategoryCard({
  category,
  isSelected,
  onSelect,
  basePrice = 20,
  tabletMode,
  compact = false,
}: ShoeCategoryCardProps) {
  if (tabletMode === 'landscape') {
    const shoeSize = compact ? 82 : 98;
    return (
      <TouchableOpacity
        style={[
          styles.cardLandscape,
          compact && styles.cardLandscapeCompact,
          isSelected && styles.cardSelected,
        ]}
        onPress={() => onSelect(category)}
        activeOpacity={0.88}
      >
        <View style={[styles.landscapeImageCol, compact && styles.landscapeImageColCompact]}>
          <ShoeIllustration
            categoryId={category.id}
            imageKey={category.imageKey}
            imageUrl={category.imageUrl}
            size={shoeSize}
          />
        </View>

        <View style={styles.landscapeContentCol}>
          <View style={styles.topRowLandscape}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText} numberOfLines={1}>
                {category.badge}
              </Text>
            </View>
            {isSelected && (
              <View style={styles.selectedBadge}>
                <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                <Text style={styles.selectedBadgeText}>Selected</Text>
              </View>
            )}
          </View>

          <View style={styles.landscapeTextBody}>
            <Text style={[styles.titleLandscape, compact && styles.titleLandscapeCompact]} numberOfLines={1}>
              {category.name}
            </Text>
            <Text style={[styles.descriptionLandscape, compact && styles.descriptionLandscapeCompact]} numberOfLines={2}>
              {category.description}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.startingLabel}>Starts at </Text>
              <Text style={styles.currencySymbol}>₱ </Text>
              <Text style={styles.priceValueLandscape}>{basePrice.toFixed(2)}</Text>
            </View>

            <View style={[styles.actionButtonLandscape, isSelected && styles.actionButtonSelected]}>
              <Ionicons
                name={isSelected ? 'checkmark' : 'arrow-forward'}
                size={15}
                color="#FFFFFF"
              />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  const isPortraitTablet = tabletMode === 'portrait';
  const illustrationSize = isPortraitTablet ? (compact ? 96 : 114) : 135;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isPortraitTablet && styles.cardPortraitTablet,
        isSelected && styles.cardSelected,
      ]}
      onPress={() => onSelect(category)}
      activeOpacity={0.88}
    >
      {/* Category Badge */}
      <View style={styles.topRow}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{category.badge}</Text>
        </View>
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Ionicons name="checkmark" size={12} color="#FFFFFF" />
            <Text style={styles.selectedBadgeText}>Selected</Text>
          </View>
        )}
      </View>

      {/* Shoe Illustration Container */}
      <View style={[styles.illustrationContainer, isPortraitTablet && styles.illustrationContainerPortrait]}>
        <ShoeIllustration
          categoryId={category.id}
          imageKey={category.imageKey}
          imageUrl={category.imageUrl}
          size={illustrationSize}
        />
      </View>

      {/* Text & Action Row */}
      <View style={styles.detailsContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {category.name}
        </Text>
        <Text
          style={[styles.description, isPortraitTablet && styles.descriptionPortrait]}
          numberOfLines={isPortraitTablet ? 2 : 3}
        >
          {category.description}
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.startingLabel}>Starts at </Text>
            <Text style={styles.currencySymbol}>₱ </Text>
            <Text style={styles.priceValue}>{basePrice.toFixed(2)}</Text>
          </View>

          <View style={[styles.actionButton, isSelected && styles.actionButtonSelected]}>
            <Ionicons
              name={isSelected ? 'checkmark' : 'arrow-forward'}
              size={16}
              color="#FFFFFF"
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.cardWhite,
    borderRadius: 18,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    margin: Spacing.xs,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    minHeight: 210,
    justifyContent: 'space-between',
    position: 'relative',
    ...Shadows.card,
  },
  cardPortraitTablet: {
    minHeight: 0,
    margin: 0,
    paddingTop: 12,
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  cardLandscape: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardWhite,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    minHeight: 0,
    gap: 12,
    ...Shadows.card,
  },
  cardLandscapeCompact: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 10,
  },
  landscapeImageCol: {
    width: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  landscapeImageColCompact: {
    width: 86,
  },
  landscapeContentCol: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'space-between',
  },
  topRowLandscape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  landscapeTextBody: {
    marginVertical: 2,
  },
  titleLandscape: {
    fontSize: 17,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  titleLandscapeCompact: {
    fontSize: 15.5,
  },
  descriptionLandscape: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 16,
  },
  descriptionLandscapeCompact: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  priceValueLandscape: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  actionButtonLandscape: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FFFFFF',
    ...Shadows.glow(Colors.primary),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  categoryBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    flexShrink: 1,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: Typography.semiBold,
    color: '#475569',
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  selectedBadgeText: {
    fontSize: 10,
    fontWeight: Typography.bold,
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    minHeight: 110,
  },
  illustrationContainerPortrait: {
    paddingVertical: 4,
    minHeight: 0,
    flex: 1,
  },
  detailsContainer: {
    marginTop: Spacing.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    fontWeight: Typography.regular,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  descriptionPortrait: {
    marginBottom: Spacing.sm,
    lineHeight: 17,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  startingLabel: {
    fontSize: 12,
    fontWeight: Typography.medium,
    color: '#64748B',
  },
  currencySymbol: {
    fontSize: 13,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  priceValue: {
    fontSize: 17,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonSelected: {
    backgroundColor: '#0F766E',
  },
});
