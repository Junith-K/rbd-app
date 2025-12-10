import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CooldownModalProps {
  visible: boolean;
  currentCooldown: number; // in minutes
  friendUsername: string;
  onClose: () => void;
  onSave: (cooldownMinutes: number) => Promise<void>;
}

// Cooldown options from 1 min to 1 day
const COOLDOWN_OPTIONS = [
  { label: '1 minute', value: 1 },
  { label: '5 minutes', value: 5 },
  { label: '10 minutes', value: 10 },
  { label: '20 minutes', value: 20 },
  { label: '30 minutes', value: 30 },
  { label: '45 minutes', value: 45 },
  { label: '1 hour', value: 60 },
  { label: '1.5 hours', value: 90 },
  { label: '2 hours', value: 120 },
  { label: '3 hours', value: 180 },
  { label: '4 hours', value: 240 },
  { label: '6 hours', value: 360 },
  { label: '8 hours', value: 480 },
  { label: '12 hours', value: 720 },
  { label: '1 day', value: 1440 },
];

export const CooldownModal: React.FC<CooldownModalProps> = ({
  visible,
  currentCooldown,
  friendUsername,
  onClose,
  onSave,
}) => {
  const [selectedCooldown, setSelectedCooldown] = useState(currentCooldown);
  const [isSaving, setIsSaving] = useState(false);

  // Reset selected value when modal opens with current cooldown
  React.useEffect(() => {
    if (visible) {
      setSelectedCooldown(currentCooldown);
    }
  }, [visible, currentCooldown]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(selectedCooldown);
      // Only close on success
      onClose();
    } catch (error) {
      console.error('Failed to update cooldown:', error);
      alert('Failed to update cooldown. Please try again.');
      // Don't close modal on error - let user retry
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Set Cooldown</Text>
            <TouchableOpacity onPress={onClose} disabled={isSaving}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Set how often {friendUsername} can trigger notifications on your device
          </Text>

          {/* Cooldown Options */}
          <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
            {COOLDOWN_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  selectedCooldown === option.value && styles.optionSelected,
                ]}
                onPress={() => setSelectedCooldown(option.value)}
                disabled={isSaving}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedCooldown === option.value && styles.optionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {selectedCooldown === option.value && (
                  <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#aaa',
    padding: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  optionsList: {
    maxHeight: 400,
    paddingHorizontal: 16,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#2A2A2A',
  },
  optionSelected: {
    backgroundColor: '#1E3A1E',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  optionText: {
    fontSize: 16,
    color: '#fff',
    flex: 1,
  },
  optionTextSelected: {
    fontWeight: '600',
    color: '#4CAF50',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#333',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
