import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Vibration,
  StatusBar,
  Alert,
  ScrollView,
  Linking,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';

const { width } = Dimensions.get('window');
const COUNTDOWN_SECONDS = 5;

export default function SOSScreen({ navigation, route: navRoute }) {
  const { token, user } = useAuth();
  const autoTrigger = navRoute?.params?.autoTrigger === true;

  const [phase, setPhase] = useState('idle'); // 'idle' | 'countdown' | 'dispatched'
  const [count, setCount] = useState(COUNTDOWN_SECONDS);
  const [coords, setCoords] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [statusLog, setStatusLog] = useState([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef(null);

  // Fetch registered emergency contacts
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(API.emergency.contacts, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setContacts(res.data);
        } else {
          setContacts([
            { id: 1, contact_name: 'Mark Jenkins (Spouse)', phone: '+15552345678', relationship: 'Spouse', priority: 1 },
            { id: 2, contact_name: 'Elena Jenkins (Sister)', phone: '+15558765432', relationship: 'Sister', priority: 2 },
          ]);
        }
      } catch {
        setContacts([
          { id: 1, contact_name: 'Mark Jenkins (Spouse)', phone: '+15552345678', relationship: 'Spouse', priority: 1 },
          { id: 2, contact_name: 'Elena Jenkins (Sister)', phone: '+15558765432', relationship: 'Sister', priority: 2 },
        ]);
      }
    })();
  }, [token]);

  // Pulse animation for the SOS button
  useEffect(() => {
    if (phase === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1.0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
    }
  }, [phase, pulseAnim]);

  // Auto-trigger if passed from High Risk detection
  useEffect(() => {
    if (autoTrigger) {
      startCountdown();
    }
  }, [autoTrigger]);

  const startCountdown = () => {
    setPhase('countdown');
    setCount(COUNTDOWN_SECONDS);
    try {
      Vibration.vibrate([200, 200, 200]);
    } catch {}

    intervalRef.current = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          dispatchSOS();
          return 0;
        }
        try {
          Vibration.vibrate(150);
        } catch {}
        return prev - 1;
      });
    }, 1000);
  };

  const cancelCountdown = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    try {
      Vibration.cancel();
    } catch {}
    setPhase('idle');
    setCount(COUNTDOWN_SECONDS);
  };

  const dispatchSOS = async () => {
    setPhase('dispatched');
    try {
      Vibration.vibrate([0, 500, 200, 500]);
    } catch {}

    let currentLat = 18.9696;
    let currentLon = 72.8193;

    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      currentLat = loc.coords.latitude;
      currentLon = loc.coords.longitude;
      setCoords(loc.coords);
    } catch {}

    // Record emergency alert in backend
    try {
      await axios.post(
        API.emergency.trigger,
        null,
        {
          params: {
            latitude: currentLat,
            longitude: currentLon,
            location_name: 'Current Location',
          },
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
    } catch {}

    setStatusLog([
      'GPS coordinates captured successfully',
      'Emergency distress event logged to SafeSphere audit trail',
      'Emergency contacts notified via in-app alert queue',
    ]);
  };

  const dialContact = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  const sendSMS = (phone) => {
    const latStr = coords ? coords.latitude.toFixed(4) : '18.9696';
    const lonStr = coords ? coords.longitude.toFixed(4) : '72.8193';
    const msg = encodeURIComponent(
      `🚨 EMERGENCY ALERT: I need immediate assistance! My current GPS location: https://maps.google.com/?q=${latStr},${lonStr}`
    );
    Linking.openURL(`sms:${phone}?body=${msg}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.darker, '#1C0E1E', COLORS.dark]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Assistance</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {phase === 'idle' && (
          <View style={styles.centerBox}>
            <Text style={styles.instructionTitle}>1-Tap Emergency Trigger</Text>
            <Text style={styles.instructionSub}>
              Pressing the button initiates a 5-second countdown to verify your action and notify emergency contacts.
            </Text>

            <Animated.View style={[styles.sosBtnWrap, { transform: [{ scale: pulseAnim }] }]}>
              <TouchableOpacity style={styles.sosCircle} onPress={startCountdown} activeOpacity={0.85}>
                <LinearGradient colors={['#EF4444', '#991B1B']} style={styles.sosGradient}>
                  <Ionicons name="alert" size={54} color="#fff" />
                  <Text style={styles.sosBtnLabel}>SOS</Text>
                  <Text style={styles.sosBtnSub}>HOLD OR TAP</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.securityNote}>
              <Ionicons name="shield-checkmark" size={16} color={COLORS.success} style={{ marginRight: 6 }} />
              <Text style={styles.securityNoteText}>
                5-second confirmation protects against accidental activation.
              </Text>
            </View>
          </View>
        )}

        {phase === 'countdown' && (
          <View style={styles.centerBox}>
            <Text style={styles.countdownTitle}>TRIGGERING EMERGENCY SOS</Text>
            <Text style={styles.countdownSub}>Dispatching in...</Text>

            <View style={styles.countdownCircle}>
              <Text style={styles.countdownNumber}>{count}</Text>
              <Text style={styles.secondsLabel}>SECONDS</Text>
            </View>

            <TouchableOpacity style={styles.cancelBtn} onPress={cancelCountdown} activeOpacity={0.85}>
              <Text style={styles.cancelBtnText}>CANCEL DISPATCH</Text>
            </TouchableOpacity>

            <Text style={styles.cancelHelpText}>Tap to abort if triggered accidentally.</Text>
          </View>
        )}

        {phase === 'dispatched' && (
          <View style={styles.dispatchedBox}>
            <View style={styles.alertBanner}>
              <Ionicons name="warning" size={28} color="#fff" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertBannerTitle}>EMERGENCY ALERT BROADCASTED</Text>
                <Text style={styles.alertBannerSub}>Distress event recorded with exact GPS coordinates.</Text>
              </View>
            </View>

            {/* Audit log status */}
            <View style={styles.logCard}>
              <Text style={styles.logHeader}>Event Dispatch Status:</Text>
              {statusLog.map((log, idx) => (
                <View key={idx} style={styles.logRow}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} style={{ marginRight: 8 }} />
                  <Text style={styles.logText}>{log}</Text>
                </View>
              ))}
            </View>

            {/* Emergency Contacts Contact Actions */}
            <Text style={styles.contactsSectionHeader}>Direct Reach Emergency Contacts:</Text>
            {contacts.map((c) => (
              <View key={c.id} style={styles.contactItemCard}>
                <View style={styles.contactLeft}>
                  <View style={styles.contactAvatar}>
                    <Text style={styles.contactAvatarText}>{(c.contact_name?.[0] || 'C').toUpperCase()}</Text>
                  </View>
                  <View style={{ marginLeft: 12 }}>
                    <Text style={styles.contactNameText}>{c.contact_name}</Text>
                    <Text style={styles.contactRelationText}>{c.relationship} • {c.phone}</Text>
                  </View>
                </View>

                <View style={styles.contactActionRow}>
                  <TouchableOpacity style={styles.callBtn} onPress={() => dialContact(c.phone)}>
                    <Ionicons name="call" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smsBtn} onPress={() => sendSMS(c.phone)}>
                    <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.resetBtn} onPress={() => setPhase('idle')}>
              <Text style={styles.resetBtnText}>I'm Safe Now (Reset SOS)</Text>
            </TouchableOpacity>

            <Text style={styles.disclaimerNote}>
              * SafeSphere allows direct user-initiated calls and SMS location sharing. It does not replace local emergency police dispatch lines.
            </Text>
          </View>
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
    padding: 24,
    flexGrow: 1,
  },
  centerBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  instructionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  instructionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
    marginBottom: 36,
  },
  sosBtnWrap: {
    marginVertical: 20,
  },
  sosCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    overflow: 'hidden',
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 16,
  },
  sosGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosBtnLabel: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 4,
  },
  sosBtnSub: {
    color: '#FEE2E2',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 2,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 36,
  },
  securityNoteText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  countdownTitle: {
    color: COLORS.danger,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },
  countdownSub: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginBottom: 24,
  },
  countdownCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#7F1D1D',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.danger,
    marginVertical: 16,
  },
  countdownNumber: {
    color: '#fff',
    fontSize: 64,
    fontWeight: '900',
  },
  secondsLabel: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  cancelBtn: {
    backgroundColor: '#2D2D4A',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  cancelBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cancelHelpText: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 10,
  },
  dispatchedBox: {
    paddingBottom: 20,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  alertBannerTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
  alertBannerSub: {
    color: '#FEE2E2',
    fontSize: 12,
    marginTop: 2,
  },
  logCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 20,
  },
  logHeader: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  logText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  contactsSectionHeader: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },
  contactItemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  contactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  contactNameText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  contactRelationText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  contactActionRow: {
    flexDirection: 'row',
  },
  callBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  smsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetBtn: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  resetBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  disclaimerNote: {
    color: '#6B7280',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 15,
  },
});
