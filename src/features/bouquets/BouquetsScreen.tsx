import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { WeeklyPresent } from "@/domain/weeklyPresents";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatMonthDay, formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import MonoLabel from "@/ui/MonoLabel";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import LockedPresentCard from "./components/LockedPresentCard";
import OpenedPresentRow from "./components/OpenedPresentRow";
import ReadyPresentCard from "./components/ReadyPresentCard";

/**
 * The Bouquets tab, for now the weekly presents only: presents ready to open,
 * the next one (locked, with a countdown to Sunday 9:00 am), then opened ones.
 */
const BouquetsScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { upcoming, ready, opened, loading, error, reload } = useWeeklyPresents();

  const openPresent = (present: WeeklyPresent) =>
    router.push({ pathname: "/present/[arrivesOn]", params: { arrivesOn: present.arrivesOn } });

  const renderBody = () => {
    if (loading && upcoming.flowers.length === 0 && opened.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    return (
      <>
        {ready.map((present) => (
          <View key={present.arrivesOn} style={styles.card}>
            <ReadyPresentCard
              arrivedLabel={formatMonthDay(present.arrivesOn)}
              count={present.flowers.length}
              onOpen={() => openPresent(present)}
            />
          </View>
        ))}

        <View style={styles.card}>
          <LockedPresentCard
            arrivesAt={upcoming.arrivesAt}
            arrivesLabel={formatPresentTime(upcoming.arrivesAt)}
            lockedCount={upcoming.flowers.length}
          />
        </View>

        {opened.length > 0 && (
          <>
            <MonoLabel style={styles.section}>Weekly presents</MonoLabel>
            {opened.map((present) => (
              <OpenedPresentRow
                key={present.arrivesOn}
                arrivedLabel={formatMonthDay(present.arrivesOn)}
                flowers={present.flowers}
                onPress={() => openPresent(present)}
              />
            ))}
          </>
        )}
      </>
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xs }]}
      >
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          Bouquets
        </Text>
        {renderBody()}
      </ScrollView>
    </View>
  );
};

export default BouquetsScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: spacing.xl,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  card: {
    marginTop: spacing.md,
  },
  section: {
    marginTop: spacing.xl,
  },
});
