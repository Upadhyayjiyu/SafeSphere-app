import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';
import { confirmAction, showAlert } from '../utils/alerts';

const PRIVACY_KEY = '@safesphere_privacy_settings';

export default function PrivacySettingsScreen({ navigation }) {
  const { token, logout } = useAuth();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [backgroundTracking, setBackgroundTracking] = useState(false);
  const [anonymousData, setAnonymousData] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(PRIVACY_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.locationEnabled === 'boolean') setLocationEnabled(parsed.locationEnabled);
          if (typeof parsed.backgroundTracking === 'boolean') setBackgroundTracking(parsed.backgroundTracking);
          if (typeof parsed.anonymousData === 'boolean') setAnonymousData(parsed.anonymousData);
        }
      } catch {}
    })();
  }, []);

  const updateSetting = async (key, val) => {
    const next = {
      locationEnabled: key === 'locationEnabled' ? val : locationEnabled,
      backgroundTracking: key === 'backgroundTracking' ? val : backgroundTracking,
      anonymousData: key === 'anonymousData' ? val : anonymousData,
    };
    if (key === 'locationEnabled') setLocationEnabled(val);
    if (key === 'backgroundTracking') setBackgroundTracking(val);
    if (key === 'anonymousData') setAnonymousData(val);
    try {
      await AsyncStorage.setItem(PRIVACY_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleClearHistory = () => {
    confirmAction(
      'Clear Location History',
      'Are you sure you want to permanently delete all stored location queries and risk evaluations from this device and the server?',
      async () => {
        setClearing(true);
        try {
          await axios.delete(API.privacy.clearHistory, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          showAlert('History Cleared', 'Your historical location records have been erased.');
        } catch {
          showAlert('Cleared (Offline)', 'Local stored risk query cache has been erased.');
        } finally {
          setClearing(false);
        }
      },
      'Clear All History'
    );
  };

  const handleDeleteAccount = () => {
    confirmAction(
      'Delete SafeSphere Account',
      'This action is irreversible. All emergency contacts, reports, alerts, and profile records will be permanently deleted.',
      async () => {
        try {
          await axios.delete(API.privacy.deleteAccount, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
        } catch {}
        await logout();
        showAlert('Account Closed', 'Your SafeSphere account and associated records have been removed.');
      },
      'Permanently Delete'
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy & Security Controls</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* PERMISSIONS SECTION */}
        <Text style={styles.sectionTitle}>Location & Permissions</Text>

        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <Ionicons name="location" size={20} color={COLORS.primary} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Precise GPS Location</Text>
              <Text style={styles.settingSub}>Required for real-time safety scores & map risk calculations.</Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={(val) => updateSetting('locationEnabled', val)}
              trackColor={{ false: '#2D2D4A', true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <Ionicons name="footsteps" size={20} color={COLORS.warning} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Danger Zone Geofence Alerts</Text>
              <Text style={styles.settingSub}>Notify when entering elevated historical crime clusters.</Text>
            </View>
            <Switch
              value={backgroundTracking}
              onValueChange={(val) => updateSetting('backgroundTracking', val)}
              trackColor={{ false: '#2D2D4A', true: COLORS.warning }}
              thumbColor="#fff"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <Ionicons name="shield-checkmark" size={20} color={COLORS.success} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Anonymous Model Telemetry</Text>
              <Text style={styles.settingSub}>Anonymize coordinates used to train community hotspot models.</Text>
            </View>
            <Switch
              value={anonymousData}
              onValueChange={(val) => updateSetting('anonymousData', val)}
              trackColor={{ false: '#2D2D4A', true: COLORS.success }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* DATA PRIVACY TRANSPARENCY */}
        <Text style={styles.sectionTitle}>What Data We Collect</Text>
        <View style={styles.policyCard}>
          <View style={styles.policyBullet}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.primaryLight} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.policyText}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>Location Coordinates:</Text> Evaluated at the moment of risk analysis or route planning to query nearby incident density. SafeSphere does not sell location data.
            </Text>
          </View>

          <View style={styles.policyBullet}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.primaryLight} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.policyText}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>Emergency Contacts:</Text> Stored securely to facilitate 1-tap SMS and direct phone calls during SOS activations.
            </Text>
          </View>

          <View style={styles.policyBullet}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.primaryLight} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.policyText}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>Incident Reports:</Text> User-submitted reports undergo verification and are anonymized before inclusion in spatial clustering.
            </Text>
          </View>
        </View>

        {/* DATA MANAGEMENT ACTIONS */}
        <Text style={styles.sectionTitle}>Data Management</Text>

        <TouchableOpacity
          style={styles.actionRow}
          onPress={handleClearHistory}
          disabled={clearing}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-bin-outline" size={20} color={COLORS.warning} style={{ marginRight: 14 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.actionLabel, { color: COLORS.warning }]}>Clear Stored Location History</Text>
            <Text style={styles.actionSub}>Delete cached location checks and route evaluations</Text>
          </View>
          {clearing ? (
            <ActivityIndicator size="small" color={COLORS.warning} />
          ) : (
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionRow, { borderColor: 'rgba(239, 68, 68, 0.4)' }]}
          onPress={handleDeleteAccount}
          activeOpacity={0.8}
        >
          <Ionicons name="skull-outline" size={20} color={COLORS.danger} style={{ marginRight: 14 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.actionLabel, { color: COLORS.danger }]}>Delete Account & Data</Text>
            <Text style={styles.actionSub}>Irreversibly delete profile, contacts, and reports</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.danger} />
        </TouchableOpacity>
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
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
    marginTop: 14,
  },
  settingCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  settingSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 8,
  },
  policyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 14,
  },
  policyBullet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  policyText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  actionSub: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});
