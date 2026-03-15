import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastConfig {
  readonly message: string;
  readonly variant: ToastVariant;
  readonly duration?: number;
}

interface ToastProps {
  readonly config: ToastConfig | null;
  readonly onDismiss: () => void;
}

const VARIANT_COLORS: Record<ToastVariant, string> = {
  success: colors.success,
  error: colors.error,
  info: colors.info,
};

const VARIANT_ICONS: Record<ToastVariant, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

const DEFAULT_DURATION = 3000;

/**
 * Non-blocking toast notification that slides in from the top.
 *
 * Displays temporary feedback messages (success, error, info) without
 * interrupting the user's workflow. Automatically dismisses after a
 * configurable duration, or can be tapped to dismiss immediately.
 *
 * Usage: Pass a `config` object to show the toast, or `null` to hide it.
 * The parent component manages visibility state via `onDismiss`.
 *
 * @example
 * const [toast, setToast] = useState<ToastConfig | null>(null);
 * <Toast config={toast} onDismiss={() => setToast(null)} />
 * setToast({ message: 'Transaction added!', variant: 'success' });
 */
export function Toast({ config, onDismiss }: ToastProps): JSX.Element | null {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
      onDismiss();
    });
  }, [translateY, opacity, onDismiss]);

  useEffect(() => {
    if (config) {
      setVisible(true);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 10,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(dismiss, config.duration ?? DEFAULT_DURATION);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [config, translateY, opacity, dismiss]);

  if (!visible || !config) return null;

  const accentColor = VARIANT_COLORS[config.variant];
  const icon = VARIANT_ICONS[config.variant];

  return (
    <Animated.View
      style={[styles.container, { transform: [{ translateY }], opacity }]}
      accessibilityRole="alert"
      accessibilityLabel={`${config.variant}: ${config.message}`}
      accessibilityLiveRegion="polite"
    >
      <TouchableOpacity
        style={styles.content}
        onPress={dismiss}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
      >
        <View style={[styles.iconCircle, { backgroundColor: accentColor + '20' }]}>
          <Text style={[styles.icon, { color: accentColor }]}>{icon}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {config.message}
        </Text>
        <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
  },
  message: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  accentBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
});
