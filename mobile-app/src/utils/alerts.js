import { Alert, Platform } from 'react-native';

/**
 * Show an informational alert that works on both native (iOS/Android) and Web.
 */
export function showAlert(title, message) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(message ? `${title}\n\n${message}` : title);
    }
    return;
  }
  Alert.alert(title, message);
}

/**
 * Show a destructive/confirmation prompt that works on both native and Web.
 */
export function confirmAction(title, message, onConfirm, confirmLabel = 'Confirm') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm(message ? `${title}\n\n${message}` : title)) {
        onConfirm();
      }
    } else {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
