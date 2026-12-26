import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants';

const Field = ({ icon, placeholder, value, onChangeText, keyboard, secure, showToggle, onToggle, isToggled }) => (
  <View style={styles.inputWrapper}>
    <Ionicons name={icon} size={20} color={COLORS.textMuted} style={styles.inputIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={COLORS.textMuted}
      keyboardType={keyboard || 'default'}
      autoCapitalize="none"
      secureTextEntry={!!secure}
      value={value}
      onChangeText={onChangeText}
    />
    {showToggle && (
      <TouchableOpacity onPress={onToggle} style={styles.eyeBtn}>
        <Ionicons
          name={isToggled ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color={COLORS.textMuted}
        />
      </TouchableOpacity>
    )}
  </View>
);

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !phone.trim()) {
      return Alert.alert('Missing Fields', 'Please complete all required fields.');
    }
    if (!email.includes('@')) {
      return Alert.alert('Invalid Email', 'Please provide a valid email address.');
    }
    if (password.length < 6) {
      return Alert.alert('Weak Password', 'Password must be at least 6 characters.');
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password, phone.trim());
    } catch (err) {
      const errMsg =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        'Registration failed. Please try again.';
      Alert.alert('Registration Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[COLORS.darker, '#15152D', COLORS.dark]} style={StyleSheet.absoluteFill} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Logo Brand Header */}
          <View style={styles.logoArea}>
            <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.logoCircle}>
              <Ionicons name="shield-checkmark" size={38} color="#fff" />
            </LinearGradient>
            <Text style={styles.appName}>SafeSphere</Text>
            <Text style={styles.tagline}>Create your personal safety account 🛡️</Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Join SafeSphere</Text>
            <Text style={styles.formSub}>Get intelligent risk alerts & 24/7 SOS protection</Text>

            <Field
              icon="person-outline"
              placeholder="Full Name (e.g. Jane Doe)"
              value={name}
              onChangeText={setName}
            />
            <Field
              icon="mail-outline"
              placeholder="Email (e.g. user@example.com)"
              value={email}
              onChangeText={setEmail}
              keyboard="email-address"
            />
            <Field
              icon="call-outline"
              placeholder="Phone Number (e.g. +1 555-0199)"
              value={phone}
              onChangeText={setPhone}
              keyboard="phone-pad"
            />
            <Field
              icon="lock-closed-outline"
              placeholder="Password (minimum 6 characters)"
              value={password}
              onChangeText={setPassword}
              secure={!showPwd}
              showToggle
              isToggled={showPwd}
              onToggle={() => setShowPwd(!showPwd)}
            />

            <TouchableOpacity
              style={styles.registerBtn}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.btnGrad}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.btnText}>Create Account</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.switchLink}>
              <Text style={styles.switchText}>
                Already registered? <Text style={styles.switchHighlight}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 44,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
    marginBottom: 12,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  formSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 20,
    marginTop: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121224',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    height: 48,
    color: COLORS.text,
    fontSize: 14,
    flex: 1,
  },
  eyeBtn: {
    padding: 6,
  },
  registerBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 6,
  },
  btnGrad: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  switchLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  switchHighlight: {
    color: COLORS.primaryLight,
    fontWeight: '700',
  },
});
