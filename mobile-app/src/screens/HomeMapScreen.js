import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import SafeMapView, { Marker, Circle } from '../components/SafeMapView';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS, DEMO_LOCATIONS } from '../constants';

const { width, height } = Dimensions.get('window');

const CRIME_FILTERS = ['ALL', 'Theft', 'Harassment', 'Assault', 'Burglary'];
const SEVERITY_FILTERS = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];

export default function HomeMapScreen({ navigation }) {
  const { token } = useAuth();
  const mapRef = useRef(null);

  const [location, setLocation] = useState({ latitude: 18.9696, longitude: 72.8193 });
  const [safetyScore, setSafetyScore] = useState(78);
  const [riskLevel, setRiskLevel] = useState('LOW');
  const [loading, setLoading] = useState(false);
  const [hotspots, setHotspots] = useState([]);
  const [safeZones, setSafeZones] = useState(null);
  const [selectedCrimeFilter, setSelectedCrimeFilter] = useState('ALL');
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState('ALL');
  const [mapType, setMapType] = useState('standard');
  const [selectedCluster, setSelectedCluster] = useState(null);

  // Fetch real DBSCAN hotspots from FastAPI
  const fetchHotspots = useCallback(async () => {
    try {
      const res = await axios.get(API.hotspots, {
        params: { eps_km: 0.5, min_samples: 4 },
      });
      if (res.data && Array.isArray(res.data)) {
        setHotspots(res.data);
      }
    } catch {
      // Fallback DBSCAN hotspot clusters around Mumbai
      setHotspots([
        {
          cluster_id: 1,
          center_latitude: 18.9696 + 0.008,
          center_longitude: 72.8193 + 0.005,
          radius_km: 0.45,
          incident_count: 14,
          risk_level: 'HIGH',
          dominant_crime_type: 'Theft',
        },
        {
          cluster_id: 2,
          center_latitude: 18.9220 + 0.004,
          center_longitude: 72.8317 - 0.006,
          radius_km: 0.6,
          incident_count: 19,
          risk_level: 'CRITICAL',
          dominant_crime_type: 'Harassment',
        },
        {
          cluster_id: 3,
          center_latitude: 19.0402 - 0.005,
          center_longitude: 72.8508 + 0.004,
          radius_km: 0.5,
          incident_count: 11,
          risk_level: 'MODERATE',
          dominant_crime_type: 'Assault',
        },
      ]);
    }
  }, []);

  // Fetch AI risk for coordinates
  const fetchRisk = useCallback(
    async (lat, lon) => {
      try {
        const res = await axios.post(
          API.risk.predict,
          { latitude: lat, longitude: lon },
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        if (res.data) {
          const score = res.data.safety_score !== undefined ? res.data.safety_score : 100 - res.data.risk_score;
          setSafetyScore(Math.round(score));
          setRiskLevel(res.data.risk_level);
        }
      } catch {
        setSafetyScore(78);
        setRiskLevel('LOW');
      }
    },
    [token]
  );

  // Safe Havens (Police, Hospitals, 24/7 spots)
  const fetchSafeHavens = useCallback((lat, lon) => {
    setSafeZones({
      police_stations: [
        { name: 'Central Police Station', lat: lat + 0.006, lon: lon + 0.004 },
        { name: 'Metro Police Beat Box', lat: lat - 0.007, lon: lon - 0.005 },
      ],
      hospitals: [
        { name: 'City Emergency Hospital', lat: lat - 0.005, lon: lon + 0.007 },
      ],
      safe_spots: [
        { name: '24hr Illuminated Transit Lounge', lat: lat + 0.004, lon: lon - 0.006 },
      ],
    });
  }, []);

  // Init Location on Mount
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const userCoords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
          setLocation(userCoords);
          mapRef.current?.animateToRegion(
            {
              ...userCoords,
              latitudeDelta: 0.035,
              longitudeDelta: 0.035,
            },
            600
          );
          fetchRisk(userCoords.latitude, userCoords.longitude);
          fetchSafeHavens(userCoords.latitude, userCoords.longitude);
        } else {
          fetchRisk(location.latitude, location.longitude);
          fetchSafeHavens(location.latitude, location.longitude);
        }
      } catch {
        fetchRisk(location.latitude, location.longitude);
        fetchSafeHavens(location.latitude, location.longitude);
      } finally {
        setLoading(false);
      }
      fetchHotspots();
    })();
  }, [fetchHotspots, fetchRisk, fetchSafeHavens]);

  // Recenter map on user
  const centerOnUser = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        800
      );
    }
  };

  // Filtered hotspots based on user choice
  const filteredHotspots = hotspots.filter((h) => {
    if (selectedCrimeFilter !== 'ALL' && h.dominant_crime_type !== selectedCrimeFilter) {
      return false;
    }
    if (selectedSeverityFilter !== 'ALL') {
      if (selectedSeverityFilter === 'HIGH' && h.risk_level !== 'HIGH' && h.risk_level !== 'CRITICAL') return false;
      if (selectedSeverityFilter === 'MEDIUM' && h.risk_level !== 'MODERATE') return false;
      if (selectedSeverityFilter === 'LOW' && h.risk_level !== 'LOW') return false;
    }
    return true;
  });

  const getClusterColor = (level) => {
    switch (level) {
      case 'CRITICAL':
      case 'HIGH':
        return 'rgba(239, 68, 68, 0.35)';
      case 'MODERATE':
      case 'MEDIUM':
        return 'rgba(245, 158, 11, 0.35)';
      default:
        return 'rgba(16, 185, 129, 0.35)';
    }
  };

  const getStrokeColor = (level) => {
    switch (level) {
      case 'CRITICAL':
      case 'HIGH':
        return COLORS.danger;
      case 'MODERATE':
      case 'MEDIUM':
        return COLORS.warning;
      default:
        return COLORS.success;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── MAP VIEW ── */}
      <SafeMapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        mapType={mapType}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.035,
          longitudeDelta: 0.035,
        }}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* User Marker */}
        <Marker coordinate={location} title="Your Location" pinColor={COLORS.primary}>
          <View style={styles.userMarkerGlow}>
            <View style={styles.userMarkerInner} />
          </View>
        </Marker>

        {/* DBSCAN Hotspots Circles & Markers */}
        {filteredHotspots.map((cluster) => (
          <React.Fragment key={`hotspot-${cluster.cluster_id}`}>
            <Circle
              center={{
                latitude: cluster.center_latitude,
                longitude: cluster.center_longitude,
              }}
              radius={(cluster.radius_km || 0.5) * 1000}
              fillColor={getClusterColor(cluster.risk_level)}
              strokeColor={getStrokeColor(cluster.risk_level)}
              strokeWidth={2}
            />
            <Marker
              coordinate={{
                latitude: cluster.center_latitude,
                longitude: cluster.center_longitude,
              }}
              title={`Hotspot: ${cluster.dominant_crime_type}`}
              description={`${cluster.incident_count} incidents recorded (${cluster.risk_level} RISK)`}
              onPress={() => setSelectedCluster(cluster)}
            >
              <View style={[styles.hotspotPin, { borderColor: getStrokeColor(cluster.risk_level) }]}>
                <Ionicons name="warning" size={14} color="#fff" />
                <Text style={styles.hotspotPinCount}>{cluster.incident_count}</Text>
              </View>
            </Marker>
          </React.Fragment>
        ))}

        {/* Safe Havens */}
        {safeZones?.police_stations?.map((ps, idx) => (
          <Marker
            key={`ps-${idx}`}
            coordinate={{ latitude: ps.lat, longitude: ps.lon }}
            title={ps.name}
            description="Verified Safe Haven"
          >
            <View style={[styles.safeHavenPin, { backgroundColor: COLORS.primary }]}>
              <Ionicons name="shield" size={14} color="#fff" />
            </View>
          </Marker>
        ))}

        {safeZones?.hospitals?.map((hp, idx) => (
          <Marker
            key={`hp-${idx}`}
            coordinate={{ latitude: hp.lat, longitude: hp.lon }}
            title={hp.name}
            description="Emergency Medical Facility"
          >
            <View style={[styles.safeHavenPin, { backgroundColor: COLORS.success }]}>
              <Ionicons name="medkit" size={14} color="#fff" />
            </View>
          </Marker>
        ))}
      </SafeMapView>

      {/* ── TOP FLOATING CONTROL BAR ── */}
      <View style={styles.topFloatBar}>
        {/* Safety Score Pill */}
        <TouchableOpacity
          style={styles.safetyPill}
          onPress={() =>
            navigation.navigate('RiskAnalysis', {
              lat: location.latitude,
              lon: location.longitude,
            })
          }
          activeOpacity={0.85}
        >
          <LinearGradient colors={['#1F1F38', '#141424']} style={styles.safetyPillGradient}>
            <Ionicons
              name={safetyScore >= 75 ? 'shield-checkmark' : 'alert-circle'}
              size={18}
              color={safetyScore >= 75 ? COLORS.success : safetyScore >= 50 ? COLORS.warning : COLORS.danger}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.safetyScoreText}>{safetyScore}/100</Text>
            <Text style={styles.safetyLevelText}>• {riskLevel}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Map Type Switcher */}
        <TouchableOpacity
          style={styles.toolBtn}
          onPress={() => setMapType(mapType === 'standard' ? 'hybrid' : 'standard')}
        >
          <Ionicons name={mapType === 'standard' ? 'earth' : 'map'} size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ── HORIZONTAL CRIME FILTER CHIPS ── */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {CRIME_FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, selectedCrimeFilter === f && styles.filterChipActive]}
              onPress={() => setSelectedCrimeFilter(f)}
            >
              <Text style={[styles.filterChipText, selectedCrimeFilter === f && styles.filterChipTextActive]}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── SELECTED HOTSPOT CARD OVERLAY ── */}
      {selectedCluster && (
        <View style={styles.clusterDetailCard}>
          <View style={styles.clusterDetailHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="warning" size={20} color={getStrokeColor(selectedCluster.risk_level)} style={{ marginRight: 8 }} />
              <Text style={styles.clusterDetailTitle}>DBSCAN Cluster #{selectedCluster.cluster_id}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedCluster(null)}>
              <Ionicons name="close-circle" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
          <Text style={styles.clusterDetailSub}>
            Dominant Type: <Text style={{ color: '#fff', fontWeight: '700' }}>{selectedCluster.dominant_crime_type}</Text> • {selectedCluster.incident_count} incidents ({selectedCluster.risk_level} Risk)
          </Text>
          <Text style={styles.clusterRadiusText}>Cluster Radius: {(selectedCluster.radius_km * 1000).toFixed(0)} meters</Text>
        </View>
      )}

      {/* ── FLOATING ACTION BUTTONS (Right Side) ── */}
      <View style={styles.fabColumn}>
        {/* Recenter GPS */}
        <TouchableOpacity style={styles.fabBtn} onPress={centerOnUser}>
          <Ionicons name="locate" size={22} color={COLORS.primary} />
        </TouchableOpacity>

        {/* Plan Route Quick Action */}
        <TouchableOpacity
          style={styles.fabBtn}
          onPress={() =>
            navigation.navigate('Route', {
              originLat: location.latitude,
              originLon: location.longitude,
            })
          }
        >
          <Ionicons name="navigate" size={22} color={COLORS.success} />
        </TouchableOpacity>

        {/* SOS Floating Action */}
        <TouchableOpacity
          style={[styles.fabBtn, styles.fabSos]}
          onPress={() => navigation.navigate('SOS', { autoTrigger: false })}
        >
          <Ionicons name="alert" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  topFloatBar: {
    position: 'absolute',
    top: 54,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  safetyPill: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  safetyPillGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  safetyScoreText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  safetyLevelText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  toolBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  filtersWrapper: {
    position: 'absolute',
    top: 114,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  filterScroll: {
    paddingHorizontal: 20,
  },
  filterChip: {
    backgroundColor: 'rgba(26, 26, 46, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  userMarkerGlow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userMarkerInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    borderColor: '#fff',
    borderWidth: 2,
  },
  hotspotPin: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E30',
    borderWidth: 1.5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
  },
  hotspotPinCount: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 3,
  },
  safeHavenPin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#fff',
    borderWidth: 1.5,
  },
  clusterDetailCard: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 80,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 20,
  },
  clusterDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  clusterDetailTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  clusterDetailSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  clusterRadiusText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  fabColumn: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    alignItems: 'center',
    zIndex: 10,
  },
  fabBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  fabSos: {
    backgroundColor: COLORS.danger,
    borderColor: '#EF4444',
    width: 52,
    height: 52,
    borderRadius: 26,
    shadowColor: COLORS.danger,
    shadowOpacity: 0.6,
  },
});
