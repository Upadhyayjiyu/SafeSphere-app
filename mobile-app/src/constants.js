import { Platform } from 'react-native';

// SafeSphere API Configuration
// Supports Android emulator (10.0.2.2), iOS simulator / web (localhost), or LAN IP
const DEFAULT_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
export const API_BASE = `http://${DEFAULT_HOST}:8000/api/v1`;

export const API = {
  auth: {
    login: `${API_BASE}/auth/login`,
    register: `${API_BASE}/auth/register`,
    me: `${API_BASE}/auth/me`,
    forgotPassword: `${API_BASE}/auth/forgot-password`,
  },
  risk: {
    predict: `${API_BASE}/risk/predict`,
    timeSeries: `${API_BASE}/risk/time-series`,
    history: `${API_BASE}/risk/history`,
    heatmap: `${API_BASE}/risk/heatmap`,
    safeZones: `${API_BASE}/risk/nearby-safe-zones`,
  },
  incidents: {
    list: `${API_BASE}/incidents`,
    create: `${API_BASE}/incidents`,
    get: (id) => `${API_BASE}/incidents/${id}`,
  },
  hotspots: `${API_BASE}/hotspots`,
  routes: {
    analyze: `${API_BASE}/routes/analyze`,
    history: `${API_BASE}/routes/history`,
  },
  alerts: {
    list: `${API_BASE}/alerts`,
    markRead: (id) => `${API_BASE}/alerts/${id}/read`,
  },
  emergency: {
    trigger: `${API_BASE}/emergency/sos`,
    contacts: `${API_BASE}/emergency/contacts`,
    contactById: (id) => `${API_BASE}/emergency/contacts/${id}`,
    track: (identifier) => `${API_BASE}/emergency/track/${encodeURIComponent(identifier)}`,
  },
  // Backward-compatibility aliases for existing mobile components
  sos: {
    trigger: `${API_BASE}/emergency/sos`,
  },
  contacts: `${API_BASE}/emergency/contacts`,
  location: {
    update: `${API_BASE}/risk/predict`,
    safeRoute: `${API_BASE}/routes/analyze`,
  },
  privacy: {
    clearHistory: `${API_BASE}/privacy/history`,
    deleteAccount: `${API_BASE}/privacy/account`,
  },
};

export const COLORS = {
  primary: '#7C3AED',
  primaryLight: '#9061F9',
  secondary: '#EC4899',
  danger: '#EF4444',
  dangerDark: '#B91C1C',
  success: '#10B981',
  warning: '#F59E0B',
  dark: '#0F0F1A',
  darker: '#09090F',
  card: '#1A1A2E',
  cardSecondary: '#25253E',
  cardBorder: '#2D2D4A',
  text: '#F8F8FF',
  textSecondary: '#C3C7D5',
  textMuted: '#9098A9',
  gradient1: '#7C3AED',
  gradient2: '#EC4899',
  gradientDark1: '#111827',
  gradientDark2: '#1F2937',
};

// Preset Demo Locations for Testing & Showcase
export const DEMO_LOCATIONS = [
  {
    id: 'mumbai_central',
    name: 'Mumbai Central Station',
    city: 'Mumbai',
    lat: 18.9696,
    lon: 72.8193,
    baseScore: 78,
    riskLevel: 'LOW',
  },
  {
    id: 'colaba_night',
    name: 'Colaba Causeway (Late Night)',
    city: 'Mumbai',
    lat: 18.9220,
    lon: 72.8317,
    baseScore: 42,
    riskLevel: 'HIGH',
  },
  {
    id: 'bandra_west',
    name: 'Bandra West Promenade',
    city: 'Mumbai',
    lat: 19.0596,
    lon: 72.8295,
    baseScore: 88,
    riskLevel: 'LOW',
  },
  {
    id: 'dharavi_junction',
    name: 'Dharavi Junction Zone',
    city: 'Mumbai',
    lat: 19.0402,
    lon: 72.8508,
    baseScore: 54,
    riskLevel: 'MODERATE',
  },
  {
    id: 'marine_drive',
    name: 'Marine Drive Promenade',
    city: 'Mumbai',
    lat: 18.9432,
    lon: 72.8230,
    baseScore: 92,
    riskLevel: 'LOW',
  },
];


