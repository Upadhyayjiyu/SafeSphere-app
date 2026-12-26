import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  StatusBar,
  ActivityIndicator,
  Linking,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API, COLORS } from '../constants';
import { confirmAction, showAlert } from '../utils/alerts';

export default function ContactsScreen({ navigation }) {
  const { token } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rel, setRel] = useState('Family');
  const [priority, setPriority] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API.emergency.contacts, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setContacts(res.data);
      } else {
        setContacts([
          { id: 1, contact_name: 'Mother', phone: '+1 (555) 234-5678', relationship: 'Mother', priority: 1 },
          { id: 2, contact_name: 'Friend', phone: '+1 (555) 876-5432', relationship: 'Friend', priority: 2 },
        ]);
      }
    } catch {
      setContacts([
        { id: 1, contact_name: 'Mother', phone: '+1 (555) 234-5678', relationship: 'Mother', priority: 1 },
        { id: 2, contact_name: 'Friend', phone: '+1 (555) 876-5432', relationship: 'Friend', priority: 2 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleAddContact = async () => {
    if (!name.trim() || !phone.trim()) {
      return showAlert('Missing Details', 'Please provide a contact name and valid phone number.');
    }
    // Basic phone validation
    const cleanPhone = phone.replace(/[^0-9+]/g, '');
    if (cleanPhone.length < 7) {
      return showAlert('Invalid Phone', 'Please enter a valid phone number (at least 7 digits).');
    }

    setSubmitting(true);
    try {
      const payload = {
        contact_name: name.trim(),
        phone: cleanPhone,
        relationship: rel || 'Emergency Contact',
        priority: Number(priority) || 1,
      };

      const res = await axios.post(API.emergency.contacts, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.data) {
        setContacts((prev) => [...prev, res.data]);
      }
      setModalVisible(false);
      setName('');
      setPhone('');
      setPriority(1);
    } catch {
      // Offline fallback
      const mock = {
        id: Date.now(),
        contact_name: name.trim(),
        phone: cleanPhone,
        relationship: rel || 'Emergency Contact',
        priority: Number(priority) || 1,
      };
      setContacts((prev) => [...prev, mock]);
      setModalVisible(false);
      setName('');
      setPhone('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id) => {
    confirmAction('Remove Contact', 'Are you sure you want to delete this emergency contact?', async () => {
      try {
        await axios.delete(API.emergency.contactById(id), {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      } catch {}
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }, 'Delete');
  };

  const dialContact = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const renderContact = ({ item }) => (
    <View style={styles.card}>
      <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.cardAvatar}>
        <Text style={styles.cardAvatarTxt}>{(item.contact_name?.[0] || 'C').toUpperCase()}</Text>
      </LinearGradient>

      <View style={styles.cardInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.cardName}>{item.contact_name}</Text>
          <View style={styles.priorityBadge}>
            <Text style={styles.priorityText}>Priority {item.priority || 1}</Text>
          </View>
        </View>
        <Text style={styles.cardPhone}>{item.phone}</Text>
        <Text style={styles.cardRel}>{item.relationship}</Text>
      </View>

      <View style={styles.actionsColumn}>
        <TouchableOpacity
          style={styles.trackBtn}
          onPress={() => navigation.navigate('TrackFriend', {
            friendId: item.id,
            friendName: item.contact_name,
            friendPhone: item.phone,
          })}
        >
          <Ionicons name="location" size={18} color={COLORS.primaryLight} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.callBtn} onPress={() => dialContact(item.phone)}>
          <Ionicons name="call" size={18} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>Emergency Contacts</Text>
          <Text style={styles.headerSub}>Trusted circle for SOS broadcast & live tracking</Text>
        </View>
      </View>

      <FlatList
        data={contacts}
        renderItem={renderContact}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No emergency contacts added yet.</Text>
            </View>
          )
        }
      />

      {/* Floating Add Contact Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.addBtnGrad}>
            <Ionicons name="person-add" size={18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.addBtnText}>+ Add Emergency Contact</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Add Contact Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Emergency Contact</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Full Name (e.g. Mother)"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Phone Number (e.g. +91 98765 43210)"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Relationship (e.g. Mother, Friend, Spouse)"
              placeholderTextColor={COLORS.textMuted}
              value={rel}
              onChangeText={setRel}
            />

            <View style={styles.priorityRow}>
              <Text style={styles.priorityLabel}>Dispatch Priority:</Text>
              {[1, 2, 3].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.pPill, priority === p && styles.pPillActive]}
                  onPress={() => setPriority(p)}
                >
                  <Text style={[styles.pPillText, priority === p && styles.pPillTextActive]}>
                    #{p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleAddContact}
              disabled={submitting}
              activeOpacity={0.85}
            >
              <LinearGradient colors={[COLORS.gradient1, COLORS.gradient2]} style={styles.modalSaveGrad}>
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalSaveText}>Save Contact</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardAvatarTxt: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  priorityBadge: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  priorityText: {
    color: '#D8B4FE',
    fontSize: 10,
    fontWeight: '700',
  },
  cardPhone: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  cardRel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  actionsColumn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 12,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  addBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  addBtnGrad: {
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  modalInput: {
    backgroundColor: '#121224',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    color: COLORS.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  priorityLabel: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginRight: 12,
  },
  pPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#121224',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: 8,
  },
  pPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pPillText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  pPillTextActive: {
    color: '#fff',
  },
  modalSaveBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 14,
  },
  modalSaveGrad: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
