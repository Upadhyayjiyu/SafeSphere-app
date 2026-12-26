import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS, DEMO_LOCATIONS } from '../constants';

const { width } = Dimensions.get('window');

export default function RiskAnalysisScreen({ navigation, route: navRoute }) {
  const { token } = useAuth();
  const initLat = navRoute?.params?.lat || 18.9696;
  const initLon = navRoute?.params?.lon || 72.8193;
  const locationName = navRoute?.params?.locationName || 'Current Analyzed Location';

  const [lat, setLat] = useState(initLat);
  const [lon, setLon] = useState(initLon);
  const [riskData, setRiskData] = useState(null);
  const [timeSeries, setTimeSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRiskAnalysis(lat, lon);
  }, [lat, lon]);

  const fetchRiskAnalysis = async (targetLat, targetLon) => {
    setLoading(true);
    try {
      // 1. Fetch Location Risk & Explainable AI breakdown
      const riskRes = await axios.post(
        API.risk.predict,
        { latitude: targetLat, longitude: targetLon },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setRiskData(riskRes.data);

      // 2. Fetch 24-Hour Time Series Risk Curve
      const tsRes = await axios.get(API.risk.timeSeries, {
        params: { lat: targetLat, lng: targetLon },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (tsRes.data && tsRes.data.hourly_forecast) {
        setTimeSeries(tsRes.data.hourly_forecast);
      }
    } catch {
      // Fallback data for offline testing
      setRiskData({
        risk_score: 22,
        safety_score: 78,
        risk_level: 'LOW',
        model_version: '1.0.0-GradientBoosting',
        nearby_incident_count_500m: 2,
        nearby_incident_count_1km: 6,
        explanations: [
          {
            factor: 'Low Nearby Incident Density',
            impact: '-',
            weight_pct: 38.0,
            description: 'Only 2 verified incidents recorded within 500m radius in past 90 days.',
          },
          {
            factor: 'Daylight Operating Hours',
            impact: '-',
            weight_pct: 26.0,
            description: 'Current daytime window is associated with lower historical crime frequency.',
          },
          {
            factor: 'Transit Node Proximity',
            impact: '+',
            weight_pct: 16.0,
            description: 'High foot-traffic node slightly elevates opportunistic minor pickpocketing risk.',
          },
        ],
      });

      // 24h Hourly mock curve
      const mockCurve = [
        { hour: 0, formatted_time: '12 AM', risk_score: 65, risk_level: 'HIGH' },
        { hour: 3, formatted_time: '3 AM', risk_score: 78, risk_level: 'HIGH' },
        { hour: 6, formatted_time: '6 AM', risk_score: 25, risk_level: 'LOW' },
        { hour: 9, formatted_time: '9 AM', risk_score: 28, risk_level: 'LOW' },
        { hour: 12, formatted_time: '12 PM', risk_score: 35, risk_level: 'MODERATE' },
        { hour: 15, formatted_time: '3 PM', risk_score: 32, risk_level: 'LOW' },
        { hour: 18, formatted_time: '6 PM', risk_score: 45, risk_level: 'MODERATE' },
        { hour: 21, formatted_time: '9 PM', risk_score: 62, risk_level: 'HIGH' },
      ];
      setTimeSeries(mockCurve);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'LOW':
        return COLORS.success;
      case 'MODERATE':
      case 'MEDIUM':
        return COLORS.warning;
      case 'HIGH':
      case 'CRITICAL':
        return COLORS.danger;
      default:
        return COLORS.primary;
    }
  };

  const sScore =
    riskData && riskData.safety_score !== undefined
      ? riskData.safety_score
      : riskData
      ? 100 - riskData.risk_score
      : 78;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Risk Analysis</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Location Subtitle Card */}
        <View style={styles.locationHeaderCard}>
          <Ionicons name="compass-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
          <Text style={styles.locationHeaderText} numberOfLines={1}>{locationName}</Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={COLORS.primary} size="large" />
            <Text style={styles.loadingText}>Evaluating Scikit-Learn Predictive Model...</Text>
          </View>
        ) : (
          <>
            {/* SCORE CARD */}
            <View style={styles.scoreContainer}>
              <LinearGradient colors={['#1F1F35', '#161626']} style={styles.scoreGradient}>
                <Text style={styles.scoreTitleLabel}>SAFETY SCORE</Text>

                <View style={styles.scoreGaugeRow}>
                  <Text style={[styles.scoreBigText, { color: getRiskColor(riskData?.risk_level) }]}>
                    {Math.round(sScore)}
                  </Text>
                  <Text style={styles.scoreMaxText}>/100</Text>
                </View>

                <View style={[styles.badge, { borderColor: getRiskColor(riskData?.risk_level) }]}>
                  <Ionicons
                    name={sScore >= 75 ? 'shield-checkmark' : 'alert-circle'}
                    size={14}
                    color={getRiskColor(riskData?.risk_level)}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.badgeText, { color: getRiskColor(riskData?.risk_level) }]}>
                    {riskData?.risk_level} RISK LEVEL
                  </Text>
                </View>

                <View style={styles.statsMetricsRow}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricValue}>{riskData?.nearby_incident_count_500m ?? 0}</Text>
                    <Text style={styles.metricLabel}>Incidents (500m)</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Text style={styles.metricValue}>{riskData?.nearby_incident_count_1km ?? 0}</Text>
                    <Text style={styles.metricLabel}>Incidents (1km)</Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricItem}>
                    <Text style={styles.metricValue}>ML v1.0</Text>
                    <Text style={styles.metricLabel}>Model Engine</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>

            {/* ── EXPLAINABLE AI BREAKDOWN (XAI) ── */}
            <Text style={styles.sectionHeader}>Why this prediction? (Explainable AI)</Text>
            <Text style={styles.sectionSub}>Feature contribution attribution based on model factors:</Text>

            {riskData?.explanations?.map((exp, index) => (
              <View key={index} style={styles.xaiCard}>
                <View style={styles.xaiHeaderRow}>
                  <View
                    style={[
                      styles.impactIconBg,
                      {
                        backgroundColor:
                          exp.impact === '+' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      },
                    ]}
                  >
                    <Ionicons
                      name={exp.impact === '+' ? 'trending-up' : 'trending-down'}
                      size={18}
                      color={exp.impact === '+' ? COLORS.danger : COLORS.success}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.xaiFactorTitle}>{exp.factor}</Text>
                    <Text style={styles.xaiFactorSub}>{exp.description}</Text>
                  </View>
                  <View style={styles.weightBadge}>
                    <Text style={styles.weightText}>{exp.weight_pct}%</Text>
                  </View>
                </View>
              </View>
            ))}

            {/* ── 24-HOUR TIME-BASED RISK CHART ── */}
            <Text style={[styles.sectionHeader, { marginTop: 24 }]}>24-Hour Risk Timeline</Text>
            <Text style={styles.sectionSub}>Historical crime likelihood by hour of day:</Text>

            <View style={styles.chartCard}>
              <View style={styles.barsContainer}>
                {timeSeries.map((item, idx) => {
                  const barHeight = Math.max(16, (item.risk_score / 100) * 110);
                  const barColor =
                    item.risk_score >= 60
                      ? COLORS.danger
                      : item.risk_score >= 35
                      ? COLORS.warning
                      : COLORS.success;
                  return (
                    <View key={idx} style={styles.barColumn}>
                      <Text style={styles.barValueText}>{Math.round(item.risk_score)}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { height: barHeight, backgroundColor: barColor }]} />
                      </View>
                      <Text style={styles.barLabel}>{item.formatted_time}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Non-guarantee disclaimer */}
            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} style={{ marginRight: 6 }} />
              <Text style={styles.disclaimerContent}>
                Predictions are estimates based on historical crime records, incident density, and temporal patterns. SafeSphere does not guarantee absolute safety or predict individual crimes with certainty.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  locationHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  locationHeaderText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  loadingBox: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 14,
  },
  scoreContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 24,
  },
  scoreGradient: {
    padding: 24,
    alignItems: 'center',
  },
  scoreTitleLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  scoreGaugeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 6,
  },
  scoreBigText: {
    fontSize: 60,
    fontWeight: '900',
  },
  scoreMaxText: {
    fontSize: 20,
    color: COLORS.textMuted,
    fontWeight: '700',
    marginLeft: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginVertical: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statsMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  metricLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionHeader: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionSub: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 14,
  },
  xaiCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  xaiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  impactIconBg: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  xaiFactorTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  xaiFactorSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  weightBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  weightText: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: '700',
  },
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 20,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 160,
    paddingTop: 20,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barValueText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },
  barTrack: {
    width: 14,
    height: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
  },
  disclaimerBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 6,
  },
  disclaimerContent: {
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});
