import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../constants';

/**
 * Web fallback for react-native-maps using an embedded Google Maps view
 * so the map section never renders blank when running `expo start --web`.
 */
const SafeMapView = forwardRef(({ style, initialRegion, ...props }, ref) => {
  const [region, setRegion] = useState(
    initialRegion || { latitude: 18.9696, longitude: 72.8193 }
  );

  useImperativeHandle(ref, () => ({
    animateToRegion: (nextRegion) => {
      if (nextRegion?.latitude && nextRegion?.longitude) {
        setRegion(nextRegion);
      }
    },
    fitToCoordinates: (coords) => {
      if (Array.isArray(coords) && coords.length > 0) {
        setRegion({
          latitude: coords[0].latitude,
          longitude: coords[0].longitude,
        });
      }
    },
  }));

  const lat = region?.latitude ?? 18.9696;
  const lon = region?.longitude ?? 72.8193;
  const mapTypeParam = props.mapType === 'hybrid' ? '&t=k' : '';
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lon}&z=14${mapTypeParam}&output=embed`;

  return (
    <View style={[styles.wrapper, style]}>
      <iframe
        title="SafeSphere Google Map"
        src={embedUrl}
        style={{
          width: '100%',
          height: '100%',
          border: 0,
        }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </View>
  );
});

SafeMapView.displayName = 'SafeMapView';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: COLORS.darker,
    overflow: 'hidden',
  },
});

export const Marker = () => null;
export const Circle = () => null;
export const Polyline = () => null;
export const PROVIDER_GOOGLE = 'google';
export default SafeMapView;
