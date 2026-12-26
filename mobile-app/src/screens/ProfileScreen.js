import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';
import { confirmAction } from '../utils/alerts';

const PREFS_KEY = '@safesphere_user_prefs';

export default function ProfileScreen({ navigation }) {
  const { user, token, logout } = useAuth();
  const [nightModeAlerts, setNightModeAlerts] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [stats, setStats] = useState({ avgSafety: 78, routesCount: 12, alertsCount: 3 });

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(PREFS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.nightModeAlerts === 'boolean') setNightModeAlerts(parsed.nightModeAlerts);
          if (typeof parsed.hapticFeedback === 'boolean') setHapticFeedback(parsed.hapticFeedback);
        }
      } catch {}
    })();

    const fetchStats = async () => {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      try {
        const [riskRes, routeRes, alertRes] = await Promise.all([
          axios.get(API.risk.history, { headers }).catch(() => ({ data: [] })),
          axios.get(API.routes.history, { headers }).catch(() => ({ data: [] })),
          axios.get(API.alerts.list, { headers }).catch(() => ({ data: [] })),
        ]);
        const risks = Array.isArray(riskRes.data) ? riskRes.data : [];
        const routes = Array.isArray(routeRes.data) ? routeRes.data : [];
        const alerts = Array.isArray(alertRes.data) ? alertRes.data : [];
        const avgSafety = risks.length > 0
          ? Math.round(risks.reduce((sum, r) => sum + (r.safety_score ?? 78), 0) / risks.length)
          : 78;
        setStats({
          avgSafety,
          routesCount: routes.length || 0,
          alertsCount: alerts.length || 0,
        });
      } catch {}
    };
    fetchStats();
  }, [token]);

  const updatePref = async (key, val) => {
    const next = {
      nightModeAlerts: key === 'nightModeAlerts' ? val : nightModeAlerts,
      hapticFeedback: key === 'hapticFeedback' ? val : hapticFeedback,
    };
    if (key === 'nightModeAlerts') setNightModeAlerts(val);
    if (key === 'hapticFeedback') setHapticFeedback(val);
    try {
      await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleLogout = () => {
    confirmAction('Sign Out', 'Are you sure you want to sign out of SafeSphere?', () => logout(), 'Sign Out');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" />

      {/* Header Avatar Section */}
      <View style={styles.headerSection}>
        <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.bigAvatar}>
          <Text style={styles.bigAvatarTxt}>{(user?.name?.[0] || 'S').toUpperCase()}</Text>
        </LinearGradient>
        <Text style={styles.userName}>{user?.name || 'SafeSphere User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'user@safesphere.org'}</Text>
        {user?.phone && <Text style={styles.userPhone}>{user.phone}</Text>}
        <View style={styles.rolePill}>
          <Text style={styles.roleText}>{user?.role || 'USER'} ACCOUNT</Text>
        </View>
      </View>

      {/* Quick Stats Grid */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="shield-checkmark" size={22} color={COLORS.success} />
          <Text style={styles.statVal}>{stats.avgSafety}/100</Text>
          <Text style={styles.statLabel}>Avg Safety</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="navigate" size={22} color={COLORS.primaryLight} />
          <Text style={styles.statVal}>{stats.routesCount}</Text>
          <Text style={styles.statLabel}>Safe Routes</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="alert-circle" size={22} color={COLORS.warning} />
          <Text style={styles.statVal}>{stats.alertsCount}</Text>
          <Text style={styles.statLabel}>Alerts</Text>
        </View>
      </View>

      {/* Navigation Quick Links */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>Safety Tools</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Contacts')}
        >
          <Ionicons name="people" size={20} color={COLORS.primary} style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Emergency Contacts</Text>
            <Text style={styles.menuSub}>Manage trusted circle and priority dispatch order</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('IncidentReport')}
        >
          <Ionicons name="document-text" size={20} color={COLORS.secondary} style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Report Incident</Text>
            <Text style={styles.menuSub}>Contribute verified community safety observations</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('RiskHistory')}
        >
          <Ionicons name="time" size={20} color={COLORS.success} style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Personal Safety History</Text>
            <Text style={styles.menuSub}>Timeline of locations evaluated and risk trends</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('PrivacySettings')}
        >
          <Ionicons name="lock-closed" size={20} color="#60A5FA" style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Privacy & Security Controls</Text>
            <Text style={styles.menuSub}>GPS permissions, data transparency, clear logs</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Preferences */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>Preferences</Text>

        <View style={styles.switchRow}>
          <Ionicons name="moon" size={20} color={COLORS.warning} style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Nighttime High-Risk Warnings</Text>
            <Text style={styles.menuSub}>Extra alerts when traveling between 10 PM and 5 AM</Text>
          </View>
          <Switch
            value={nightModeAlerts}
            onValueChange={(val) => updatePref('nightModeAlerts', val)}
            trackColor={{ false: '#2D2D4A', true: COLORS.primary }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <Ionicons name="pulse" size={20} color={COLORS.success} style={styles.menuIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuTitle}>Haptic SOS Vibration</Text>
            <Text style={styles.menuSub}>Vibrate during countdown & danger zones</Text>
          </View>
          <Switch
            value={hapticFeedback}
            onValueChange={(val) => updatePref('hapticFeedback', val)}
            trackColor={{ false: '#2D2D4A', true: COLORS.success }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Sign Out Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} style={{ marginRight: 8 }} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  headerSection: {
    alignItems: 'center',
    paddingTop: 64,
    paddingBottom: 20,
  },
  bigAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 14,
  },
  bigAvatarTxt: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '900',
  },
  userName: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  userEmail: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  userPhone: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  rolePill: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.4)',
  },
  roleText: {
    color: '#D8B4FE',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  statVal: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 6,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  sectionHeader: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  menuIcon: {
    marginRight: 14,
  },
  menuTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  menuSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 10,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 14,
    marginHorizontal: 20,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginTop: 6,
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '700',
  },
});
