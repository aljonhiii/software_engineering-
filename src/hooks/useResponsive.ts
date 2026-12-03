/**
 * useResponsive Hook
 * Provides screen classification, orientation, and layout helpers
 * specifically tailored for 8 to 10-inch Android/iPad tablet kiosks as well as desktop web.
 *
 * IMPORTANT: `isTabletKiosk` isolates the zero-scroll tablet portrait/landscape shells
 * so the existing Desktop Web presentation (>= 1025px mouse/trackpad) remains 100% unchanged.
 */

import { Platform, useWindowDimensions } from 'react-native';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isLandscape: boolean;
  isTablet: boolean;
  isLargeTablet: boolean;
  isTabletKiosk: boolean;
  isTabletPortrait: boolean;
  isTabletLandscape: boolean;
  isShortLandscape: boolean;
  isCompactPortrait: boolean;
  contentMaxWidth: number;
  horizontalPadding: number;
  shoeTypeColumns: number;
  serviceColumns: number;
  paymentColumns: number;
  welcomeColumns: number;
  summaryTwoColumn: boolean;
  progressTwoColumn: boolean;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;
  const minDimension = Math.min(width, height);
  const maxDimension = Math.max(width, height);

  // Existing flags preserved verbatim for Desktop Web compatibility
  const isTablet = minDimension >= 580 || width >= 700;
  const isLargeTablet = minDimension >= 720 || width >= 1024;

  // Detect actual tablet devices & tablet browser viewports without affecting Desktop Web
  let isTabletKiosk = false;
  if (Platform.OS !== 'web') {
    isTabletKiosk = maxDimension >= 600;
  } else if (typeof window !== 'undefined') {
    const hasFineMouseHover =
      window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches ?? false;
    const hasCoarsePointer =
      window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    if (!hasFineMouseHover && hasCoarsePointer && maxDimension <= 1400 && minDimension >= 440) {
      isTabletKiosk = true;
    } else if (width <= 1024 && maxDimension >= 600 && minDimension >= 440) {
      isTabletKiosk = true;
    }
  }

  const isTabletLandscape = isTabletKiosk && isLandscape;
  const isTabletPortrait = isTabletKiosk && !isLandscape;
  const isShortLandscape = isTabletLandscape && height < 680;
  const isCompactPortrait = isTabletPortrait && height < 980;

  // Compute container max width so screens don't look awkwardly stretched on large displays
  const contentMaxWidth = isLandscape ? Math.min(width * 0.94, 1200) : Math.min(width * 0.94, 900);

  // Dynamic padding based on device size
  const horizontalPadding = isTabletKiosk
    ? isLandscape
      ? 24
      : 20
    : isTablet
    ? isLandscape
      ? 32
      : 24
    : 16;

  // Shoe Category Grid Columns
  let shoeTypeColumns = 1;
  if (isLandscape || isTablet || width >= 540) {
    shoeTypeColumns = 2;
  }

  // Service Cards
  let serviceColumns = 1;
  if (isLandscape) {
    serviceColumns = 3;
  } else if (isTablet && width >= 720) {
    serviceColumns = 3;
  } else if (isTablet) {
    serviceColumns = 2;
  }

  // Payment Methods (Coins, E-Wallet)
  let paymentColumns = 1;
  if (isLandscape || (isTablet && width >= 640)) {
    paymentColumns = 3;
  }

  // Welcome Screen 3-step cards
  let welcomeColumns = 1;
  if (isLandscape || (isTablet && width >= 640)) {
    welcomeColumns = 3;
  }

  // Order summary two-column layout
  const summaryTwoColumn = isLandscape || (isTablet && width >= 720);

  // Progress screen two-column layout
  const progressTwoColumn = isLandscape || (isTablet && width >= 720);

  return {
    width,
    height,
    isLandscape,
    isTablet,
    isLargeTablet,
    isTabletKiosk,
    isTabletPortrait,
    isTabletLandscape,
    isShortLandscape,
    isCompactPortrait,
    contentMaxWidth,
    horizontalPadding,
    shoeTypeColumns,
    serviceColumns,
    paymentColumns,
    welcomeColumns,
    summaryTwoColumn,
    progressTwoColumn,
  };
}
