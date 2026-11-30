/**
 * Step 9: Cleaning Progress Screen
 * Real-time monitoring of automated shoe cleaning cycles with status updates,
 * timer countdown, and simulated machine status integration.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  describeServices,
} from '../constants';
import { useOrder } from '../store/orderStore';
import { StepProgress } from '../components/progress';
import { ProgressRing, Card } from '../components/common';
import { formatTime } from '../utils';
import { MachineStatus } from '../types';
import {
  startCleaningSession,
  buildCycleStages,
  updateKioskCleaningStatus,
  sendKioskHeartbeat,
  markWashStarted,
  markWashFinished,
  interruptActiveWash,
} from '../services';
import { useResponsive } from '../hooks';

export default function ProgressScreen() {
  const router = useRouter();
  const {
    height,
    isTablet,
    isTabletKiosk,
    isTabletLandscape,
    isShortLandscape,
    contentMaxWidth,
    horizontalPadding,
    progressTwoColumn,
  } = useResponsive();

  const { state, dispatch } = useOrder();
  const selectedServices = state.selectedServices;
  const hasCleaning = selectedServices.length > 0;
  const programName = describeServices(selectedServices);
  const stages = useMemo(
    () => buildCycleStages(selectedServices, state.selectedAddons),
    [selectedServices, state.selectedAddons]
  );

  const [machineStatus, setMachineStatus] = useState<MachineStatus>(state.machineStatus);

  const washFinishedRef = useRef(false);
  useEffect(() => {
    return () => {
      if (!washFinishedRef.current) {
        interruptActiveWash();
      }
    };
  }, []);

  useEffect(() => {
    if (!hasCleaning) {
      router.replace('/');
      return;
    }

    markWashStarted(state.orderId);
    updateKioskCleaningStatus(state.orderId, 'in_progress');
    sendKioskHeartbeat({
      doorLocked: true,
      currentOrderId: state.orderId,
      currentActivity: `Starting ${programName} cycle...`,
      status: 'busy',
    });

    const stopSession = startCleaningSession(
      stages,
      (status) => {
        setMachineStatus(status);
        dispatch({ type: 'UPDATE_MACHINE_STATUS', status });

        sendKioskHeartbeat({
          doorLocked: true,
          currentOrderId: state.orderId,
          currentActivity: `${status.currentStep} · ${status.stageDetail ?? ''} (${status.progressPercent}%)`,
          status: 'busy',
          activeLane: status.activeLane ?? null,
        });
      },
      () => {
        washFinishedRef.current = true;
        markWashFinished(state.orderId);
        updateKioskCleaningStatus(state.orderId, 'completed');
        sendKioskHeartbeat({
          doorLocked: false,
          currentOrderId: state.orderId,
          currentActivity: 'Cycle complete. Electronic door latch unlocked.',
          status: 'online',
        });
        dispatch({ type: 'SET_CLEANING_COMPLETE' });
        router.replace('/complete');
      }
    );

    return () => {
      stopSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.orderId]);

  const handleFastForward = () => {
    washFinishedRef.current = true;
    markWashFinished(state.orderId);
    updateKioskCleaningStatus(state.orderId, 'completed');
    sendKioskHeartbeat({
      doorLocked: false,
      currentOrderId: state.orderId,
      currentActivity: 'Cycle complete. Electronic door latch unlocked.',
      status: 'online',
    });
    dispatch({ type: 'SET_CLEANING_COMPLETE' });
    router.replace('/complete');
  };

  if (isTabletKiosk) {
    const ringSize = isTabletLandscape
      ? Math.max(145, Math.min(Math.round(height * 0.34), 205))
      : 170;

    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        {/* Docked Safety Top Bar */}
        <View style={[styles.topBar, styles.topBarTablet]}>
          <View
            style={[
              styles.topBarInner,
              isShortLandscape ? styles.topBarInnerShort : styles.topBarInnerTablet,
              { maxWidth: contentMaxWidth },
            ]}
          >
            <View style={styles.kioskTitleRow}>
              <View style={styles.livePulse} />
              <Text style={styles.kioskTitle}>TREATMENT ACTIVE • DOOR LATCH LOCKED</Text>
            </View>
            <Text style={styles.orderBadge}>Session #{state.orderId}</Text>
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
          <View
            style={[
              styles.tabletContentInner,
              isTabletLandscape ? styles.tabletProgressRow : styles.tabletProgressCol,
              { maxWidth: contentMaxWidth },
            ]}
          >
            {/* Progress Ring & Countdown Card */}
            <Card
              style={{
                ...styles.ringCardTablet,
                ...(isTabletLandscape ? styles.ringCardLandscape : styles.ringCardPortrait),
                ...(isShortLandscape ? styles.ringCardShort : {}),
              }}
            >
              <ProgressRing
                progress={machineStatus.progressPercent}
                size={ringSize}
                label={machineStatus.currentStep}
              />

              <View
                style={
                  isTabletLandscape
                    ? [styles.timerContainerTablet, isShortLandscape && { marginTop: 8 }]
                    : styles.timerContainerPortraitSide
                }
              >
                <View style={styles.timerIconRow}>
                  <Ionicons name="time-outline" size={20} color={Colors.primary} />
                  <Text style={styles.timerLabel}>Remaining Time</Text>
                </View>
                <Text style={[styles.timerValueTablet, isShortLandscape && styles.timerValueShort]}>
                  {formatTime(machineStatus.estimatedTimeRemaining)}
                </Text>
              </View>
            </Card>

            {/* Cycle Stages + Chamber Diagnostics + Simulation Fast-Forward */}
            <View style={[styles.tabletRightDetails, isShortLandscape && { gap: 8 }]}>
              <Card
                style={{
                  ...styles.stepsCardTablet,
                  ...(isShortLandscape ? styles.cardPadShort : {}),
                }}
              >
                <Text style={styles.cardHeaderTablet}>Active Cycle Stages</Text>
                <StepProgress currentState={machineStatus.state} stages={stages} compact />
              </Card>

              <Card
                style={{
                  ...styles.chamberCardTablet,
                  ...(isShortLandscape ? styles.cardPadShort : {}),
                }}
              >
                <View style={[styles.chamberHeaderTablet, isShortLandscape && { marginBottom: 6, paddingBottom: 6 }]}>
                  <Ionicons name="lock-closed" size={20} color={Colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.chamberTitle}>Shoe Care Station Locked & Active</Text>
                    <Text style={styles.chamberSub}>
                      ESP32 runs one lane at a time; spray stops fully before drying
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Footwear Category:</Text>
                  <Text style={styles.detailValue}>
                    {state.selectedShoeCategory?.name || 'Standard'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Cleaning Program:</Text>
                  <Text style={styles.detailValue}>{programName}</Text>
                </View>

                {state.selectedAddons.length > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Applied Treatments:</Text>
                    <Text style={styles.detailValue}>
                      {state.selectedAddons.map((a) => a.name).join(', ')}
                    </Text>
                  </View>
                )}

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Current Hardware Step:</Text>
                  <Text
                    style={[styles.detailValue, { color: Colors.primary, flexShrink: 1 }]}
                    numberOfLines={1}
                  >
                    {machineStatus.currentStep}
                    {machineStatus.stageDetail ? ` · ${machineStatus.stageDetail}` : ''}
                  </Text>
                </View>
              </Card>

              <TouchableOpacity
                style={styles.fastForwardButton}
                onPress={handleFastForward}
                activeOpacity={0.7}
              >
                <Ionicons name="play-forward" size={16} color={Colors.accent} />
                <Text style={styles.fastForwardText}>
                  Fast-Forward / Complete (Simulation Mode)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Kiosk Safety Top Bar */}
      <View style={styles.topBar}>
        <View style={[styles.topBarInner, { maxWidth: contentMaxWidth }]}>
          <View style={styles.kioskTitleRow}>
            <View style={styles.livePulse} />
            <Text style={styles.kioskTitle}>TREATMENT ACTIVE • DOOR LATCH LOCKED</Text>
          </View>
          <Text style={styles.orderBadge}>Session #{state.orderId}</Text>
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
          <View style={[styles.mainLayout, progressTwoColumn && styles.mainLayoutRow]}>
            {/* Left Column: Progress Ring & Countdown Timer */}
            <View style={styles.progressColumn}>
              <Card style={styles.ringCard}>
                <ProgressRing
                  progress={machineStatus.progressPercent}
                  size={isTablet ? 250 : 210}
                  label={machineStatus.currentStep}
                />

                <View style={styles.timerContainer}>
                  <Ionicons name="time-outline" size={24} color={Colors.primary} />
                  <Text style={styles.timerValue}>
                    {formatTime(machineStatus.estimatedTimeRemaining)}
                  </Text>
                  <Text style={styles.timerLabel}>Estimated Remaining Time</Text>
                </View>
              </Card>
            </View>

            {/* Right Column: Cycle Stages & Machine Parameters */}
            <View style={styles.detailsColumn}>
              <Card style={styles.stepsCard}>
                <Text style={styles.cardHeader}>Active Cycle Stages</Text>
                <StepProgress currentState={machineStatus.state} stages={stages} />
              </Card>

              <Card style={styles.chamberCard}>
                <View style={styles.chamberHeader}>
                  <Ionicons name="lock-closed" size={22} color={Colors.primary} />
                  <View>
                    <Text style={styles.chamberTitle}>Shoe Care Station Locked & Active</Text>
                    <Text style={styles.chamberSub}>ESP32 runs one lane at a time; spray stops fully before drying</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Footwear Category:</Text>
                  <Text style={styles.detailValue}>
                    {state.selectedShoeCategory?.name || 'Standard'}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Cleaning Program:</Text>
                  <Text style={styles.detailValue}>{programName}</Text>
                </View>

                {state.selectedAddons.length > 0 && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Applied Treatments:</Text>
                    <Text style={styles.detailValue}>
                      {state.selectedAddons.map((a) => a.name).join(', ')}
                    </Text>
                  </View>
                )}

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Current Hardware Step:</Text>
                  <Text style={[styles.detailValue, { color: Colors.primary }]}>
                    {machineStatus.currentStep}
                    {machineStatus.stageDetail ? ` · ${machineStatus.stageDetail}` : ''}
                  </Text>
                </View>
              </Card>

              <TouchableOpacity
                style={styles.fastForwardButton}
                onPress={handleFastForward}
                activeOpacity={0.7}
              >
                <Ionicons name="play-forward" size={16} color={Colors.accent} />
                <Text style={styles.fastForwardText}>
                  Fast-Forward / Complete (Simulation Mode)
                </Text>
              </TouchableOpacity>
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
  kioskTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  livePulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  kioskTitle: {
    fontSize: Typography.caption,
    fontWeight: Typography.bold,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  orderBadge: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
  },
  tabletMainStage: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    overflow: 'hidden',
  },
  tabletMainStageShort: {
    paddingVertical: 6,
  },
  tabletContentInner: {
    flex: 1,
    width: '100%',
  },
  tabletProgressRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  tabletProgressCol: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 12,
  },
  ringCardTablet: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  ringCardLandscape: {
    flex: 0.85,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  ringCardPortrait: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: 18,
    paddingHorizontal: 22,
  },
  ringCardShort: {
    padding: 12,
  },
  timerContainerTablet: {
    alignItems: 'center',
    marginTop: 14,
  },
  timerContainerPortraitSide: {
    alignItems: 'center',
    gap: 4,
  },
  timerIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timerValueTablet: {
    fontSize: 34,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    letterSpacing: 1,
    marginTop: 2,
  },
  timerValueShort: {
    fontSize: 28,
  },
  tabletRightDetails: {
    flex: 1.15,
    justifyContent: 'space-between',
    gap: 12,
  },
  stepsCardTablet: {
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  chamberCardTablet: {
    flex: 1,
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
  },
  cardPadShort: {
    padding: 11,
  },
  cardHeaderTablet: {
    fontSize: 15.5,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  chamberHeaderTablet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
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
  },
  mainLayoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressColumn: {
    flex: 1,
    alignItems: 'center',
  },
  detailsColumn: {
    flex: 1.2,
    gap: Spacing.lg,
  },
  ringCard: {
    width: '100%',
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  timerContainer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  timerValue: {
    fontSize: Typography.hero,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    letterSpacing: 1,
    marginVertical: 4,
  },
  timerLabel: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepsCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  cardHeader: {
    fontSize: Typography.h4,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  chamberCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
  },
  chamberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  chamberTitle: {
    fontSize: Typography.body,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  chamberSub: {
    fontSize: Typography.caption,
    color: Colors.textSecondary,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
    gap: 8,
  },
  detailLabel: {
    fontSize: Typography.caption,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  fastForwardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
  },
  fastForwardText: {
    fontSize: Typography.caption,
    color: Colors.accent,
    fontWeight: Typography.medium,
  },
});
