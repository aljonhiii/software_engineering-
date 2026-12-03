/**
 * Step 2: Shoe Type Selection Screen
 * Customer chooses their shoe type. Types come from the Web Admin (GET /public/shoe-types)
 * with an instant offline fallback to the 4 approved types, shown in a 2-column grid.
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  SHOE_BASE_PRICE,
} from '../constants';
import { fetchShoeTypes, getCachedShoeTypes } from '../services';
import { useOrder } from '../store/orderStore';
import { ShoeCategoryCard } from '../components/shoes';
import { PrimaryButton, ErrorBanner, ScreenHeader } from '../components/common';
import { ShoeCategory } from '../types';
import { useResponsive } from '../hooks';

export default function ShoeTypeScreen() {
  const router = useRouter();
  const {
    isTabletKiosk,
    isTabletLandscape,
    isShortLandscape,
    isCompactPortrait,
    contentMaxWidth,
    horizontalPadding,
    shoeTypeColumns,
  } = useResponsive();

  const { state, dispatch } = useOrder();
  const [selectedCategory, setSelectedCategory] = useState<ShoeCategory | null>(
    state.selectedShoeCategory
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shoeTypes, setShoeTypes] = useState<ShoeCategory[]>(getCachedShoeTypes);

  // Refresh on every visit so shoe types added or disabled in the Web Admin show up.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchShoeTypes().then((list) => {
        if (!active) return;
        setShoeTypes(list);
        setSelectedCategory((current) =>
          current && !list.some((c) => c.id === current.id) ? null : current
        );
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const handleSelect = (category: ShoeCategory) => {
    setSelectedCategory(category);
    setErrorMessage(null);
    dispatch({ type: 'SELECT_SHOE_CATEGORY', category });
  };

  const handleContinue = () => {
    if (!selectedCategory) {
      setErrorMessage('Please select a shoe category to continue.');
      return;
    }
    router.push('/services');
  };

  const handleBack = () => {
    router.back();
  };

  const isTwoCols = shoeTypeColumns >= 2;
  const isThreeShoeRow = shoeTypes.length === 3;

  // Build balanced rows for zero-scroll tablet viewport grid:
  // - 3 shoe types on Landscape: 1 balanced row of 3 tall vertical cards
  // - 3 shoe types on Portrait: 3 stacked full-width horizontal cards (zero orphan card!)
  // - 4+ shoe types: 2-column (or 3-column on landscape) balanced rows
  const tabletRows = useMemo(() => {
    const cols =
      shoeTypes.length === 3
        ? isTabletLandscape
          ? 3
          : 1
        : isTabletLandscape && shoeTypes.length > 4
        ? 3
        : 2;
    const rows: ShoeCategory[][] = [];
    for (let i = 0; i < shoeTypes.length; i += cols) {
      rows.push(shoeTypes.slice(i, i + cols));
    }
    return rows;
  }, [shoeTypes, isTabletLandscape]);
  const cardLayoutMode: 'landscape' | 'portrait' =
    shoeTypes.length === 3
      ? isTabletLandscape
        ? 'portrait'
        : 'landscape'
      : isTabletLandscape
      ? 'landscape'
      : 'portrait';

  if (isTabletKiosk) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        {/* Docked Top Header Navigation */}
        <View style={[styles.topBar, styles.topBarTablet]}>
          <View
            style={[
              styles.topBarInner,
              isShortLandscape ? styles.topBarInnerShort : styles.topBarInnerTablet,
              { maxWidth: contentMaxWidth },
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitleTablet}>Select Shoe Type</Text>
              <Text style={styles.stepIndicator}>Step 2 of 10</Text>
            </View>

            <TouchableOpacity
              style={styles.cancelButtonTablet}
              onPress={() => router.replace('/')}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Zero-Scroll Flex Stage */}
        <View
          style={[
            styles.tabletMainStage,
            { paddingHorizontal: horizontalPadding },
            isShortLandscape && styles.tabletMainStageShort,
          ]}
        >
          <View style={[styles.tabletContentInner, { maxWidth: contentMaxWidth }]}>
            <ScreenHeader
              compact
              title="WHAT TYPE OF SHOES DO YOU WANT TO CLEAN?"
              subtitle="Hang both shoes on the bar for soft-brush cleaning, sanitizing mist, and optional warm-air drying"
            />

            {errorMessage && (
              <ErrorBanner
                message={errorMessage}
                onDismiss={() => setErrorMessage(null)}
              />
            )}

            <View style={[styles.tabletGrid, isShortLandscape && styles.tabletGridShort]}>
              {tabletRows.map((row, rowIdx) => (
                <View
                  key={rowIdx}
                  style={[styles.tabletGridRow, isShortLandscape && styles.tabletGridRowShort]}
                >
                  {row.map((category) => (
                    <View key={category.id} style={styles.tabletGridCell}>
                      <ShoeCategoryCard
                        category={category}
                        isSelected={selectedCategory?.id === category.id}
                        onSelect={handleSelect}
                        basePrice={SHOE_BASE_PRICE}
                        tabletMode={cardLayoutMode}
                        compact={
                          isShortLandscape ||
                          isCompactPortrait ||
                          shoeTypes.length > 4
                        }
                      />
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Docked Bottom Action Bar (never overlaps cards or Android nav bar) */}
        <View style={[styles.bottomBarDocked, isShortLandscape && styles.bottomBarDockedShort]}>
          <View style={[styles.bottomBarInner, { maxWidth: contentMaxWidth }]}>
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedLabel}>Selected Category</Text>
              <Text style={styles.selectedName} numberOfLines={1}>
                {selectedCategory ? selectedCategory.name : 'Choose a shoe type above'}
              </Text>
            </View>

            <PrimaryButton
              title="Continue to Services"
              onPress={handleContinue}
              disabled={!selectedCategory}
              size="large"
              style={styles.continueButtonTablet}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Navigation */}
      <View style={styles.topBar}>
        <View style={[styles.topBarInner, { maxWidth: contentMaxWidth }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Select Shoe Type</Text>
            <Text style={styles.stepIndicator}>Step 2 of 10</Text>
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.replace('/')}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        bounces={false}
      >
        <View style={[styles.contentContainer, { maxWidth: contentMaxWidth }]}>
          <ScreenHeader
            title="WHAT TYPE OF SHOES DO YOU WANT TO CLEAN?"
            subtitle="Hang both shoes on the bar for soft-brush cleaning, sanitizing mist, and optional warm-air drying"
          />

          {errorMessage && (
            <ErrorBanner
              message={errorMessage}
              onDismiss={() => setErrorMessage(null)}
            />
          )}

          {/* Shoe Types Grid */}
          <View
            style={[
              styles.grid,
              isTwoCols && styles.gridTwoCols,
            ]}
          >
            {shoeTypes.map((category) => (
              <View
                key={category.id}
                style={[
                  styles.cardWrapper,
                  isTwoCols && (isThreeShoeRow ? styles.cardWrapperThree : styles.cardWrapperTwo),
                ]}
              >
                <ShoeCategoryCard
                  category={category}
                  isSelected={selectedCategory?.id === category.id}
                  onSelect={handleSelect}
                  basePrice={SHOE_BASE_PRICE}
                />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={[styles.bottomBarInner, { maxWidth: contentMaxWidth }]}>
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedLabel}>Selected Category</Text>
            <Text style={styles.selectedName} numberOfLines={1}>
              {selectedCategory ? selectedCategory.name : 'Choose a shoe type above'}
            </Text>
          </View>

          <PrimaryButton
            title="Continue to Services"
            onPress={handleContinue}
            disabled={!selectedCategory}
            size="large"
            style={styles.continueButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    ...Shadows.small,
  },
  topBarTablet: {
    paddingHorizontal: 24,
  },
  topBarInner: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  topBarInnerTablet: {
    paddingVertical: 10,
  },
  topBarInnerShort: {
    paddingVertical: 6,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backButtonText: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: Typography.semiBold,
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  headerTitleTablet: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  stepIndicator: {
    fontSize: 11,
    color: Colors.primary,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  cancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  cancelButtonTablet: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F8FAFC',
  },
  cancelButtonText: {
    fontSize: 14,
    color: Colors.textMuted,
    fontWeight: Typography.medium,
  },
  tabletMainStage: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    overflow: 'hidden',
  },
  tabletMainStageShort: {
    paddingVertical: 4,
  },
  tabletContentInner: {
    flex: 1,
    width: '100%',
  },
  tabletGrid: {
    flex: 1,
    width: '100%',
    gap: 12,
    marginTop: 6,
  },
  tabletGridShort: {
    gap: 8,
    marginTop: 4,
  },
  tabletGridRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 14,
  },
  tabletGridRowShort: {
    gap: 10,
  },
  tabletGridCell: {
    flex: 1,
  },
  bottomBarDocked: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    ...Shadows.large,
  },
  bottomBarDockedShort: {
    paddingVertical: 8,
  },
  continueButtonTablet: {
    minWidth: 200,
    borderRadius: BorderRadius.lg,
  },
  scrollContent: {
    paddingVertical: Spacing.md,
    paddingBottom: 120,
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
  },
  grid: {
    flexDirection: 'column',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  gridTwoCols: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    rowGap: Spacing.md,
    columnGap: 0,
  },
  cardWrapper: {
    width: '100%',
  },
  cardWrapperTwo: {
    width: '48%',
  },
  cardWrapperThree: {
    width: '32%',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    ...Shadows.large,
  },
  bottomBarInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  selectedLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
    fontWeight: Typography.medium,
  },
  selectedName: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  continueButton: {
    minWidth: 220,
    borderRadius: BorderRadius.lg,
  },
});
