import { type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing } from '../theme';
import { PressableScale } from './PressableScale';

type SheetAction = {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'secondary';
};

type SheetModalProps = {
  visible: boolean;
  title: string;
  body?: string;
  onClose: () => void;
  actions?: SheetAction[];
  children?: ReactNode;
};

export function SheetModal({
  visible,
  title,
  body,
  onClose,
  actions = [],
  children,
}: SheetModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          {body ? <Text style={styles.body}>{body}</Text> : null}
          {children}
          {actions.length > 0 ? (
            <View style={styles.actions}>
              {actions.map((action) => (
                <PressableScale
                  key={action.label}
                  accessibilityRole="button"
                  onPress={action.onPress}
                  style={[
                    styles.action,
                    action.tone === 'secondary' ? styles.secondary : styles.primary,
                  ]}
                >
                  <Text
                    style={[
                      styles.actionLabel,
                      action.tone === 'secondary' ? styles.secondaryLabel : styles.primaryLabel,
                    ]}
                  >
                    {action.label}
                  </Text>
                </PressableScale>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  body: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  action: {
    minHeight: 52,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: {
    backgroundColor: colors.player,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  primaryLabel: {
    color: colors.background,
  },
  secondaryLabel: {
    color: colors.text,
  },
});
