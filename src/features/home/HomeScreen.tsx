import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatShortDate, formatWeekday } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import MonoLabel from "@/ui/MonoLabel";
import RiseIn from "@/ui/RiseIn";
import StatusMessage from "@/ui/StatusMessage";
import { spacing } from "@/theme";

import AboutEtchCard from "./components/AboutEtchCard";
import HomeHeader from "./components/HomeHeader";
import SeedCard from "./components/SeedCard";
import SeedPacket from "./components/SeedPacket";
import WeeklyPresentCard from "./components/WeeklyPresentCard";
import useHomeSeeds from "./useHomeSeeds";

const cardTilts = [-0.6, 0.5, -0.4];

/** Home: today's packet (H.1), then today's seeds (H.0, H.2). */
const HomeScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const home = useHomeSeeds();
  const presents = useWeeklyPresents();
  // The oldest present that waits to be opened.
  const readyPresent = presents.ready.at(-1) ?? null;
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
            <SeedCard
              item={item}
              tilt={cardTilts[index % cardTilts.length]}
              onPress={() => drawFrom(item.seed.id)}
            />
          </RiseIn>
        ))}
      </View>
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
        <View style={styles.present}>
          <WeeklyPresentCard
            ready={readyPresent !== null}
            growingCount={presents.upcoming.flowers.length}
            arrivesAt={presents.upcoming.arrivesAt}
            presentWeekday={formatWeekday(presents.upcoming.arrivesOn)}
            onOpen={() =>
              readyPresent &&
              router.push({
                pathname: "/present/[arrivesOn]",
                params: { arrivesOn: readyPresent.arrivesOn },
              })
            }
          />
        </View>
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
