import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { daysBetween } from "@/domain/dates";
import { bouquetSpecies, thisWeeksBouquet } from "@/domain/weeklyPresents";
import useGiftsToSelf from "@/state/useGiftsToSelf";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatDaysAhead, formatMonthDay, formatPresentTime, formatShortDate } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import LockedPresentCard from "@/ui/LockedPresentCard";
import MonoLabel from "@/ui/MonoLabel";
import RiseIn from "@/ui/RiseIn";
import SeedPacketCard from "@/ui/SeedPacketCard";
import StatusMessage from "@/ui/StatusMessage";
import { spacing } from "@/theme";

import AboutEtchCard from "./components/AboutEtchCard";
import HomeHeader from "./components/HomeHeader";
import SeedPacket from "./components/SeedPacket";
import WeeklyPresentCard from "./components/WeeklyPresentCard";
import useHomeSeeds from "./useHomeSeeds";

/** Home: today's packet (H.1), then today's seeds (H.0, H.2). */
const HomeScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const home = useHomeSeeds();
  const presents = useWeeklyPresents();
  // Bouquets you sent yourself that have arrived and wait to be opened.
  const giftsToSelf = useGiftsToSelf();
  const giftToSelf = giftsToSelf[0] ?? null;
  // The oldest bouquet that waits to be opened, else the one opened this past Sunday.
  const readyPresent = presents.ready.at(-1) ?? null;
  // Else the latest opened bouquet (last week's), however long ago; none yet: the explainer.
  const latest = readyPresent ? null : (presents.opened[0] ?? null);
  const latestIsThisWeek = latest !== null && thisWeeksBouquet(presents.presents, presents.now) === latest;
  const [justOpened, setJustOpened] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const todayLabel = formatShortDate(new Date());

  const handleTorn = async () => {
    setOpenError(null);

    try {
      await home.openPacket();
      setJustOpened(true);
    } catch {
      setOpenError("Could not open the packet. Try again.");
    }
  };

  const drawFrom = (seedId: string) =>
    router.push({ pathname: "/draw", params: { seedId } });

  const renderBody = () => {
    if (home.loading && home.packet === null) {
      return <StatusMessage kind="loading" message="Getting today's seeds" />;
    }

    if (home.error) {
      return <StatusMessage kind="error" message={home.error} onRetry={home.reload} />;
    }

    if (!home.isOpen) {
      return (
        <>
          <SeedPacket
            firstSeedNumber={home.seeds[0]?.seed.number ?? 1}
            dateLabel={todayLabel}
            categories={home.seeds.map((item) => item.prompt.categoryId)}
            onTorn={handleTorn}
          />
          {openError && <StatusMessage kind="error" message={openError} />}
        </>
      );
    }

    return (
      <View style={styles.seeds}>
        {home.seeds.map((item, index) => (
          <RiseIn key={item.seed.id} animate={justOpened} delay={120 + index * 120}>
            <SeedPacketCard
              prompt={item.prompt}
              plantedSpeciesId={item.plantedFlower?.speciesId ?? null}
              onPress={() => drawFrom(item.seed.id)}
            />
          </RiseIn>
        ))}
      </View>
    );
  };

  const openBouquet = (arrivesOn: string) =>
    router.push({ pathname: "/present/[arrivesOn]", params: { arrivesOn } });

  // Ready to open, else the last opened bouquet, else (first week) the countdown explainer.
  const renderBouquet = () => {
    if (readyPresent) {
      return (
        <WeeklyPresentCard
          label="Weekly bouquet"
          title="Your bouquet is ready"
          species={bouquetSpecies(readyPresent.flowers, 4)}
          action={{ label: "Open", variant: "solid", hint: "Opens your weekly bouquet" }}
          onPress={() => openBouquet(readyPresent.arrivesOn)}
        />
      );
    }

    if (latest) {
      const count = latest.flowers.length;
      const next = formatDaysAhead(daysBetween(home.today, presents.upcoming.arrivesOn));

      return (
        <WeeklyPresentCard
          label={latestIsThisWeek ? "This week's bouquet" : "Your last bouquet"}
          title={`Your ${formatMonthDay(latest.arrivesOn)} bouquet`}
          subtitle={`${count} ${count === 1 ? "flower" : "flowers"} unlocked, next ${next}`}
          species={bouquetSpecies(latest.flowers, 4)}
          action={{ label: "View", variant: "outline", hint: "Shows your last bouquet" }}
          onPress={() => openBouquet(latest.arrivesOn)}
        />
      );
    }

    // First time, no bouquet yet: the countdown card explains the idea.
    return (
      <LockedPresentCard
        arrivesAt={presents.upcoming.arrivesAt}
        arrivesLabel={formatPresentTime(presents.upcoming.arrivesAt)}
        lockedCount={presents.upcoming.flowers.length}
      />
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}
      >
        <HomeHeader
          dateLabel={todayLabel}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenSettings={() => router.push("/settings")}
        />
        <MonoLabel style={styles.sectionLabel}>
          {home.isOpen ? "Today's seeds" : "Today's packet"}
        </MonoLabel>
        {renderBody()}
        {giftToSelf && (
          <View style={styles.present}>
            <WeeklyPresentCard
              label="A gift to yourself"
              title={giftToSelf.title}
              subtitle={giftsToSelf.length > 1 ? `And ${giftsToSelf.length - 1} more waiting` : "From you, a while ago"}
              species={giftToSelf.flowers.map((flower) => flower.speciesId)}
              action={{ label: "Open", variant: "solid", hint: "Opens the bouquet you sent yourself" }}
              onPress={() => router.push({ pathname: "/gift/[bouquetId]", params: { bouquetId: giftToSelf.id, mode: "home" } })}
            />
          </View>
        )}
        <View style={styles.present}>{renderBouquet()}</View>
      </ScrollView>
      <AboutEtchCard visible={aboutOpen} onDismiss={() => setAboutOpen(false)} />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: spacing.xl,
  },
  sectionLabel: {
    marginTop: 40,
    marginBottom: 14,
  },
  seeds: {
    gap: 14,
  },
  present: {
    marginTop: spacing.xl,
  },
});
