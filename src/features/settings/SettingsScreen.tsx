import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/state/AuthProvider";
import { errorMessage } from "@/state/errors";
import { usePlaceSaving } from "@/state/PlaceSavingProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import Avatar from "@/ui/Avatar";
import BackLink from "@/ui/BackLink";
import ConfirmSheet from "@/ui/ConfirmSheet";
import MonoLabel from "@/ui/MonoLabel";
import PaperScreen from "@/ui/PaperScreen";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import PresentTestingRows from "./components/PresentTestingRows";
import SettingsRow from "./components/SettingsRow";
import SettingsToggleRow from "./components/SettingsToggleRow";
import usePresentTesting from "./usePresentTesting";

type Pending = "logOut" | "startOver" | null;

/**
 * Settings (part of A.4): the account, the tour, log out, and saving sketch locations.
 * Dev builds add a reset for testing.
 */
const SettingsScreen = () => {
  const router = useRouter();
  const { account, profile, replayTour, logOut, deleteAccount } = useAuth();
  const placeSaving = usePlaceSaving();
  const presentTesting = usePresentTesting();
  const seedPacket = useTodaySeedPacket();
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isGuest = account?.isGuest ?? false;
  const name = profile?.displayName ?? "";

  const close = () => {
    setPending(null);
    setError(null);
  };

  const run = async (action: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError(null);

    try {
      // On success the root layout leaves this screen (the account status changes).
      await action();
    } catch (caught) {
      setError(errorMessage(caught, fallback));
      setBusy(false);
    }
  };

  const logOutSheet = isGuest
    ? {
        title: "Log out of this guest account?",
        message: "A guest account has no email or password, so you cannot log back in. Your flowers are gone after you log out.",
        confirmLabel: "Log out",
      }
    : {
        title: "Log out of Etch?",
        message: "Your flowers and bouquets stay saved to your account. Scheduled bouquets still send on time.",
        confirmLabel: "Log out",
      };

  return (
    <PaperScreen header={<BackLink label="Home" onPress={() => router.back()} />}>
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Settings
      </Text>

      <View style={styles.profile} accessible accessibilityLabel={`${name}, ${isGuest ? "guest" : account?.email ?? ""}`}>
        <Avatar size={56} />
        <View style={styles.profileText}>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.name}>{name}</Text>
          <Text style={styles.email}>{isGuest ? "Guest" : account?.email}</Text>
        </View>
      </View>

      <MonoLabel style={styles.section}>Account</MonoLabel>
      <SettingsRow
        label="Replay the tour"
        onPress={() => void run(replayTour, "Could not start the tour. Try again.")}
        disabled={busy}
      />
      {!isGuest && <SettingsRow label="Change password" onPress={() => router.push("/change-password")} />}
      <SettingsRow label="Log out" onPress={() => setPending("logOut")} />

      <MonoLabel style={styles.section}>Privacy</MonoLabel>
      <SettingsToggleRow
        label="Save sketch locations"
        description={
          placeSaving.savePlaces
            ? "Each new sketch keeps the spot where you planted it, so it shows on your map."
            : "New sketches save without a location. They show in your list, not on the map."
        }
        value={placeSaving.savePlaces}
        onValueChange={(next) => void placeSaving.setSavePlaces(next)}
        disabled={!placeSaving.ready}
      />

      {__DEV__ && (
        <>
          <MonoLabel style={styles.section}>For testing</MonoLabel>
          <PresentTestingRows
            now={presentTesting.now}
            shifted={presentTesting.shifted}
            bloomedCount={presentTesting.bloomedCount}
            onJumpToJustBefore={presentTesting.jumpToJustBefore}
            onJumpToPresent={presentTesting.jumpToPresent}
            onBackToRealTime={presentTesting.backToRealTime}
            onRelockAll={() => void presentTesting.relockAll()}
            busy={presentTesting.busy}
            error={presentTesting.error}
          />
          {seedPacket.packet?.openedAt && (
            <SettingsRow
              label="Close today's seed packet again"
              onPress={() =>
                void run(async () => {
                  await seedPacket.closePacket();
                  router.back();
                }, "Could not close the packet. Try again.")
              }
              disabled={busy}
              accessibilityHint="Home shows the packet to tear open again"
            />
          )}
          <SettingsRow
            label="Start over as a new user"
            tone="danger"
            onPress={() => setPending("startOver")}
            accessibilityHint="Deletes this account and its flowers, then opens the welcome screen"
          />
          <Text style={styles.devNote}>Only in development builds.</Text>
        </>
      )}

      {error && pending === null && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}

      <ConfirmSheet
        visible={pending === "logOut"}
        title={logOutSheet.title}
        message={logOutSheet.message}
        cancelLabel="Cancel"
        confirmLabel={logOutSheet.confirmLabel}
        onCancel={close}
        onConfirm={() =>
          void run(isGuest ? deleteAccount : logOut, "Could not log out. Try again.")
        }
        busy={busy}
        error={error}
      />
      <ConfirmSheet
        visible={pending === "startOver"}
        title="Start over as a new user?"
        message="This deletes this account, its flowers and its photos. Then the app opens the welcome screen, like a new install."
        cancelLabel="Cancel"
        confirmLabel="Delete and start over"
        onCancel={close}
        onConfirm={() => void run(deleteAccount, "Could not delete the account. Try again.")}
        busy={busy}
        error={error}
      />
    </PaperScreen>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.sm,
    color: colors.ink,
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  profileText: {
    flex: 1,
  },
  name: {
    ...textStyles.title,
    color: colors.ink,
  },
  email: {
    ...textStyles.caption,
    marginTop: 2,
    color: colors.inkMuted,
  },
  section: {
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  devNote: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.inkMuted,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.md,
    color: colors.danger,
  },
});
