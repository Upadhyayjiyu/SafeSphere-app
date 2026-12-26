import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
  ActivityIndicator, Dimensions, Alert, Linking
} from 'react-native';
import SafeMapView, { Marker, Polyline } from '../components/SafeMapView';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';

const { width, height } = Dimensions.get('window');

export default function TrackFriendScreen({ navigation, route: navRoute }) {
  const { token } = useAuth();
  const { friendId, friendName = 'Contact', friendPhone } = navRoute?.params || {};
  
  const mapRef = useRef(null);
  const [friendLoc, setFriendLoc] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [history, setHistory]     = useState([]);

  const fetchFriendLocation = async () => {
    try {
      // Use friendPhone as primary identifier since it links to a real User
      const identifier = friendPhone || friendId || 'contact';
      const res = await axios.get(API.emergency.track(identifier), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      
      const newLoc = res.data.location;
      setFriendLoc(newLoc);
      setHistory(prev => {
        // Only add if it's a new timestamp
        if (prev.length > 0 && prev[prev.length - 1].timestamp === newLoc.timestamp) return prev;
        const updated = [...prev, newLoc];
        return updated.slice(-20); // Keep last 20 points for a trail
      });

      if (loading) setLoading(false);
    } catch (err) {
      // Mock movement for demo if API fails
      if (loading) {
        const mock = { 
          latitude: 18.9696 + (Math.random() - 0.5) * 0.01, 
          longitude: 72.8193 + (Math.random() - 0.5) * 0.01,
          timestamp: new Date().toISOString() 
        };
        setFriendLoc(mock);
        setHistory([mock]);
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchFriendLocation();
    const interval = setInterval(fetchFriendLocation, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={styles.loadingText}>Connecting to {friendName}'s device…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <SafeMapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude:       friendLoc?.latitude  || 18.9696,
          longitude:      friendLoc?.longitude || 72.8193,
          latitudeDelta:  0.02,
          longitudeDelta: 0.02,
        }}
      >
        {history.length > 1 && (
          <Polyline
            coordinates={history.map(h => ({ latitude: h.latitude, longitude: h.longitude }))}
            strokeWidth={3}
            strokeColor={COLORS.primary}
            lineDashPattern={[5, 5]}
          />
        )}

        {friendLoc && (
          <Marker coordinate={{ latitude: friendLoc.latitude, longitude: friendLoc.longitude }}>
            <View style={styles.friendMarker}>
              <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.markerInner}>
                <Text style={styles.markerText}>{friendName[0].toUpperCase()}</Text>
              </LinearGradient>
              <View style={styles.markerPulse} />
            </View>
          </Marker>
        )}
      </SafeMapView>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Tracking {friendName}</Text>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
      </View>

      {/* Footer Info */}
      <View style={styles.footer}>
        <View style={styles.row}>
          <Ionicons name="time-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.footerLabel}>Last updated: </Text>
          <Text style={styles.footerValue}>
            {friendLoc ? new Date(friendLoc.timestamp).toLocaleTimeString() : 'Just now'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.callBtn} 
          onPress={() => {
            if (friendPhone) {
              Linking.openURL(`tel:${friendPhone}`);
            } else {
              Alert.alert('Error', 'No phone number available for this contact.');
            }
          }}
        >
          <LinearGradient colors={[COLORS.success, '#059669']} style={styles.callBtnGrad}>
            <Ionicons name="call" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.callBtnText}>CALL {friendName.toUpperCase()}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map:       { width: width, height: height },
  loadingContainer: { flex: 1, backgroundColor: COLORS.dark, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.textMuted, marginTop: 12, fontSize: 16 },
  header: {
    position: 'absolute', top: 50, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center',
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,15,26,0.85)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700', flex: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.danger, marginRight: 4 },
  liveText: { color: COLORS.danger, fontSize: 10, fontWeight: '800' },
  friendMarker: { alignItems: 'center', justifyContent: 'center' },
  markerInner: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff', zIndex: 2 },
  markerText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  markerPulse: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(124, 58, 237, 0.3)', zIndex: 1 },
  footer: {
    position: 'absolute', bottom: 30, left: 16, right: 16,
    backgroundColor: COLORS.card, borderRadius: 24, padding: 20,
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  footerLabel: { color: COLORS.textMuted, fontSize: 13, marginLeft: 8 },
  footerValue: { color: '#fff', fontSize: 13, fontWeight: '600' },
  callBtn: { borderRadius: 14, overflow: 'hidden' },
  callBtnGrad: { height: 50, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  callBtnText: { color: '#fff', fontWeight: '800', fontSize: 14, letterSpacing: 1 },
});
