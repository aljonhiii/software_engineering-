/**
 * Step 3: Cleaning Service Selection Screen
 * Customers pick one or both cleaning lanes (Disinfectant ₱20, Deodorizer ₱20).
 * The warm-air Dryer add-on (₱20) unlocks only after at least one cleaning type is chosen.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  CLEANING_SERVICES,
  SERVICE_ADDONS,
  describeServices,
} from '../constants';
import { useOrder } from '../store/orderStore';
import { ServiceCard, AddonCard } from '../components/services';
import { PrimaryButton, ErrorBanner, ScreenHeader } from '../components/common';
import { formatPrice } from '../utils';
import { CleaningService, ServiceAddon } from '../types';
import { useResponsive } from '../hooks';

const DRYER_LOCK_HINT = 'Select Brush Cleaning or Sanitizing first to enable Dryer';

export default function ServicesScreen() {
  const router = useRouter();
  const {
    isLandscape,
    isTablet,
    isTabletKiosk,
    isShortLandscape,
    contentMaxWidth,
    horizontalPadding,
    serviceColumns,
  } = useResponsive();

  const { state, dispatch } = useOrder();
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasCleaning = state.selectedServices.length > 0;

  const handleToggleService = (service: CleaningService) => {
    setValidationError(null);
    dispatch({ type: 'TOGGLE_SERVICE', service });
  };

  const handleToggleAddon = (addon: ServiceAddon) => {
    if (!hasCleaning) {
      setValidationError(DRYER_LOCK_HINT);
      return;
    }
    dispatch({ type: 'TOGGLE_ADDON', addon });
  };

  const handleProceed = () => {
    if (!hasCleaning) {
      setValidationError('Please select Brush Cleaning, Sanitizing & Deodorizing, or both before proceeding.');
      return;
    }
    router.push('/summary');
  };

  const handleBack = () => {
    router.back();
  };

  const isThreeColServices = serviceColumns >= 2;
  const isTwoColAddons = isLandscape || isTablet;

  if (isTabletKiosk) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        {/* Docked Top Navigation Bar */}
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
            <Text style={styles.stepIndicator}>Step 3 of 10: Cleaning Service</Text>
            <TouchableOpacity
              style={styles.cancelButtonTablet}
              onPress={() => router.replace('/')}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Zero-Scroll Main Stage */}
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
              title="SELECT CLEANING SERVICE"
              subtitle="Select one or both cleaning types (₱20 each). Choose at least one cleaning before adding the Dryer."
            />

            {validationError && (
              <ErrorBanner
                message={validationError}
                onDismiss={() => setValidationError(null)}
              />
            )}

            {/* Section 1: Cleaning Lanes */}
            <View style={styles.tabletServicesSection}>
              <Text
                style={[
                  styles.sectionTitleTablet,
                  isShortLandscape && styles.sectionTitleTabletShort,
                ]}
              >
                1. Choose Cleaning (one or both)
              </Text>
              <View style={[styles.tabletServicesRow, isShortLandscape && styles.tabletServicesRowShort]}>
                {CLEANING_SERVICES.map((service) => (
                  <View key={service.id} style={styles.serviceCardWrapperRow}>
                    <ServiceCard
                      service={service}
                      isSelected={state.selectedServices.some((s) => s.id === service.id)}
                      onSelect={handleToggleService}
                      compact
                      dense={isShortLandscape}
                    />
                  </View>
                ))}
              </View>
            </View>

            {/* Section 2: Optional Dryer Add-On (always visible without scrolling) */}
            <View style={[styles.tabletAddonsSection, isShortLandscape && styles.tabletAddonsSectionShort]}>
              <Text
                style={[
                  styles.sectionTitleTablet,
                  isShortLandscape && styles.sectionTitleTabletShort,
                ]}
              >
                2. Optional Add-On
              </Text>
              <View style={styles.addonsGridRow}>
                {SERVICE_ADDONS.map((addon) => {
                  const isSelected = state.selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <View key={addon.id} style={styles.addonWrapperRow}>
                      <AddonCard
                        addon={addon}
                        isSelected={isSelected}
                        onToggle={handleToggleAddon}
                        disabled={!hasCleaning}
                        lockHint={DRYER_LOCK_HINT}
                        compact
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* Docked Bottom Action Bar */}
        <View style={[styles.bottomBarDocked, isShortLandscape && styles.bottomBarDockedShort]}>
          <View style={[styles.bottomBarInner, { maxWidth: contentMaxWidth }]}>
            <View style={styles.totalInfo}>
              <Text style={styles.totalLabel} numberOfLines={1}>
                {hasCleaning ? describeServices(state.selectedServices) : 'No cleaning selected'}
                {state.selectedAddons.length > 0 &&
                  ` + ${state.selectedAddons.map((a) => a.name).join(' + ')}`}
              </Text>
              <Text style={[styles.totalAmountTablet, isShortLandscape && styles.totalAmountShort]}>
                {formatPrice(state.totalPrice)}
              </Text>
            </View>

            <PrimaryButton
              title="Continue"
              onPress={handleProceed}
              disabled={!hasCleaning}
              size="large"
              style={styles.proceedButtonTablet}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <View style={[styles.topBarInner, { maxWidth: contentMaxWidth }]}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.stepIndicator}>Step 3 of 10: Cleaning Service</Text>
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
            title="SELECT CLEANING SERVICE"
            subtitle="Select one or both cleaning types (₱20 each). Choose at least one cleaning before adding the Dryer."
          />

          {validationError && (
            <ErrorBanner
              message={validationError}
              onDismiss={() => setValidationError(null)}
            />
          )}

          {/* Cleaning Packages Section */}
          <Text style={styles.sectionTitle}>1. Choose Cleaning (one or both)</Text>
          <View
            style={[
              styles.servicesGrid,
              isThreeColServices && styles.servicesGridRow,
            ]}
          >
            {CLEANING_SERVICES.map((service) => (
              <View
                key={service.id}
                style={[
                  styles.serviceCardWrapper,
                  isThreeColServices && styles.serviceCardWrapperRow,
                ]}
              >
                <ServiceCard
                  service={service}
                  isSelected={state.selectedServices.some((s) => s.id === service.id)}
                  onSelect={handleToggleService}
                />
              </View>
            ))}
          </View>

          {/* Optional Add-ons Section */}
          <Text style={styles.sectionTitle}>2. Optional Add-On</Text>
          <View
            style={[
              styles.addonsGrid,
              isTwoColAddons && styles.addonsGridRow,
            ]}
          >
            {SERVICE_ADDONS.map((addon) => {
              const isSelected = state.selectedAddons.some((a) => a.id === addon.id);
              return (
                <View
                  key={addon.id}
                  style={[
                    styles.addonWrapper,
                    isTwoColAddons && styles.addonWrapperRow,
                  ]}
                >
                  <AddonCard
                    addon={addon}
                    isSelected={isSelected}
                    onToggle={handleToggleAddon}
                    disabled={!hasCleaning}
                    lockHint={DRYER_LOCK_HINT}
                  />
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Bar with Live Total and CONTINUE button */}
      <View style={styles.bottomBar}>
        <View style={[styles.bottomBarInner, { maxWidth: contentMaxWidth }]}>
          <View style={styles.totalInfo}>
            <Text style={styles.totalLabel} numberOfLines={2}>
              {hasCleaning ? describeServices(state.selectedServices) : 'No cleaning selected'}
              {state.selectedAddons.length > 0 &&
                ` + ${state.selectedAddons.map((a) => a.name).join(' + ')}`}
            </Text>
            <Text style={styles.totalAmount}>
              {formatPrice(state.totalPrice)}
            </Text>
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleProceed}
            disabled={!hasCleaning}
            size="large"
            style={styles.proceedButton}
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
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  backButtonText: {
    fontSize: Typography.body,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  stepIndicator: {
    fontSize: Typography.caption,
    color: Colors.primary,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  cancelButtonTablet: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F8FAFC',
  },
  cancelButtonText: {
    fontSize: Typography.body,
    color: Colors.textMuted,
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
    justifyContent: 'space-between',
  },
  tabletServicesSection: {
    flex: 1,
    minHeight: 0,
    marginTop: 4,
  },
  tabletServicesRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 14,
  },
  tabletServicesRowShort: {
    gap: 10,
  },
  tabletAddonsSection: {
    marginTop: 10,
  },
  tabletAddonsSectionShort: {
    marginTop: 6,
  },
  sectionTitleTablet: {
    fontSize: 15,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  sectionTitleTabletShort: {
    fontSize: 13.5,
    marginBottom: 4,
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
  totalAmountTablet: {
    fontSize: 26,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  totalAmountShort: {
    fontSize: 22,
  },
  proceedButtonTablet: {
    minWidth: 190,
  },
  scrollContent: {
    paddingVertical: Spacing.lg,
    paddingBottom: 130,
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginVertical: Spacing.md,
  },
  servicesGrid: {
    flexDirection: 'column',
    gap: Spacing.md,
  },
  servicesGridRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  serviceCardWrapper: {
    width: '100%',
  },
  serviceCardWrapperRow: {
    flex: 1,
  },
  addonsGrid: {
    flexDirection: 'column',
    gap: Spacing.md,
  },
  addonsGridRow: {
    flexDirection: 'row',
  },
  addonWrapper: {
    width: '100%',
  },
  addonWrapperRow: {
    flex: 1,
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
  totalInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  totalLabel: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: Typography.h1,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  proceedButton: {
    minWidth: 220,
  },
});
