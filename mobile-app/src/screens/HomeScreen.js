import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS, DEMO_LOCATIONS } from '../constants';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { user, token } = useAuth();
  const [currentLocationName, setCurrentLocationName] = useState('Mumbai');
  const [coords, setCoords] = useState({ latitude: 18.9696, longitude: 72.8193 });
  const [safetyScore, setSafetyScore] = useState(78);
  const [riskLevel, setRiskLevel] = useState('LOW RISK');
  const [riskAdvice, setRiskAdvice] = useState(
    'You are currently in an area with relatively low historical incident risk.'
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState('mumbai_central');

  const [recentAlerts, setRecentAlerts] = useState([
    {
      id: 1,
      title: 'Geofence Advisory',
      message: 'Entering elevated historical crime activity zone near transit hub.',
      severity: 'HIGH',
      time: '12m ago',
    },
    {
      id: 2,
      title: 'Night Curfew Advisory',
      message: 'Increased caution advised after 10:00 PM on pedestrian routes.',
      severity: 'MEDIUM',
      time: '1h ago',
    },
  ]);

  const [nearbyIncidents, setNearbyIncidents] = useState([
    { id: 1, type: 'Theft / Snatching', dist: '0.3 km', time: 'Yesterday 10:30 PM', severity: 'MEDIUM' },
    { id: 2, type: 'Harassment Report', dist: '0.8 km', time: '3 days ago', severity: 'HIGH' },
    { id: 3, type: 'Poor Lighting Hazard', dist: '1.1 km', time: '5 days ago', severity: 'LOW' },
  ]);

  // Determine Greeting based on hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Fetch AI Risk Data for current location
  const fetchRiskForCoords = useCallback(
    async (lat, lon) => {
      setLoading(true);
      try {
        const res = await axios.post(
          API.risk.predict,
          { latitude: lat, longitude: lon },
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        if (res.data) {
          const sScore =
            res.data.safety_score !== undefined
              ? res.data.safety_score
              : Math.round(100 - res.data.risk_score);
          setSafetyScore(Math.round(sScore));
          setRiskLevel(`${res.data.risk_level} RISK`);

          if (res.data.explanations && res.data.explanations.length > 0) {
            setRiskAdvice(res.data.explanations[0].description);
          } else {
            setRiskAdvice(
              res.data.risk_score > 50
                ? 'Higher historical incident frequency detected in this vicinity.'
                : 'You are currently in an area with relatively low historical incident risk.'
            );
          }
        }
      } catch (e) {
        // Fallback calculation for demo mode
        const demo = DEMO_LOCATIONS.find((d) => Math.abs(d.lat - lat) < 0.01 && Math.abs(d.lon - lon) < 0.01);
        if (demo) {
          setSafetyScore(demo.baseScore);
          setRiskLevel(`${demo.riskLevel} RISK`);
          setRiskAdvice(
            demo.baseScore >= 75
              ? 'You are currently in an area with relatively low historical incident risk.'
              : demo.baseScore >= 50
              ? 'Moderate incident density detected. Standard vigilance advised.'
              : 'Elevated historical crime frequency recorded in this zone.'
          );
        } else {
          setSafetyScore(78);
          setRiskLevel('LOW RISK');
          setRiskAdvice('You are currently in an area with relatively low historical incident risk.');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  // Fetch real alerts from backend if available
  const fetchAlerts = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get(API.alerts.list, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data && res.data.length > 0) {
        setRecentAlerts(
          res.data.slice(0, 3).map((a) => ({
            id: a.id,
            title: a.alert_type.replace(/_/g, ' '),
            message: a.message,
            severity: a.severity,
            time: 'Recently',
          }))
        );
      }
    } catch {
      /* retain fallback alerts */
    }
  }, [token]);

  // Obtain GPS Location on mount
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
          setCurrentLocationName('Current GPS Location');
          fetchRiskForCoords(loc.coords.latitude, loc.coords.longitude);
        } else {
          fetchRiskForCoords(18.9696, 72.8193);
        }
      } catch {
        fetchRiskForCoords(18.9696, 72.8193);
      }
      fetchAlerts();
    })();
  }, [fetchRiskForCoords, fetchAlerts]);

  // Handle Demo Location Switcher
  const handleSelectDemoLocation = (loc) => {
    setSelectedDemo(loc.id);
    setCoords({ latitude: loc.lat, longitude: loc.lon });
    setCurrentLocationName(loc.name);
    fetchRiskForCoords(loc.lat, loc.lon);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRiskForCoords(coords.latitude, coords.longitude);
    fetchAlerts();
  };

  const getScoreColor = () => {
    if (safetyScore >= 75) return COLORS.success;
    if (safetyScore >= 50) return COLORS.warning;
    return COLORS.danger;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* ── HEADER BAR ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name || 'SafeSphere User'}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.profileBadge}>
            <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.profileGradient}>
              <Text style={styles.profileAvatarText}>{(user?.name?.[0] || 'S').toUpperCase()}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* ── LOCATION SELECTOR / DEMO STRIP ── */}
        <View style={styles.locationStrip}>
          <Ionicons name="location-sharp" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
          <Text style={styles.locationTitle} numberOfLines={1}>{currentLocationName}</Text>
          <TouchableOpacity
            style={styles.demoBadge}
            onPress={() => {
              const nextIdx = (DEMO_LOCATIONS.findIndex((d) => d.id === selectedDemo) + 1) % DEMO_LOCATIONS.length;
              handleSelectDemoLocation(DEMO_LOCATIONS[nextIdx]);
            }}
          >
            <Ionicons name="swap-horizontal" size={13} color="#fff" style={{ marginRight: 4 }} />
            <Text style={styles.demoBadgeText}>Demo Switch</Text>
          </TouchableOpacity>
        </View>

        {/* ── MAIN SAFETY SCORE CARD ── */}
        <View style={styles.scoreCard}>
          <LinearGradient colors={['#1F1F35', '#161626']} style={styles.scoreCardGradient}>
            <View style={styles.scoreHeaderRow}>
              <Text style={styles.scoreHeaderLabel}>SAFETY SCORE</Text>
              <View style={styles.aiBadge}>
                <Ionicons name="hardware-chip" size={12} color="#A78BFA" style={{ marginRight: 4 }} />
                <Text style={styles.aiBadgeText}>AI v1.0</Text>
              </View>
            </View>

            <View style={styles.scoreGaugeRow}>
              <Text style={[styles.scoreBigText, { color: getScoreColor() }]}>
                {loading ? '--' : safetyScore}
              </Text>
              <Text style={styles.scoreMaxText}>/100</Text>
            </View>

            <View style={[styles.riskLevelBadge, { borderColor: getScoreColor() }]}>
              <Ionicons
                name={safetyScore >= 75 ? 'shield-checkmark' : safetyScore >= 50 ? 'alert-circle' : 'warning'}
                size={15}
                color={getScoreColor()}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.riskLevelText, { color: getScoreColor() }]}>
                {loading ? 'ANALYZING...' : riskLevel}
              </Text>
            </View>

            <Text style={styles.riskExplanationText}>{riskAdvice}</Text>

            {/* Disclaimer per requirement */}
            <Text style={styles.disclaimerText}>
              * Predictions are estimates based on historical incident density & temporal ML models. SafeSphere does not guarantee absolute safety.
            </Text>
          </LinearGradient>
        </View>

        {/* ── ACTION BUTTONS ROW ── */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.ctaBtnPrimary}
            onPress={() =>
              navigation.navigate('RiskAnalysis', {
                lat: coords.latitude,
                lon: coords.longitude,
                locationName: currentLocationName,
              })
            }
            activeOpacity={0.85}
          >
            <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.ctaBtnInner}>
              <Ionicons name="analytics" size={18} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.ctaBtnText}>Check Current Risk</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.ctaBtnSecondary}
            onPress={() =>
              navigation.navigate('Route', {
                originLat: coords.latitude,
                originLon: coords.longitude,
              })
            }
            activeOpacity={0.85}
          >
            <View style={styles.ctaBtnSecondaryInner}>
              <Ionicons name="navigate" size={18} color={COLORS.success} style={{ marginRight: 6 }} />
              <Text style={[styles.ctaBtnText, { color: COLORS.text }]}>Plan Safe Route</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── PROMINENT EMERGENCY SOS BUTTON ── */}
        <TouchableOpacity
          style={styles.emergencyBanner}
          onPress={() => navigation.navigate('SOS', { autoTrigger: false })}
          activeOpacity={0.85}
        >
          <LinearGradient colors={['#EF4444', '#B91C1C']} style={styles.emergencyGradient}>
            <Ionicons name="alert-circle" size={32} color="#fff" style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencyTitle}>🚨 EMERGENCY SOS</Text>
              <Text style={styles.emergencySubtitle}>
                Tap to broadcast distress alert & GPS coordinates
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        {/* ── RECENT ALERTS SECTION ── */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Recent Safety Alerts</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Alerts')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentAlerts.map((alert) => (
            <View key={alert.id} style={styles.alertCard}>
              <View
                style={[
                  styles.alertIconPill,
                  {
                    backgroundColor:
                      alert.severity === 'HIGH'
                        ? 'rgba(239, 68, 68, 0.2)'
                        : 'rgba(245, 158, 11, 0.2)',
                  },
                ]}
              >
                <Ionicons
                  name={alert.severity === 'HIGH' ? 'warning' : 'alert-circle'}
                  size={16}
                  color={alert.severity === 'HIGH' ? COLORS.danger : COLORS.warning}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={styles.alertTitleRow}>
                  <Text style={styles.alertTitleText}>{alert.title}</Text>
                  <Text style={styles.alertTimeText}>{alert.time}</Text>
                </View>
                <Text style={styles.alertMessageText} numberOfLines={2}>{alert.message}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── NEARBY INCIDENTS SECTION ── */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Nearby Incidents</Text>
            <TouchableOpacity onPress={() => navigation.navigate('IncidentReport')}>
              <Text style={styles.reportActionText}>+ Report</Text>
            </TouchableOpacity>
          </View>

          {nearbyIncidents.map((incident) => (
            <View key={incident.id} style={styles.incidentRowCard}>
              <View style={styles.incidentLeft}>
                <Ionicons name="pin" size={16} color={COLORS.primary} style={{ marginRight: 8 }} />
                <View>
                  <Text style={styles.incidentTypeText}>{incident.type}</Text>
                  <Text style={styles.incidentMetaText}>{incident.time} • {incident.dist}</Text>
                </View>
              </View>
              <View
                style={[
                  styles.severityBadge,
                  {
                    borderColor:
                      incident.severity === 'HIGH'
                        ? COLORS.danger
                        : incident.severity === 'MEDIUM'
                        ? COLORS.warning
                        : COLORS.success,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.severityText,
                    {
                      color:
                        incident.severity === 'HIGH'
                          ? COLORS.danger
                          : incident.severity === 'MEDIUM'
                          ? COLORS.warning
                          : COLORS.success,
                    },
                  ]}
                >
                  {incident.severity}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Bottom spacing for bottom tabs */}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greetingText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  profileBadge: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  profileGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  locationStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  locationTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  demoBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  scoreCard: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  scoreCardGradient: {
    padding: 24,
    alignItems: 'center',
  },
  scoreHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
  },
  scoreHeaderLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  aiBadgeText: {
    color: '#D8B4FE',
    fontSize: 11,
    fontWeight: '700',
  },
  scoreGaugeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 4,
  },
  scoreBigText: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: -1,
  },
  scoreMaxText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  riskLevelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  riskLevelText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  riskExplanationText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 4,
    paddingHorizontal: 10,
  },
  disclaimerText: {
    color: '#6B7280',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 14,
  },
  ctaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  ctaBtnPrimary: {
    flex: 1,
    marginRight: 8,
    borderRadius: 14,
    overflow: 'hidden',
  },
  ctaBtnInner: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  ctaBtnSecondary: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.card,
    overflow: 'hidden',
  },
  ctaBtnSecondaryInner: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  ctaBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  emergencyBanner: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  emergencyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  emergencyTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  emergencySubtitle: {
    color: '#FEE2E2',
    fontSize: 12,
    marginTop: 2,
  },
  sectionContainer: {
    marginBottom: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAllText: {
    color: COLORS.primaryLight,
    fontSize: 13,
    fontWeight: '600',
  },
  reportActionText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: '700',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  alertIconPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTitleText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  alertTimeText: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  alertMessageText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  incidentRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  incidentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  incidentTypeText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  incidentMetaText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  severityBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
