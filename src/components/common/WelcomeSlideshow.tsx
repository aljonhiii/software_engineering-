/**
 * WelcomeSlideshow - Polished, kiosk-grade onboarding slideshow for KixCleen.
 *
 * Implements 3 purposeful onboarding screens:
 * 1. Welcome to KixCleen (Automated Vendo Introduction)
 * 2. Simple Steps, Fresher Shoes (Shoe & Service Selection + hanging the pair in the chamber)
 * 3. Touchless & Ready to Wear (Payment & Clean Pickup)
 *
 * Desktop Web retains its exact original vertical layout and sizes.
 * Tablet Landscape uses a balanced 2-column horizontal hero; Tablet Portrait scales
 * proportionally so the entire welcome experience fits without scrolling.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors, Spacing } from '../../constants';
import { useResponsive } from '../../hooks';
import { KioskMachineIllustration } from './KioskMachineIllustration';

interface SlideData {
  id: number;
  step: 1 | 2 | 3;
  title: string;
  description: string;
}

const SLIDES: SlideData[] = [
  {
    id: 1,
    step: 1,
    title: 'Welcome to KixCleen',
    description:
      'Self-service Shoe Care Station. Brushless fine-mist Disinfectant and Deodorizer treat the inside of both shoes at once.',
  },
  {
    id: 2,
    step: 2,
    title: 'Simple Steps, Fresher Shoes',
    description:
      'Pick your shoe type and one or both cleaning mists, then hang your pair on the two hooks inside the clear acrylic chamber.',
  },
  {
    id: 3,
    step: 3,
    title: 'Touchless & Ready to Wear',
    description:
      'Pay with coins or scan a QR code (GCash, Maya, QR Ph). When the cycle ends, the door latch unlocks and your pair is ready.',
  },
];

interface WelcomeSlideshowProps {
  isTablet: boolean;
  onPressGetStarted: () => void;
  headerSlot?: React.ReactNode;
}

export function WelcomeSlideshow({
  isTablet,
  onPressGetStarted,
  headerSlot,
}: WelcomeSlideshowProps) {
  const {
    height,
    isTabletKiosk,
    isTabletLandscape,
    isShortLandscape,
  } = useResponsive();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [fadeAnim] = useState(() => new Animated.Value(1));
  const [slideAnim] = useState(() => new Animated.Value(0));

  const switchSlide = useCallback(
    (newIndex: number, direction: 'next' | 'prev' = 'next') => {
      const isNative = Platform.OS !== 'web';
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: isNative,
        }),
        Animated.timing(slideAnim, {
          toValue: direction === 'next' ? -12 : 12,
          duration: 160,
          useNativeDriver: isNative,
        }),
      ]).start(() => {
        setCurrentSlideIndex(newIndex);
        slideAnim.setValue(direction === 'next' ? 12 : -12);

        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 220,
            useNativeDriver: isNative,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 220,
            useNativeDriver: isNative,
          }),
        ]).start();
      });
    },
    [fadeAnim, slideAnim]
  );

  // Auto-advance timer (5.5 seconds per slide for relaxed kiosk reading)
  useEffect(() => {
    const timer = setInterval(() => {
      const nextIndex = (currentSlideIndex + 1) % SLIDES.length;
      switchSlide(nextIndex, 'next');
    }, 5500);

    return () => clearInterval(timer);
  }, [currentSlideIndex, switchSlide]);

  const currentSlide = SLIDES[currentSlideIndex];

  // Tablet Landscape: balanced 2-column horizontal showcase (zero scroll)
  if (isTabletLandscape) {
    const landscapeGraphicSize = Math.max(190, Math.min(Math.round(height * 0.54), 300));
    return (
      <View style={styles.landscapeRoot}>
        {/* Left Column: Animated Footwear Showcase */}
        <Animated.View
          style={[
            styles.landscapeVisualCol,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <KioskMachineIllustration step={currentSlide.step} size={landscapeGraphicSize} />
        </Animated.View>

        {/* Right Column: Brand Logo + Copy + Dots + Primary CTA */}
        <View style={styles.landscapeCopyCol}>
          {headerSlot && <View style={styles.landscapeLogoSlot}>{headerSlot}</View>}

          <Animated.View
            style={[
              styles.landscapeTextWrap,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <Text
              style={[
                styles.title,
                styles.landscapeTitle,
                isShortLandscape && styles.landscapeTitleShort,
              ]}
            >
              {currentSlide.title}
            </Text>
            <Text
              style={[
                styles.subtitle,
                styles.landscapeSubtitle,
                isShortLandscape && styles.landscapeSubtitleShort,
              ]}
            >
              {currentSlide.description}
            </Text>
          </Animated.View>

          <View style={styles.landscapeDotsRow}>
            {SLIDES.map((slide, index) => {
              const isActive = index === currentSlideIndex;
              return (
                <TouchableOpacity
                  key={slide.id}
                  style={styles.dotTouchTarget}
                  onPress={() => switchSlide(index, index > currentSlideIndex ? 'next' : 'prev')}
                  activeOpacity={0.8}
                  accessibilityLabel={`Go to onboarding step ${index + 1}`}
                  accessibilityRole="button"
                >
                  <View style={[styles.dot, isActive && styles.dotActive]} />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.landscapeActionWrap}>
            <TouchableOpacity
              style={[
                styles.getStartedButton,
                isShortLandscape ? styles.getStartedButtonShort : styles.getStartedButtonTabletProp,
              ]}
              onPress={onPressGetStarted}
              activeOpacity={0.88}
              accessibilityLabel="Get Started with KixCleen shoe cleaning"
              accessibilityRole="button"
            >
              <View style={styles.buttonContentRow}>
                <Text style={styles.getStartedText}>GET STARTED</Text>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M5 12H19M19 12L12 5M19 12L12 19"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Tablet Portrait uses proportional sizing; Desktop Web retains exact 320 / 260
  const graphicSize = isTabletKiosk
    ? Math.max(210, Math.min(Math.round(height * 0.29), 295))
    : isTablet
    ? 320
    : 260;

  return (
    <View style={[styles.container, isTabletKiosk && styles.containerTabletPortrait]}>
      {/* Animated Slide Content (Machine Illustration + Copy) */}
      <Animated.View
        style={[
          styles.slideContent,
          {
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {/* Enlarged Realistic Machine Illustration */}
        <View style={[styles.illustrationWrapper, isTablet && styles.illustrationWrapperTablet]}>
          <KioskMachineIllustration step={currentSlide.step} size={graphicSize} />
        </View>

        {/* Clear Hierarchy: Title & Subtitle */}
        <View style={[styles.textContainer, isTabletKiosk && styles.textContainerTabletPortrait]}>
          <Text
            style={[
              styles.title,
              isTablet && !isTabletKiosk && styles.titleTablet,
              isTabletKiosk && styles.titleTabletPortrait,
            ]}
          >
            {currentSlide.title}
          </Text>
          <Text
            style={[
              styles.subtitle,
              isTablet && !isTabletKiosk && styles.subtitleTablet,
              isTabletKiosk && styles.subtitleTabletPortrait,
            ]}
          >
            {currentSlide.description}
          </Text>
        </View>
      </Animated.View>

      {/* Improved 3-Step Progress Indicators */}
      <View style={styles.dotsContainer}>
        {SLIDES.map((slide, index) => {
          const isActive = index === currentSlideIndex;
          return (
            <TouchableOpacity
              key={slide.id}
              style={[styles.dotTouchTarget]}
              onPress={() => switchSlide(index, index > currentSlideIndex ? 'next' : 'prev')}
              activeOpacity={0.8}
              accessibilityLabel={`Go to onboarding step ${index + 1}`}
              accessibilityRole="button"
            >
              <View style={[styles.dot, isActive && styles.dotActive]} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Prominent Kiosk Primary Button with Arrow */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[
            styles.getStartedButton,
            isTablet && !isTabletKiosk && styles.getStartedButtonTablet,
            isTabletKiosk && styles.getStartedButtonTabletProp,
          ]}
          onPress={onPressGetStarted}
          activeOpacity={0.88}
          accessibilityLabel="Get Started with KixCleen shoe cleaning"
          accessibilityRole="button"
        >
          <View style={styles.buttonContentRow}>
            <Text style={styles.getStartedText}>GET STARTED</Text>
            {/* Clean vector arrow icon */}
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  containerTabletPortrait: {
    gap: Spacing.sm,
  },
  slideContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 0,
  },
  illustrationWrapperTablet: {
    marginVertical: Spacing.xxs,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    maxWidth: 580,
    minHeight: 90,
  },
  textContainerTabletPortrait: {
    minHeight: 82,
    marginTop: Spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: Spacing.xs,
    fontFamily: Platform.select({
      web: '"Plus Jakarta Sans", "Outfit", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      default: undefined,
    }),
  },
  titleTablet: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  titleTabletPortrait: {
    fontSize: 28,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 480,
    fontFamily: Platform.select({
      web: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      default: undefined,
    }),
  },
  subtitleTablet: {
    fontSize: 17,
    lineHeight: 25,
    maxWidth: 540,
  },
  subtitleTabletPortrait: {
    fontSize: 16,
    lineHeight: 23,
    maxWidth: 500,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  dotTouchTarget: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
  },
  dotActive: {
    width: 34,
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  actionContainer: {
    width: '100%',
    maxWidth: 380,
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  getStartedButton: {
    backgroundColor: Colors.primary,
    minHeight: 58,
    paddingHorizontal: Spacing.lg,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  getStartedButtonTablet: {
    minHeight: 64,
  },
  getStartedButtonTabletProp: {
    minHeight: 56,
  },
  getStartedButtonShort: {
    minHeight: 50,
  },
  buttonContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  getStartedText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1.2,
    fontFamily: Platform.select({
      web: '"Plus Jakarta Sans", "Outfit", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      default: undefined,
    }),
  },

  // Tablet Landscape 2-column hero styles
  landscapeRoot: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingHorizontal: Spacing.sm,
  },
  landscapeVisualCol: {
    flex: 0.95,
    alignItems: 'center',
    justifyContent: 'center',
  },
  landscapeCopyCol: {
    flex: 1.05,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 480,
  },
  landscapeLogoSlot: {
    marginBottom: 4,
  },
  landscapeTextWrap: {
    width: '100%',
    alignItems: 'center',
    minHeight: 84,
  },
  landscapeTitle: {
    fontSize: 27,
    marginBottom: 6,
    textAlign: 'center',
  },
  landscapeTitleShort: {
    fontSize: 23,
    marginBottom: 4,
  },
  landscapeSubtitle: {
    fontSize: 15,
    lineHeight: 21,
    maxWidth: 440,
    textAlign: 'center',
  },
  landscapeSubtitleShort: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  landscapeDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginVertical: 6,
  },
  landscapeActionWrap: {
    width: '100%',
    maxWidth: 340,
    marginTop: 4,
  },
});
