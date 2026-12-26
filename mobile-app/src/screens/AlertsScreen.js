import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Alert as RNAlert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';

const FILTERS = ['ALL', 'UNREAD', 'HIGH'];

export default function AlertsScreen({ navigation }) {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      alert_type: 'GEO_FENCE_WARNING',
      title: 'Geofence Danger Warning',
      message: 'Entering elevated historical crime density zone near Commercial District.',
      severity: 'HIGH',
      is_read: false,
      created_at: '10m ago',
    },
    {
      id: 2,
      alert_type: 'NIGHT_CURFEW_ADVISORY',
      title: 'Late Night Safety Alert',
      message: 'Elevated crime activity observed after 10:00 PM in nearby transit stops.',
      severity: 'MEDIUM',
      is_read: false,
      created_at: '1h ago',
    },
    {
      id: 3,
      alert_type: 'SAFE_ZONE_UPDATE',
      title: 'Nearby Police Beat Verified',
      message: 'New verified 24/7 safe haven active 400m from current route.',
      severity: 'LOW',
      is_read: true,
      created_at: 'Yesterday',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(API.alerts.list, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setAlerts(
          res.data.map((item) => ({
            id: item.id,
            alert_type: item.alert_type,
            title: item.alert_type.replace(/_/g, ' '),
            message: item.message,
            severity: item.severity,
            is_read: item.is_read,
            created_at: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          }))
        );
      }
    } catch {
      /* retain fallback alerts */
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(API.alerts.markRead(id), {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {}
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, is_read: true } : a))
    );
  };

  const clearAllAlerts = () => {
    RNAlert.alert('Clear Alerts', 'Are you sure you want to dismiss all active alerts?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: () => setAlerts([]),
      },
    ]);
  };

  const filteredAlerts = alerts.filter((a) => {
    if (filter === 'UNREAD') return !a.is_read;
    if (filter === 'HIGH') return a.severity === 'HIGH' || a.severity === 'CRITICAL';
    return true;
  });

  const getSeverityColor = (sev) => {
    switch (sev) {
      case 'CRITICAL':
      case 'HIGH':
        return COLORS.danger;
      case 'MEDIUM':
      case 'MODERATE':
        return COLORS.warning;
      default:
        return COLORS.success;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Safety Alerts</Text>
          <Text style={styles.headerSub}>Location-based advisories & warning logs</Text>
        </View>
        <TouchableOpacity onPress={clearAllAlerts} style={styles.clearBtn}>
          <Ionicons name="trash-outline" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ── FILTER PILLS ── */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f} {f === 'UNREAD' && `(${alerts.filter((a) => !a.is_read).length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── ALERTS LIST ── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={COLORS.primary} size="large" />
          </View>
        ) : filteredAlerts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="shield-checkmark" size={54} color={COLORS.success} />
            <Text style={styles.emptyTitle}>All Clear</Text>
            <Text style={styles.emptySub}>No active safety alerts for your filter criteria.</Text>
          </View>
        ) : (
          filteredAlerts.map((alert) => {
            const sevColor = getSeverityColor(alert.severity);
            return (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertCard, !alert.is_read && styles.alertCardUnread]}
                onPress={() => markAsRead(alert.id)}
                activeOpacity={0.85}
              >
                <View style={[styles.iconBox, { backgroundColor: `${sevColor}25` }]}>
                  <Ionicons
                    name={alert.severity === 'HIGH' ? 'warning' : 'alert-circle'}
                    size={22}
                    color={sevColor}
                  />
                </View>

                <View style={{ flex: 1, marginLeft: 14 }}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Text style={styles.alertTime}>{alert.created_at}</Text>
                  </View>

                  <Text style={styles.alertMessage}>{alert.message}</Text>

                  <View style={styles.cardBottomRow}>
                    <View style={[styles.sevTag, { borderColor: sevColor }]}>
                      <Text style={[styles.sevTagText, { color: sevColor }]}>{alert.severity}</Text>
                    </View>
                    {!alert.is_read && (
                      <View style={styles.unreadPill}>
                        <View style={styles.unreadDot} />
                        <Text style={styles.unreadText}>NEW</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  filterChip: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  loadingBox: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
  },
  emptySub: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  alertCardUnread: {
    borderColor: 'rgba(124, 58, 237, 0.4)',
    backgroundColor: '#1E1E34',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
  },
  alertTime: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginLeft: 8,
  },
  alertMessage: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  sevTag: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sevTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  unreadPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryLight,
    marginRight: 4,
  },
  unreadText: {
    color: COLORS.primaryLight,
    fontSize: 10,
    fontWeight: '800',
  },
});
