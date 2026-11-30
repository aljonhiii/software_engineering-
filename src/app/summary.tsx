/**
 * Step 4: Order Summary Screen
 * Displays selected shoe type, cleaning package, itemized pricing, and EDIT & CONFIRM ORDER actions.
 */

import React, { useCallback, useEffect } from 'react';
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
} from '../constants';
import { useOrder } from '../store/orderStore';
import { PrimaryButton, ScreenHeader, Card } from '../components/common';
import { formatPrice, formatDuration } from '../utils';
import { useResponsive } from '../hooks';
import { markOrderOpen, hasOpenOrder, cancelOpenOrder } from '../services';

export default function OrderSummaryScreen() {
  const router = useRouter();
  const {
    isTabletKiosk,
    isTabletLandscape,
    isShortLandscape,
    contentMaxWidth,
    horizontalPadding,
    summaryTwoColumn,
  } = useResponsive();
  const { state, dispatch } = useOrder();

  useEffect(() => {
    if (state.selectedServices.length === 0) {
      router.replace('/');
    }
  }, [state.selectedServices.length, router]);

  useFocusEffect(
    useCallback(() => {
      if (hasOpenOrder(state.orderId)) {
        cancelOpenOrder();
        dispatch({ type: 'NEW_ORDER_ID' });
      }
    }, [state.orderId, dispatch])
  );

  if (state.selectedServices.length === 0) {
    return null;
  }

  const handleConfirmOrder = () => {
    markOrderOpen({
      orderId: state.orderId,
      shoeCategory: state.selectedShoeCategory,
      services: state.selectedServices,
      addons: state.selectedAddons,
      totalPrice: state.totalPrice,
      paymentMethod: state.paymentMethod,
    });
    router.push('/payment-method');
  };

  const handleEditOrder = () => {
    router.back();
  };

  if (isTabletKiosk) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        {/* Docked Top Header */}
        <View style={[styles.topBar, styles.topBarTablet]}>
          <View
            style={[
              styles.topBarInner,
              isShortLandscape ? styles.topBarInnerShort : styles.topBarInnerTablet,
              { maxWidth: contentMaxWidth },
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={handleEditOrder} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
              <Text style={styles.backButtonText}>Edit</Text>
            </TouchableOpacity>
            <Text style={styles.stepIndicator}>Step 4 of 10: Order Summary</Text>
            <TouchableOpacity
              style={styles.cancelButtonTablet}
              onPress={() => router.replace('/')}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Zero-Scroll Tablet Stage */}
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
              title="REVIEW YOUR ORDER"
              subtitle="Please review your selected shoe category and cleaning program before confirming payment"
            />

            <View
              style={[
                styles.tabletSummaryBody,
                isTabletLandscape ? styles.tabletSummaryRow : styles.tabletSummaryCol,
                isShortLandscape && styles.tabletSummaryBodyShort,
              ]}
            >
              {/* Receipt Breakdown Card */}
              <Card
                style={{
                  ...styles.receiptCardTablet,
                  ...(isShortLandscape ? styles.receiptCardShort : {}),
                  ...(isTabletLandscape ? styles.tabletLeftCol : {}),
                }}
              >
                <View>
                  <View style={styles.receiptHeader}>
                    <View style={styles.receiptIconWrapperTablet}>
                      <Ionicons name="receipt-outline" size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.receiptHeaderTexts}>
                      <Text style={styles.receiptTitleTablet}>Order Breakdown</Text>
                      <Text style={styles.receiptOrderId}>Session #{state.orderId}</Text>
                    </View>
                  </View>

                  <View style={styles.dividerTablet} />

                  <View style={styles.receiptItem}>
                    <View style={styles.itemLeft}>
                      <Text style={styles.itemLabelSmall}>Shoe Category</Text>
                      <Text style={styles.itemNameTablet}>
                        {state.selectedShoeCategory ? state.selectedShoeCategory.name : 'Other Shoes'}
                      </Text>
                      {!isShortLandscape && (
                        <Text style={styles.itemMetaTablet} numberOfLines={2}>
                          {state.selectedShoeCategory?.materialCareNote}
                        </Text>
                      )}
                    </View>
                    <View style={styles.shoeBadge}>
                      <Text style={styles.shoeBadgeText}>Selected</Text>
                    </View>
                  </View>

                  <View style={styles.dividerTablet} />

                  {state.selectedServices.map((service, index) => (
                    <View key={service.id} style={[styles.receiptItem, index > 0 && { marginTop: 6 }]}>
                      <View style={styles.itemLeft}>
                        <Text style={styles.itemLabelSmall}>
                          {index === 0 ? 'Cleaning Service' : 'Then'}
                        </Text>
                        <Text style={styles.itemNameTablet}>{service.name}</Text>
                        <Text style={styles.itemMetaTablet}>
                          Fine mist via Pump {service.pump} • {formatDuration(service.durationMinutes)}
                        </Text>
                      </View>
                      <Text style={styles.itemPriceTablet}>{formatPrice(service.price)}</Text>
                    </View>
                  ))}

                  {state.selectedAddons.length > 0 && (
                    <View style={styles.addonsCompactWrap}>
                      {state.selectedAddons.map((addon) => (
                        <View key={addon.id} style={styles.receiptItemSub}>
                          <View style={styles.itemLeft}>
                            <Text style={styles.subItemNameTablet}>+ {addon.name}</Text>
                          </View>
                          <Text style={styles.subItemPrice}>
                            {formatPrice(addon.price)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                <View>
                  <View style={styles.dividerTablet} />
                  <View style={styles.totalRow}>
                    <View>
                      <Text style={styles.totalTitleTablet}>Total Amount</Text>
                      <Text style={styles.totalMeta}>Automated supplies included</Text>
                    </View>
                    <Text style={[styles.totalPriceTablet, isShortLandscape && styles.totalPriceShort]}>
                      {formatPrice(state.totalPrice)}
                    </Text>
                  </View>
                </View>
              </Card>

              {/* Right / Lower Column: Checklist + Action Buttons */}
              <View style={isTabletLandscape ? styles.tabletRightCol : styles.tabletPortraitBottomCol}>
                <Card
                  style={{
                    ...styles.instructionsCardTablet,
                    ...(isShortLandscape ? styles.instructionsCardShort : {}),
                  }}
                >
                  <View style={styles.instructionHeaderTablet}>
                    <Ionicons name="information-circle-outline" size={20} color={Colors.accent} />
                    <Text style={styles.instructionsTitleTablet}>Important Reminders</Text>
                  </View>

                  <View style={[styles.checklistTablet, isShortLandscape && styles.checklistShort]}>
                    <View style={styles.checkItem}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                      <Text style={styles.checkTextTablet}>
                        Ensure both shoes have no wet mud or loose gravel inside.
                      </Text>
                    </View>

                    <View style={styles.checkItem}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                      <Text style={styles.checkTextTablet}>
                        Tie or tuck loose laces securely inside the shoe opening.
                      </Text>
                    </View>

                    <View style={styles.checkItem}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                      <Text style={styles.checkTextTablet}>
                        Chamber door locks magnetically once the cleaning cycle begins.
                      </Text>
                    </View>
                  </View>
                </Card>

                <View
                  style={
                    isShortLandscape || !isTabletLandscape
                      ? styles.actionButtonsRowTablet
                      : styles.actionButtonsStackTablet
                  }
                >
                  {isShortLandscape || !isTabletLandscape ? (
                    <>
                      <PrimaryButton
                        title="EDIT ORDER"
                        onPress={handleEditOrder}
                        variant="outline"
                        style={styles.editBtnRow}
                      />
                      <PrimaryButton
                        title="CONFIRM ORDER"
                        onPress={handleConfirmOrder}
                        size="large"
                        style={styles.confirmBtnRow}
                      />
                    </>
                  ) : (
                    <>
                      <PrimaryButton
                        title="CONFIRM ORDER"
                        onPress={handleConfirmOrder}
                        size="large"
                      />
                      <PrimaryButton
                        title="EDIT ORDER"
                        onPress={handleEditOrder}
                        variant="outline"
                      />
                    </>
                  )}
                </View>
              </View>
            </View>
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
          <TouchableOpacity style={styles.backButton} onPress={handleEditOrder} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
            <Text style={styles.backButtonText}>Edit</Text>
          </TouchableOpacity>
          <Text style={styles.stepIndicator}>Step 4 of 10: Order Summary</Text>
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
            title="REVIEW YOUR ORDER"
            subtitle="Please review your selected shoe category and cleaning program before confirming payment"
          />

          <View style={[styles.mainLayout, summaryTwoColumn && styles.mainLayoutRow]}>
            {/* Left Column: Itemized Receipt Card */}
            <View style={styles.column}>
              <Card style={styles.receiptCard}>
                <View style={styles.receiptHeader}>
                  <View style={styles.receiptIconWrapper}>
                    <Ionicons name="receipt-outline" size={26} color={Colors.primary} />
                  </View>
                  <View style={styles.receiptHeaderTexts}>
                    <Text style={styles.receiptTitle}>Order Breakdown</Text>
                    <Text style={styles.receiptOrderId}>Session #{state.orderId}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* Selected Shoe Type Row */}
                <View style={styles.receiptItem}>
                  <View style={styles.itemLeft}>
                    <Text style={styles.itemLabelSmall}>Shoe Category</Text>
                    <Text style={styles.itemName}>
                      {state.selectedShoeCategory ? state.selectedShoeCategory.name : 'Other Shoes'}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {state.selectedShoeCategory?.materialCareNote}
                    </Text>
                  </View>
                  <View style={styles.shoeBadge}>
                    <Text style={styles.shoeBadgeText}>Selected</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* Cleaning lanes */}
                {state.selectedServices.map((service, index) => (
                  <View key={service.id} style={styles.receiptItem}>
                    <View style={styles.itemLeft}>
                      <Text style={styles.itemLabelSmall}>
                        {index === 0 ? 'Cleaning Service' : 'Then'}
                      </Text>
                      <Text style={styles.itemName}>{service.name}</Text>
                      <Text style={styles.itemMeta}>
                        Fine mist via Pump {service.pump} • {formatDuration(service.durationMinutes)}
                      </Text>
                    </View>
                    <Text style={styles.itemPrice}>{formatPrice(service.price)}</Text>
                  </View>
                ))}

                {/* Add-ons Rows */}
                {state.selectedAddons.length > 0 && (
                  <>
                    <Text style={styles.addonsSectionLabel}>Selected Add-ons:</Text>
                    {state.selectedAddons.map((addon) => (
                      <View key={addon.id} style={styles.receiptItemSub}>
                        <View style={styles.itemLeft}>
                          <Text style={styles.subItemName}>+ {addon.name}</Text>
                          <Text style={styles.itemMeta}>{addon.description}</Text>
                        </View>
                        <Text style={styles.subItemPrice}>
                          {formatPrice(addon.price)}
                        </Text>
                      </View>
                    ))}
                  </>
                )}

                <View style={styles.divider} />

                {/* Total Calculation */}
                <View style={styles.totalRow}>
                  <View>
                    <Text style={styles.totalTitle}>Total Amount</Text>
                    <Text style={styles.totalMeta}>Automated supplies & dry cycle included</Text>
                  </View>
                  <Text style={styles.totalPriceDisplay}>
                    {formatPrice(state.totalPrice)}
                  </Text>
                </View>
              </Card>
            </View>

            {/* Right Column: Pre-cleaning Checklist & Action Buttons */}
            <View style={styles.column}>
              <Card style={styles.instructionsCard}>
                <View style={styles.instructionHeader}>
                  <Ionicons name="information-circle-outline" size={24} color={Colors.accent} />
                  <Text style={styles.instructionsTitle}>Important Reminders</Text>
                </View>

                <View style={styles.checklist}>
                  <View style={styles.checkItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                    <Text style={styles.checkText}>
                      Ensure both shoes have no wet mud or loose gravel inside.
                    </Text>
                  </View>

                  <View style={styles.checkItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                    <Text style={styles.checkText}>
                      Tie or tuck loose laces securely inside the shoe opening.
                    </Text>
                  </View>

                  <View style={styles.checkItem}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                    <Text style={styles.checkText}>
                      Chamber door will lock magnetically once the cleaning cycle begins.
                    </Text>
                  </View>
                </View>
              </Card>

              {/* Action Buttons: CONFIRM ORDER & EDIT */}
              <View style={styles.actionButtons}>
                <PrimaryButton
                  title="CONFIRM ORDER"
                  onPress={handleConfirmOrder}
                  size="large"
                />
                <PrimaryButton
                  title="EDIT ORDER"
                  onPress={handleEditOrder}
                  variant="outline"
                />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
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
    paddingVertical: 4,
    paddingHorizontal: 8,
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
    paddingVertical: 6,
  },
  tabletContentInner: {
    flex: 1,
    width: '100%',
  },
  tabletSummaryBody: {
    flex: 1,
    marginTop: 6,
    gap: 14,
  },
  tabletSummaryBodyShort: {
    marginTop: 4,
    gap: 10,
  },
  tabletSummaryRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  tabletSummaryCol: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  tabletLeftCol: {
    flex: 1.12,
  },
  tabletRightCol: {
    flex: 0.88,
    justifyContent: 'space-between',
    gap: 10,
  },
  tabletPortraitBottomCol: {
    gap: 12,
  },
  receiptCardTablet: {
    padding: 18,
    borderRadius: BorderRadius.lg,
    justifyContent: 'space-between',
  },
  receiptCardShort: {
    padding: 12,
  },
  receiptIconWrapperTablet: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 210, 180, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptTitleTablet: {
    fontSize: 17,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  dividerTablet: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  itemNameTablet: {
    fontSize: 15,
    fontWeight: Typography.semiBold,
    color: Colors.textPrimary,
  },
  itemMetaTablet: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 1,
    lineHeight: 15,
  },
  itemPriceTablet: {
    fontSize: 17,
    fontWeight: Typography.bold,
    color: Colors.accent,
  },
  addonsCompactWrap: {
    marginTop: 6,
  },
  subItemNameTablet: {
    fontSize: 13.5,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  totalTitleTablet: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  totalPriceTablet: {
    fontSize: 28,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  totalPriceShort: {
    fontSize: 24,
  },
  instructionsCardTablet: {
    flex: 1,
    padding: 18,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
  },
  instructionsCardShort: {
    padding: 12,
  },
  instructionHeaderTablet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 10,
  },
  instructionsTitleTablet: {
    fontSize: 16,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  checklistTablet: {
    gap: 10,
  },
  checklistShort: {
    gap: 6,
  },
  checkTextTablet: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  actionButtonsStackTablet: {
    gap: 8,
  },
  actionButtonsRowTablet: {
    flexDirection: 'row',
    gap: 10,
  },
  editBtnRow: {
    flex: 0.42,
  },
  confirmBtnRow: {
    flex: 0.58,
  },
  scrollContent: {
    paddingVertical: Spacing.lg,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
  },
  mainLayout: {
    flexDirection: 'column',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  mainLayoutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    flex: 1,
    gap: Spacing.lg,
  },
  receiptCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  receiptIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 210, 180, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptHeaderTexts: {
    flex: 1,
  },
  receiptTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  receiptOrderId: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  receiptItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemLeft: {
    flex: 1,
    marginRight: Spacing.md,
  },
  itemLabelSmall: {
    fontSize: Typography.tiny,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  itemName: {
    fontSize: Typography.h4,
    fontWeight: Typography.semiBold,
    color: Colors.textPrimary,
  },
  itemMeta: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  shoeBadge: {
    backgroundColor: 'rgba(0, 210, 180, 0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  shoeBadgeText: {
    fontSize: Typography.caption,
    color: Colors.primary,
    fontWeight: Typography.bold,
  },
  itemPrice: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.accent,
  },
  addonsSectionLabel: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  receiptItemSub: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginVertical: 4,
    paddingLeft: Spacing.xs,
  },
  subItemName: {
    fontSize: Typography.body,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  subItemPrice: {
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
    color: Colors.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalTitle: {
    fontSize: Typography.h3,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  totalMeta: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
  },
  totalPriceDisplay: {
    fontSize: Typography.hero,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  instructionsCard: {
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  instructionsTitle: {
    fontSize: Typography.h4,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  checklist: {
    gap: Spacing.md,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  checkText: {
    flex: 1,
    fontSize: Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  actionButtons: {
    gap: Spacing.md,
  },
});
