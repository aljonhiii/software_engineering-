/**
 * Screen header component with title and optional subtitle.
 * Preserves Desktop Web proportions while providing compact zero-scroll scaling on tablets.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { useResponsive } from '../../hooks';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  compact?: boolean;
}

export function ScreenHeader({ title, subtitle, compact }: ScreenHeaderProps) {
  const { isTablet, isTabletKiosk, isTabletLandscape, isShortLandscape } = useResponsive();
  const useTabletCompact = Boolean(compact || isTabletKiosk);

  return (
    <View
      style={[
        styles.container,
        isTablet && !useTabletCompact && styles.containerTablet,
        useTabletCompact &&
          (isTabletLandscape
            ? isShortLandscape
              ? styles.containerTabletShortLandscape
              : styles.containerTabletLandscape
            : styles.containerTabletPortrait),
      ]}
    >
      <Text
        style={[
          styles.title,
          isTablet && !useTabletCompact && styles.titleTablet,
          useTabletCompact &&
            (isTabletLandscape
              ? isShortLandscape
                ? styles.titleTabletShortLandscape
                : styles.titleTabletLandscape
              : styles.titleTabletPortrait),
        ]}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={[
            styles.subtitle,
            isTablet && !useTabletCompact && styles.subtitleTablet,
            useTabletCompact &&
              (isTabletLandscape ? styles.subtitleTabletLandscape : styles.subtitleTabletPortrait),
          ]}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  containerTablet: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  containerTabletLandscape: {
    paddingVertical: 6,
    paddingHorizontal: Spacing.sm,
  },
  containerTabletShortLandscape: {
    paddingVertical: 3,
    paddingHorizontal: Spacing.xs,
  },
  containerTabletPortrait: {
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
  },
  title: {
    fontSize: Typography.h2,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  titleTablet: {
    fontSize: Typography.h1,
  },
  titleTabletLandscape: {
    fontSize: 22,
  },
  titleTabletShortLandscape: {
    fontSize: 19,
  },
  titleTabletPortrait: {
    fontSize: 24,
  },
  subtitle: {
    fontSize: Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xxs,
    lineHeight: 20,
    maxWidth: 650,
  },
  subtitleTablet: {
    fontSize: Typography.body,
    marginTop: Spacing.xs,
    lineHeight: 24,
  },
  subtitleTabletLandscape: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 17,
    maxWidth: 720,
  },
  subtitleTabletPortrait: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 19,
    maxWidth: 640,
  },
});
