import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  Vibration,
  ScrollView,
} from 'react-native';
import SafeMapView, { Marker, Polyline } from '../components/SafeMapView';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS, DEMO_LOCATIONS } from '../constants';

const { width, height } = Dimensions.get('window');

const DESTINATION_PRESETS = [
  { name: 'Bandra West Promenade', lat: 19.0596, lng: 72.8295 },
  { name: 'Colaba Night Promenade', lat: 18.9220, lng: 72.8317 },
  { name: 'Marine Drive Coastal', lat: 18.9432, lng: 72.8230 },
  { name: 'Dharavi Transit Junction', lat: 19.0402, lng: 72.8508 },
];

export default function SafeRouteScreen({ navigation, route: navRoute }) {
  const { token } = useAuth();
  const mapRef = useRef(null);

  const [origin, setOrigin] = useState({
    name: 'Current Location',
    lat: navRoute?.params?.originLat || 18.9696,
    lng: navRoute?.params?.originLon || 72.8193,
  });

  const [destination, setDestination] = useState({
    name: 'Bandra West Promenade',
    lat: 19.0596,
    lng: 72.8295,
  });

  const [analyzedData, setAnalyzedData] = useState(null);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);

  // Initialize GPS origin and fetch routes
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const userOrig = {
            name: 'GPS Location',
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
          };
          setOrigin(userOrig);
          fetchRoutes(userOrig, destination);
        } else {
          fetchRoutes(origin, destination);
        }
      } catch {
        fetchRoutes(origin, destination);
      }
    })();
  }, []);

  const fetchRoutes = async (startPoint, endPoint) => {
    setLoading(true);
    setIsNavigating(false);
    setSimIndex(0);
    try {
      const res = await axios.post(
        API.routes.analyze,
        {
          origin_name: startPoint.name,
          destination_name: endPoint.name,
          origin_lat: startPoint.lat,
          origin_lng: startPoint.lng,
          dest_lat: endPoint.lat,
          dest_lng: endPoint.lng,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      if (res.data && res.data.routes && res.data.routes.length > 0) {
        setAnalyzedData(res.data);
        const recIndex = res.data.routes.findIndex((r) => r.is_recommended);
        setSelectedRouteIndex(recIndex >= 0 ? recIndex : 0);
        zoomToFit(res.data.routes[recIndex >= 0 ? recIndex : 0].waypoints);
      }
    } catch {
      // Offline fallback routes
      const fallbackRoutes = {
        origin: startPoint.name,
        destination: endPoint.name,
        routes: [
          {
            id: 'route_b',
            name: 'Route 1 (Safest Perimeter Route)',
            distance_km: 5.2,
            duration_min: 18,
            safety_score: 82.0,
            risk_level: 'LOW',
            is_recommended: true,
            recommendation_reason: 'Best safety/time trade-off: bypasses 2 high-density nighttime incident clusters.',
            waypoints: generateLinearWaypoints(startPoint, endPoint, 0.005),
          },
          {
            id: 'route_a',
            name: 'Route 2 (Direct Main Street)',
            distance_km: 4.6,
            duration_min: 15,
            safety_score: 61.0,
            risk_level: 'MODERATE',
            is_recommended: false,
            recommendation_reason: 'Shorter distance but traverses commercial areas with elevated theft reports.',
            waypoints: generateLinearWaypoints(startPoint, endPoint, 0.0),
          },
          {
            id: 'route_c',
            name: 'Route 3 (Commercial Avenue)',
            distance_km: 5.8,
            duration_min: 21,
            safety_score: 74.0,
            risk_level: 'LOW',
            is_recommended: false,
            recommendation_reason: 'High lighting coverage with moderate traffic density.',
            waypoints: generateLinearWaypoints(startPoint, endPoint, -0.004),
          },
        ],
      };
      setAnalyzedData(fallbackRoutes);
      setSelectedRouteIndex(0);
      zoomToFit(fallbackRoutes.routes[0].waypoints);
    } finally {
      setLoading(false);
    }
  };

  function generateLinearWaypoints(start, end, arcOffset) {
    const pts = [];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const arc = 4 * t * (1 - t) * arcOffset;
      pts.push({
        lat: start.lat + (end.lat - start.lat) * t + arc,
        lng: start.lng + (end.lng - start.lng) * t + arc,
      });
    }
    return pts;
  }

  const zoomToFit = (wpts) => {
    if (mapRef.current && wpts && wpts.length > 0) {
      const coords = wpts.map((w) => ({ latitude: w.lat, longitude: w.lng }));
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 120, right: 60, bottom: 280, left: 60 },
        animated: true,
      });
    }
  };

  // Turn-by-turn simulation loop
  useEffect(() => {
    let timer;
    const currentRoute = analyzedData?.routes?.[selectedRouteIndex];
    if (isNavigating && currentRoute?.waypoints?.length > 0) {
      timer = setInterval(() => {
        setSimIndex((prev) => {
          const next = prev + 1;
          if (next >= currentRoute.waypoints.length) {
            clearInterval(timer);
            setIsNavigating(false);
            Alert.alert('Destination Reached', 'You have safely arrived at your destination.');
            return prev;
          }
          // Vibration on high-hazard simulation point
          if (next % 4 === 0) {
            try {
              Vibration.vibrate(300);
            } catch {}
          }
          return next;
        });
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [isNavigating, analyzedData, selectedRouteIndex]);

  const activeRoute = analyzedData?.routes?.[selectedRouteIndex];

  const getScoreColor = (score) => {
    if (score >= 75) return COLORS.success;
    if (score >= 55) return COLORS.warning;
    return COLORS.danger;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── MAP VIEW ── */}
      <SafeMapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: origin.lat,
          longitude: origin.lng,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
      >
        {/* Origin Marker */}
        <Marker coordinate={{ latitude: origin.lat, longitude: origin.lng }} title={origin.name}>
          <View style={[styles.endpointPin, { backgroundColor: COLORS.primary }]}>
            <Ionicons name="radio-button-on" size={16} color="#fff" />
          </View>
        </Marker>

        {/* Destination Marker */}
        <Marker
          coordinate={{ latitude: destination.lat, longitude: destination.lng }}
          title={destination.name}
        >
          <View style={[styles.endpointPin, { backgroundColor: COLORS.secondary }]}>
            <Ionicons name="flag" size={16} color="#fff" />
          </View>
        </Marker>

        {/* Polylines for Routes */}
        {analyzedData?.routes?.map((r, idx) => {
          const isSelected = idx === selectedRouteIndex;
          const coords = r.waypoints.map((w) => ({ latitude: w.lat, longitude: w.lng }));
          return (
            <Polyline
              key={`route-${idx}`}
              coordinates={coords}
              strokeColor={
                isSelected
                  ? r.safety_score >= 75
                    ? COLORS.success
                    : COLORS.primary
                  : 'rgba(156, 163, 175, 0.45)'
              }
              strokeWidth={isSelected ? 6 : 3}
              lineDashPattern={isSelected ? null : [4, 4]}
            />
          );
        })}

        {/* Simulated moving traveler */}
        {isNavigating && activeRoute?.waypoints?.[simIndex] && (
          <Marker
            coordinate={{
              latitude: activeRoute.waypoints[simIndex].lat,
              longitude: activeRoute.waypoints[simIndex].lng,
            }}
            title="Current Progress"
          >
            <View style={styles.simTraveler}>
              <Ionicons name="navigate" size={18} color="#fff" />
            </View>
          </Marker>
        )}
      </SafeMapView>

      {/* ── TOP DESTINATION SELECTOR BAR ── */}
      <View style={styles.topCard}>
        <View style={styles.topCardRow}>
          <Ionicons name="location" size={18} color={COLORS.primary} style={{ marginRight: 8 }} />
          <Text style={styles.topCardLabel} numberOfLines={1}>From: {origin.name}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.topCardRow}>
          <Ionicons name="flag" size={18} color={COLORS.secondary} style={{ marginRight: 8 }} />
          <Text style={styles.topCardLabel} numberOfLines={1}>To: {destination.name}</Text>
          <TouchableOpacity
            style={styles.changeDestBtn}
            onPress={() => {
              const nextIdx = (DESTINATION_PRESETS.findIndex((d) => d.name === destination.name) + 1) % DESTINATION_PRESETS.length;
              const nextDest = DESTINATION_PRESETS[nextIdx];
              setDestination(nextDest);
              fetchRoutes(origin, nextDest);
            }}
          >
            <Text style={styles.changeDestText}>Change</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── BOTTOM ROUTE CARDS CAROUSEL ── */}
      <View style={styles.bottomSheet}>
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={COLORS.primary} size="large" />
            <Text style={styles.loadingText}>Analyzing Route Safety Scores & Incident Density...</Text>
          </View>
        ) : (
          <>
            <View style={styles.bottomHeaderRow}>
              <Text style={styles.bottomSheetTitle}>Available Route Alternatives</Text>
              <TouchableOpacity
                style={[styles.simBtn, isNavigating && styles.simBtnActive]}
                onPress={() => setIsNavigating(!isNavigating)}
              >
                <Ionicons
                  name={isNavigating ? 'pause' : 'play'}
                  size={14}
                  color="#fff"
                  style={{ marginRight: 4 }}
                />
                <Text style={styles.simBtnText}>{isNavigating ? 'Pause' : 'Simulate'}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.routesScroll}>
              {analyzedData?.routes?.map((r, idx) => {
                const isSelected = idx === selectedRouteIndex;
                const scoreColor = getScoreColor(r.safety_score);
                return (
                  <TouchableOpacity
                    key={`card-${idx}`}
                    style={[styles.routeCard, isSelected && styles.routeCardSelected]}
                    onPress={() => {
                      setSelectedRouteIndex(idx);
                      zoomToFit(r.waypoints);
                    }}
                    activeOpacity={0.85}
                  >
                    {r.is_recommended && (
                      <View style={styles.recTag}>
                        <Ionicons name="checkmark-circle" size={12} color="#fff" style={{ marginRight: 4 }} />
                        <Text style={styles.recTagText}>SAFEST ROUTE</Text>
                      </View>
                    )}

                    <Text style={styles.routeName}>{r.name}</Text>

                    <View style={styles.metricRow}>
                      <Text style={styles.distDurationText}>
                        {r.distance_km} km • {r.duration_min} min
                      </Text>
                    </View>

                    <View style={styles.scoreRow}>
                      <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
                        <Text style={[styles.scoreBadgeText, { color: scoreColor }]}>
                          Safety {Math.round(r.safety_score)}/100
                        </Text>
                      </View>
                      <Text style={[styles.riskLabel, { color: scoreColor }]}>{r.risk_level} RISK</Text>
                    </View>

                    {r.recommendation_reason && (
                      <Text style={styles.reasonText} numberOfLines={2}>
                        {r.recommendation_reason}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  endpointPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#fff',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  simTraveler: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.danger,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#fff',
    borderWidth: 2,
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  topCard: {
    position: 'absolute',
    top: 54,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(26, 26, 46, 0.95)',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 10,
  },
  topCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topCardLabel: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 8,
  },
  changeDestBtn: {
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  changeDestText: {
    color: '#D8B4FE',
    fontSize: 11,
    fontWeight: '700',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 15, 26, 0.96)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    zIndex: 10,
  },
  bottomHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  bottomSheetTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  simBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  simBtnActive: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  simBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  routesScroll: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  routeCard: {
    width: width * 0.72,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
  },
  routeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#202038',
  },
  recTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  recTagText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  routeName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  metricRow: {
    marginBottom: 8,
  },
  distDurationText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scoreBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  riskLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  reasonText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  loadingBox: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 12,
  },
});
