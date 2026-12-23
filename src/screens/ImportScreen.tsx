import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { importAudioFiles, importAudioFolder } from '../audio/importAudio';
import { PressableScale } from '../components/PressableScale';
import { SheetModal } from '../components/SheetModal';
import { Wordmark } from '../components/Wordmark';
import { AmbientBackground } from '../glass/AmbientBackground';
import { GlassSurface } from '../glass/LiquidGlass';
import { useLibrary } from '../library/LibraryContext';
import { colors, radii, spacing } from '../theme';
import type { ImportOutcome } from '../types';

type ImportScreenProps = {
  variant: 'onboarding' | 'add';
  onSkip: () => void;
  onContinue: () => void;
};

type ModalState =
  | { kind: 'wifi' }
  | { kind: 'message'; title: string; body: string }
  | null;

export function ImportScreen({ variant, onSkip, onContinue }: ImportScreenProps) {
  const { tracks, addTracks, loadDemoLibrary } = useLibrary();
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState(0);
  const [modal, setModal] = useState<ModalState>(null);

  const busy = busyLabel != null;

  const handleOutcome = (outcome: ImportOutcome) => {
    if (outcome.status === 'cancelled') {
      return;
    }
    if (outcome.status === 'empty' || outcome.status === 'error') {
      setModal({
        kind: 'message',
        title: outcome.status === 'empty' ? 'No songs found' : 'Import failed',
        body: outcome.message,
      });
      return;
    }

    const added = addTracks(outcome.tracks);
    setLastAdded(added);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const runImport = async (label: string, action: () => Promise<ImportOutcome>) => {
    if (busy) {
      return;
    }

    setBusyLabel(label);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      handleOutcome(await action());
    } finally {
      setBusyLabel(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AmbientBackground />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Wordmark size={28} />
        <Text style={styles.kicker}>Offline library</Text>
        <Text style={styles.title}>Add your music</Text>
        <Text style={styles.subtitle}>
          CandyPlayer plays songs stored on this device. No account, no sign-in.
        </Text>

        <View style={styles.options}>
          <OptionCard
            icon="musical-notes"
            title="Import Audio Files"
            body="Pick MP3, M4A, WAV, or FLAC from Files or iCloud Drive."
            disabled={busy}
            onPress={() => runImport('Opening Files…', () => importAudioFiles(true))}
          />
          <OptionCard
            icon="folder-open"
            title="Import a Folder"
            body="Scan a folder and bring in every song inside it."
            disabled={busy}
            onPress={() => runImport('Scanning folder…', importAudioFolder)}
          />
          <OptionCard
            icon="wifi"
            title="Wi-Fi Transfer"
            body="Send songs from a computer on the same network."
            disabled={busy}
            onPress={() => {
              void Haptics.selectionAsync();
              setModal({ kind: 'wifi' });
            }}
          />
          <OptionCard
            icon="sparkles"
            title="Load Demo Tracks"
            body="Add three short candy-colored songs so you can try playback immediately."
            disabled={busy}
            onPress={() => {
              void (async () => {
                if (busy) {
                  return;
                }
                setBusyLabel('Preparing demo tracks…');
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                try {
                  const added = await loadDemoLibrary();
                  if (added === 0) {
                    setModal({
                      kind: 'message',
                      title: 'Demo tracks ready',
                      body: 'The demo songs are already in your library.',
                    });
                  } else {
                    setLastAdded(added);
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }
                } finally {
                  setBusyLabel(null);
                }
              })();
            }}
          />
        </View>

        {busy ? (
          <View style={styles.status}>
            <ActivityIndicator color={colors.player} />
            <Text style={styles.statusText}>{busyLabel}</Text>
          </View>
        ) : null}

        {tracks.length > 0 ? (
          <View style={styles.success}>
            <Text style={styles.successTitle}>
              {tracks.length} {tracks.length === 1 ? 'song' : 'songs'} ready
            </Text>
            <Text style={styles.successBody}>
              {lastAdded > 0
                ? `${lastAdded} just added to your library.`
                : 'Your imported songs are waiting on the main page.'}
            </Text>
            <PressableScale
              accessibilityRole="button"
              onPress={onContinue}
              style={styles.continueButton}
            >
              <Text style={styles.continueLabel}>Continue to library</Text>
            </PressableScale>
          </View>
        ) : null}

        <PressableScale
          accessibilityRole="button"
          onPress={onSkip}
          style={styles.skip}
        >
          <Text style={styles.skipLabel}>
            {variant === 'add' ? 'Back to library' : 'Skip for now'}
          </Text>
        </PressableScale>
      </ScrollView>

      <SheetModal
        visible={modal?.kind === 'wifi'}
        title="Wi-Fi Transfer"
        body="Direct computer transfer is not available in this build yet. Put songs in Files or iCloud Drive, AirDrop them to this iPhone, then import them here."
        onClose={() => setModal(null)}
        actions={[
          {
            label: 'Import from Files',
            onPress: () => {
              setModal(null);
              void runImport('Opening Files…', () => importAudioFiles(true));
            },
          },
          {
            label: 'Got it',
            tone: 'secondary',
            onPress: () => setModal(null),
          },
        ]}
      />

      <SheetModal
        visible={modal?.kind === 'message'}
        title={modal?.kind === 'message' ? modal.title : ''}
        body={modal?.kind === 'message' ? modal.body : ''}
        onClose={() => setModal(null)}
        actions={[
          {
            label: 'OK',
            onPress: () => setModal(null),
          },
        ]}
      />
    </SafeAreaView>
  );
}

function OptionCard({
  icon,
  title,
  body,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
    >
      <GlassSurface style={styles.card}>
        <View style={styles.cardInner}>
          <View style={styles.iconWrap}>
            <Ionicons name={icon} size={22} color={colors.player} />
          </View>
          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardBody}>{body}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.faint} />
        </View>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  kicker: {
    marginTop: spacing.xl,
    color: colors.player,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
  options: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  card: {
    borderRadius: radii.lg,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.playerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  cardBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  status: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusText: {
    color: colors.muted,
    fontSize: 14,
  },
  success: {
    marginTop: spacing.lg,
    backgroundColor: colors.playerSoft,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  successTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  successBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  continueButton: {
    marginTop: spacing.xs,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.player,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueLabel: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '800',
  },
  skip: {
    marginTop: spacing.lg,
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  skipLabel: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: '600',
  },
});
