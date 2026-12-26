import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';

export default function RiskHistoryScreen({ navigation }) {
  const { token } = useAuth();
  const [history, setHistory] = useState([
    { id: 1, dateLabel: 'Today', location: 'Mumbai Central District', safety_score: 78, risk_level: 'LOW', time: '02:30 PM' },
    { id: 2, dateLabel: 'Yesterday', location: 'Colaba Night Promenade', safety_score: 64, risk_level: 'MODERATE', time: '10:15 PM' },
    { id: 3, dateLabel: 'Aug 20', location: 'Bandra West Promenade', safety_score: 81, risk_level: 'LOW', time: '05:45 PM' },
    { id: 4, dateLabel: 'Aug 18', location: 'Dharavi Transit Junction', safety_score: 52, risk_level: 'MODERATE', time: '09:00 PM' },
    { id: 5, dateLabel: 'Aug 15', location: 'Marine Drive Coastal', safety_score: 92, risk_level: 'LOW', time: '01:20 PM' },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(API.risk.history, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const formatted = res.data.map((item, idx) => ({
          id: item.id || idx,
          dateLabel: item.created_at ? new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Recent',
          location: `Area: ${item.latitude.toFixed(2)}°N, ${item.longitude.toFixed(2)}°E`,
          safety_score: Math.round(item.safety_score !== undefined ? item.safety_score : 100 - item.risk_score),
          risk_level: item.risk_level,
          time: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        }));
        setHistory(formatted);
      }
    } catch {
      /* retain fallback demo history */
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return COLORS.success;
    if (score >= 50) return COLORS.warning;
    return COLORS.danger;
  };

  const avgScore = Math.round(
    history.reduce((acc, h) => acc + h.safety_score, 0) / (history.length || 1)
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Safety History</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* STATS OVERVIEW CARDS */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: getScoreColor(avgScore) }]}>{avgScore}</Text>
            <Text style={styles.statLabel}>Avg Safety Score</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{history.length}</Text>
            <Text style={styles.statLabel}>Locations Analyzed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: COLORS.warning }]}>2</Text>
            <Text style={styles.statLabel}>Safety Alerts</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Location Safety Evaluations</Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={COLORS.primary} size="large" />
          </View>
        ) : (
          history.map((item) => {
            const scoreColor = getScoreColor(item.safety_score);
            return (
              <View key={item.id} style={styles.historyCard}>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateText}>{item.dateLabel}</Text>
                </View>

                <View style={styles.historyInfo}>
                  <Text style={styles.historyLocation}>{item.location}</Text>
                  <Text style={styles.historyTime}>{item.time} • ML Risk Evaluation</Text>
                </View>

                <View style={styles.scorePillCol}>
                  <View style={[styles.scoreBadge, { borderColor: scoreColor }]}>
                    <Text style={[styles.scoreText, { color: scoreColor }]}>{item.safety_score}</Text>
                    <Text style={styles.scoreMax}>/100</Text>
                  </View>
                  <Text style={[styles.riskLabel, { color: scoreColor }]}>{item.risk_level}</Text>
                </View>
              </View>
            );
          })
        )}

        <View style={styles.privacyStrip}>
          <Ionicons name="lock-closed" size={14} color={COLORS.textMuted} style={{ marginRight: 6 }} />
          <Text style={styles.privacyStripText}>
            For your privacy, only generalized spatial clusters are retained. Stored entries can be wiped anytime via Privacy Settings.
          </Text>
        </View>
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
  statsCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.cardBorder,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 14,
  },
  loadingBox: {
    paddingVertical: 50,
    alignItems: 'center',
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  dateBadge: {
    backgroundColor: '#202038',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 12,
  },
  dateText: {
    color: '#D8B4FE',
    fontSize: 12,
    fontWeight: '800',
  },
  historyInfo: {
    flex: 1,
  },
  historyLocation: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  historyTime: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  scorePillCol: {
    alignItems: 'flex-end',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '900',
  },
  scoreMax: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginLeft: 2,
  },
  riskLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 3,
  },
  privacyStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 16,
  },
  privacyStripText: {
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});
