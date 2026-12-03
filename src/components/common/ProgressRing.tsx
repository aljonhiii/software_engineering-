/**
 * Animated progress ring / circle indicator.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography } from '../../constants';

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function ProgressRing({
  progress,
  size = 200,
  strokeWidth = 12,
  label,
}: ProgressRingProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const isCompact = size < 190;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background track */}
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: '#E2E8F0',
          },
        ]}
      />
      {clampedProgress > 0 && (
        <View
          style={[
            styles.ring,
            {
              width: size - strokeWidth * 2,
              height: size - strokeWidth * 2,
              borderRadius: (size - strokeWidth * 2) / 2,
              borderWidth: 2,
              borderColor: 'rgba(2, 132, 199, 0.25)',
            },
          ]}
        />
      )}
      {/* Simple progress indicator overlay */}
      <View style={[styles.centerContent, { paddingHorizontal: strokeWidth + 6 }]}>
        <Text style={[styles.percentage, isCompact && styles.percentageCompact]}>
          {Math.round(clampedProgress)}%
        </Text>
        {label && (
          <Text style={[styles.label, isCompact && styles.labelCompact]} numberOfLines={2}>
            {label}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontSize: Typography.hero,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  percentageCompact: {
    fontSize: 28,
  },
  label: {
    fontSize: Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  labelCompact: {
    fontSize: 12,
    marginTop: 2,
  },
});
