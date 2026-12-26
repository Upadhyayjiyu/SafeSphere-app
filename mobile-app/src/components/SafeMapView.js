import React, { forwardRef } from 'react';
import { Platform, View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Circle, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { COLORS } from '../constants';

const GOOGLE_MAPS_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || '';

/**
 * Cross-platform Google Maps wrapper for SafeSphere.
 * Uses PROVIDER_GOOGLE on Android (and on iOS when a Google Maps key is configured).
 */
const SafeMapView = forwardRef(({ style, children, ...props }, ref) => {
  const provider =
    Platform.OS === 'android' || GOOGLE_MAPS_KEY ? PROVIDER_GOOGLE : undefined;

  const missingAndroidKey = Platform.OS === 'android' && !GOOGLE_MAPS_KEY;

  return (
    <View style={[styles.wrapper, style]}>
      <MapView
        ref={ref}
        provider={provider}
        style={StyleSheet.absoluteFillObject}
        loadingEnabled
        loadingIndicatorColor={COLORS.primary}
        loadingBackgroundColor={COLORS.darker}
        {...props}
      >
        {children}
      </MapView>

      {missingAndroidKey && (
        <View style={styles.keyBanner} pointerEvents="none">
          <Text style={styles.keyBannerText}>
            Google Maps API key not set. Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY to mobile-app/.env for map tiles.
          </Text>
        </View>
      )}
    </View>
  );
});

SafeMapView.displayName = 'SafeMapView';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  keyBanner: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15, 15, 26, 0.88)',
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  keyBannerText: {
    color: COLORS.warning,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export { Marker, Circle, Polyline, PROVIDER_GOOGLE };
export default SafeMapView;
