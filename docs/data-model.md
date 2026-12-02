# Etch data model and code structure

The shared vocabulary, the target Supabase schema, and how the code is organized.
Read this before you add a table, a type, a route or a feature folder.

Status (2026-11-18): the app runs on Supabase behind the interfaces in
`src/data/repositories.ts`. The tables for task 1 and accounts exist in
`supabase/migrations/`. Tables marked "later" do not exist yet. Setup, keys and test
flows: [supabase.md](supabase.md).

## 1. Naming rules (how tensions get resolved)

1. **Name an entity by what it is and what happens to it over time, not by a screen label.** UI copy can change in one string. Data names live in migrations, APIs and shared links.
2. **Name the parts, so that each word has one meaning in code.** If a UI word means two things, the code uses two words.
3. **Derive states, do not store them, when they follow from timestamps.** For example, "growing" = `bloomed_at is null`. One source of truth prevents states that contradict each other.
4. **Never put UI copy in data names.** "Sketches" (tab), "Today's pick", "Your present is ready" are copy, not concepts.
5. **One word, one concept, everywhere:** DB column, TS field, function name and route use the same root word.

Applied to the sketch/flower tension: the object grows, blooms, has a species, goes into bouquets and is soft-deleted. That makes it a **flower**. Its drawing photo is the **artwork**. Its second photo is the **inspo photo**. The tab label "Sketches" stays as UI copy only.

## 2. Glossary (the team's shared vocabulary)

| Term | Meaning | UI copy that refers to it |
|---|---|---|
| **Prompt** | A reusable idea in the global catalog, for example "Find something that repeats." | (never shown alone) |
| **Prompt category** | The kind of prompt: `texture`, `pattern`, `color`. Decides the default species. | "Texture", "Pattern", "Color" |
| **Seed** | One prompt issued to one user, with a per-user number. | "seed", "Seed 14" |
| **Seed packet** | A user's daily set of 3 seeds. It opens (tears) once. | "Today's packet", "Today's seeds" |
| **Flower** | What a user plants: artwork + inspo photo + place, optionally from a seed. Grows, then blooms. | "sketch", "flower", "Plant sketch", "Sketches" tab |
| **Artwork** | The photo of the user's drawing. | "Artwork", "the artwork", "Your artwork" |
| **Inspo photo** | The photo of what inspired the drawing (usually the place). | "Inspo pic", "the place" |
| **Place** | Where the flower was planted: name + coordinates. A property of the flower, not a separate entity yet. | "Stow Lake path" |
| **Species** | The flower art that a flower shows: pressed larkspur, geranium, cherry blossom, orchid, lotus, watercolor sprig. | "Grows a geranium" |
| **Growing / bloomed** | Flower lifecycle. A growing flower is locked. Its weekly present arrives the first Sunday at 9:00 am (local time) after planting; the flower blooms (unlocks) when the user opens that present. | "Growing", "Unlocks Sunday at 9:00 am", "Bloomed" |
| **Bouquet** | Up to 7 flowers + a title + an optional note. `personal` (the user made it) or `weekly` (Etch made it: the weekly present). | "bouquet", "weekly bouquet", "your present" |
| **Delivery** | One send of a bouquet to one recipient (me, a contact, a link), now or scheduled. Has a share token. | "Send", "Send later", "Scheduled", "Sent", "Received" |
| **Account** | Who is signed in: a Supabase Auth user. Email + password, or a **guest** (Supabase anonymous user, no email). Apple and Google come later. | "Create an account", "Log in" |
| **Profile** | The user's app identity: display name, tour state, later handle and preferences. Exists once the user has picked a name. | "Settings", "What should we call you?" |
| **Tour** | The onboarding walk-through (O.1 to O.7). It plants a real first flower. | "Skip tour", "Replay the tour" |

"Created" and "Received" are views, not tables: Created = my `personal` bouquets, Received = deliveries to me.

## 3. Target schema (Supabase Postgres)

How to read the schema:
- **PK (primary key):** the column that identifies each row. It is unique and never empty (`flowers.id`).
- **FK (foreign key):** a column that holds another table's PK, as a reference (`flowers.seed_id` → `seeds.id`). The database rejects a reference to a row that does not exist.
- After an FK, the delete rule: `cascade` = delete this row too; `set null` = keep this row and clear the reference; `restrict` = do not allow the delete.
- `unique`: no two rows have the same value(s). `check`: a rule that each row must satisfy. `index`: a lookup structure that makes a query fast.
- `null` after a column: the value can be empty. Columns without it are required.

Conventions:
- Tables: plural `snake_case`. Join tables: `<owner>_<items>` (`bouquet_flowers`).
- User data PK: `id uuid`, **generated on the client** (`Crypto.randomUUID()`), so records made offline keep their IDs when they sync.
- Catalog PK: a readable `text` slug (`'texture'`, `'geranium'`). The app also uses the slug as the art asset key.
- FKs: `<singular>_id`. Ownership is always `user_id` (one RLS rule everywhere: `user_id = auth.uid()`).
- Times: `timestamptz`, named by the past event: `planted_at`, `bloomed_at`, `opened_at`, `sent_at`, `canceled_at`, `deleted_at`. Future times: `scheduled_for`. Calendar dates: `date`, named `<verb>_on` (`issued_on`, the user's local date).
- Closed value sets: `text` + `check` constraint, not Postgres `enum` (a new value is one migration line, and values can be removed).
- Photos: store the **storage path**, never a URL. URLs are signed on read.
- Every user table has `created_at`, and `updated_at` where rows change.

### Catalogs (global, read-only for clients)

```
flower_species     id text PK ('pressed-larkspur'), display_name text, created_at
prompt_categories  id text PK ('texture'), display_name text, default_species_id text FK flower_species
prompts            id uuid PK, category_id text FK prompt_categories, body text, example_image_path text null,
                   is_active bool default true, created_at
```

### Seeds (task 1)

```
seed_packets  id uuid PK, user_id uuid FK profiles cascade, issued_on date, opened_at timestamptz null, created_at
              unique (user_id, issued_on)
seeds         id uuid PK, user_id uuid FK profiles cascade, packet_id uuid FK seed_packets cascade,
              prompt_id uuid FK prompts, number int, position smallint (0..2), created_at
              unique (user_id, number), unique (packet_id, position)
```
- `number` is the per-user running count (Seed 1 on the first day). The DB function `issue_seed_packet(issued_on, prompt_ids)` returns the day's packet, or creates it and allocates numbers in one transaction, so two devices cannot make the same number. The app picks the prompts (`promptsForDay`).
- Composite foreign keys (`(packet_id, user_id)`, `(seed_id, user_id)`) make sure that a seed and a flower can only point at rows of the same user.
- `user_id` on `seeds` repeats the packet's owner on purpose: simpler RLS and queries.

### Flowers (task 1)

```
flowers  id uuid PK, user_id uuid FK profiles cascade, seed_id uuid FK seeds set null NULL,
         species_id text FK flower_species,
         artwork_path text, artwork_width int, artwork_height int,
         inspo_path text, inspo_width int, inspo_height int,
         place_name text null, latitude double precision null, longitude double precision null,
         planted_at timestamptz, bloomed_at timestamptz null, deleted_at timestamptz null,
         created_at, updated_at
         check ((latitude is null) = (longitude is null))
         index (user_id, planted_at desc) where deleted_at is null
```
- `seed_id` is nullable: the design has flowers with "No seed" (3.2, Library steps).
- `species_id` is a **snapshot** taken at planting. A later change to the category-to-species mapping does not change old flowers.
- Width and height are stored because the design has a landscape artwork layout (3.13h) and the detail card changes shape (2.10).
- `planted_at` (the moment the user planted) differs from `created_at` (the moment the row reached the server, maybe later when offline).
- **Soft delete** (`deleted_at`): the design says deleted flowers leave the map and list, but "Bouquets you've sent or scheduled keep them" (A.6). A purge job removes rows and photos when no bouquet references them, and at account deletion.
- Lifecycle is derived: growing = `bloomed_at is null`. No `status` column.
- Place stays as columns now. If the app later needs shared places (filters such as "Parks" in 3.2, place pages), add a `places` table and a `place_id`. The flower columns stay as the capture-time snapshot. For radius queries, add a PostGIS `geography` column generated from `latitude`/`longitude`.
- Storage: private bucket `flower-photos`, paths `{user_id}/{flower_id}/artwork.jpg` and `{user_id}/{flower_id}/inspo.jpg`.

### Bouquets and deliveries (task 3; tables in `supabase/migrations/20261129120000_bouquets.sql`)

```
bouquets          id uuid PK, user_id uuid FK profiles cascade, kind text check in ('personal','weekly'),
                  title text (1 to 60 chars), note text null check (char_length(note) <= 300),
                  created_at, updated_at, deleted_at null
                  unique (id, user_id)
bouquet_flowers   bouquet_id uuid, flower_id uuid, user_id uuid (the owner), position smallint (0..6),
                  species_id text FK flower_species (copied from the flower by a trigger)
                  PK (bouquet_id, flower_id), unique (bouquet_id, position)
                  FK (bouquet_id, user_id) bouquets cascade, FK (flower_id, user_id) flowers cascade (flowers are soft-deleted; a hard delete only comes with the account)
                  -- max 7 per bouquet: trigger
deliveries        id uuid PK, bouquet_id uuid, user_id uuid (the sender), FK (bouquet_id, user_id) bouquets cascade,
                  recipient_user_id uuid FK profiles null, recipient_label text null,
                  sender_name text null (the sender's name when sent),
                  channel text check in ('self','sms','whatsapp','email','link'),
                  share_token text unique, scheduled_for timestamptz null,
                  sent_at null, opened_at null, canceled_at null, created_at
```
- `bouquets.user_id` = the user whose flowers it holds. For a weekly present, that is the user who receives it. `kind = 'weekly'` means "from Etch".
- The composite keys keep a bouquet to its owner's flowers, as for seeds. `species_id` on `bouquet_flowers` and `sender_name` on `deliveries` are copies, so a recipient can draw the bouquet and see who sent it without reading the sender's flowers (photos, places) or profile.
- RLS: owners read and write their own rows. A recipient reads a bouquet, its `bouquet_flowers` and their own delivery once it is delivered to them (sent or past `scheduled_for`) and not canceled, through the `security definer` helper `is_bouquet_delivered_to_me`.
- Bouquet states (draft, scheduled, sent) and delivery states (scheduled, sent, opened, canceled) are **derived** from the delivery timestamps (`src/domain/bouquets.ts`). Until a job sends scheduled bouquets, a delivery whose `scheduled_for` has passed counts as sent. "Cancel delivery" sets `canceled_at`, so the bouquet becomes a draft again (3.9b).
- A recipient without the app opens `etch.app/b/<share_token>` (3.17). A `security definer` RPC `get_bouquet_by_token` returns only what that page shows. When a recipient with an account opens it, the app sets `recipient_user_id`, and the bouquet shows in their Received tab ("Their copy saves to Received").
- Blooming: when the user opens a weekly delivery, the app sets `bloomed_at` on that bouquet's flowers. A scheduled Edge Function makes each user's weekly bouquet and delivery.
- Until then (now): the weekly present is derived, not stored. `src/domain/weeklyPresents.ts` groups flowers by `nextPresentAfter(planted_at)` (the next Sunday 9:00 am). A present is `growing` before that time, `ready` after it, and `opened` once all its flowers have `bloomed_at`. "Open present" sets `bloomed_at` (`FlowerRepository.bloom`).

### Profiles and preferences

```
profiles      id uuid PK = auth.users.id cascade, display_name text (1 to 40 chars),
              tour_finished_at timestamptz null, created_at, updated_at
              later: handle citext unique null, weekly_present_alert_enabled bool default true,
                     deletion_requested_at timestamptz null
push_tokens   (later, for alerts) id uuid, user_id, token text unique, platform text, created_at
```
- `tour_finished_at` null = the app shows the tour. Finishing or skipping it sets the time. "Replay the tour" clears it.
- Guest = Supabase anonymous auth. Do not store a separate `is_guest` flag; `auth.users.is_anonymous` already has it.
- The DB function `delete_my_account()` deletes the caller's auth user now (for "Start over" and guest log out). Cascades remove all rows. The app removes the photos first, because SQL cannot delete storage files.
- Device-only settings (daily seed widget, location permission, the "Save sketch locations" toggle) stay on the device, not in `profiles`. "Save sketch locations" (`savePlaces` in code) is saved with AsyncStorage behind `DevicePreferencesRepository` (`src/data/device/`). When it is off, new flowers have no `place_name`, `latitude` or `longitude`.
- Account deletion sets `deletion_requested_at`. A job hard-deletes after 30 days (A.7: "Log back in within 30 days to undo"). Cascades remove everything, so shared links stop working.

### RLS summary
- User tables: read and write only where `user_id = auth.uid()`.
- Catalogs: read for every authenticated user. No client writes.
- Deliveries: readable by the bouquet owner and by `recipient_user_id`. Link access only through the token RPC.

## 4. TypeScript mirror (now)

- `src/domain/types.ts`: one type per table, singular PascalCase, camelCase fields: `FlowerSpecies`, `PromptCategory`, `Prompt`, `SeedPacket`, `Seed`, `Flower`, `Profile`, plus `Account` (from Supabase Auth). Later: `Bouquet`, `BouquetFlower`, `Delivery`.
- Branded IDs so that a seed ID cannot go where a flower ID belongs: `type FlowerId = string & { readonly __brand: 'FlowerId' }` (same for `SeedId`, `SeedPacketId`, `PromptId`, `UserId`). Catalog IDs are string-literal unions: `type SpeciesId = 'pressed-larkspur' | ...`, `type PromptCategoryId = 'texture' | 'pattern' | 'color'`.
- Times are ISO strings (`plantedAt: string`). Local dates are `'YYYY-MM-DD'` strings (`issuedOn`).
- Photos: `artwork: Photo`, `inspo: Photo`, where `Photo = { path: string; width: number; height: number }`. `path` is the storage path in the bucket (`<userId>/<flowerId>/artwork.jpg`). The hook `usePhotoSource(photo)` (`src/state/`) gets a signed URL; components use `StoredPhoto`. Screens never build URIs.
- Mapping between DB rows (snake_case) and domain types happens only in `src/data/supabase/rows.ts`. Screens never see snake_case.

## 5. Code structure

Route files do **not** hold the code. Each one only reads its params and renders one screen component. The code is split into layers and feature folders:

```
src/app/                    routes only (thin; see the example below)
src/features/               one folder per product area; a screen + its own components and hooks
  home/
    HomeScreen.tsx                 layout + wiring for H.0 / H.1 / H.2
    components/HomeHeader.tsx      wordmark (opens AboutEtchCard), date, settings button
    components/AboutEtchCard.tsx   "Why etch?" note card that spins out of the wordmark
    components/SeedPacket.tsx      kraft packet + tear animation
    components/WeeklyPresentCard.tsx  "Your present is ready" with Open; before Sunday 9am Home shows ui/LockedPresentCard
    useHomeSeeds.ts                today's packet + which seeds have a flower planted today
  plant/
    DrawScreen.tsx                 "Draw it on paper": the picked seed as an opened packet (ui/OpenSeedPacket.tsx:
                                   flower, prompt, the steps from drawGuide.ts), then "I've drawn it"
    PlantScreen.tsx                "Snap both" layout + wiring (2.2 to 2.6)
    components/CameraStage.tsx     the live CameraView, or the camera permission request
    components/CaptureSlot.tsx     one slot (active / waiting / taken, retake)
    components/PlantActions.tsx    shutter + library, then "Retake both" + "Plant sketch"
    components/PlantingOverlay.tsx "Getting your location", then "Planting your sketch", while it plants
    usePlantCapture.ts             slot state machine, camera permission, library fallback
    usePlaceLookup.ts              location permission + position + reverse geocode; waitForPlace for "Plant sketch"
    components/PermissionSheet.tsx "Turn on camera?" then "Turn on location?", each before its system prompt (O.4, O.5)
  flowers/
    FlowersScreen.tsx              Map / List switch (2.7, 2.8, 2.8b, 2.9)
    FlowerDetailScreen.tsx         detail + delete (2.10, 2.11)
    components/FlowerList.tsx, FlowerListRow.tsx, GrowingFlowerSheet.tsx,
               PlantedToast.tsx,
               OverlayCard.tsx (card over the map or the empty list),
               EmptyFlowers.tsx ("No sketches yet"), LocationOffCard.tsx (location permission off),
               PlacesOffBanner.tsx ("Save sketch locations" off in Settings)
    useFlowerSections.ts           groups flowers by day for the list ("Today", "Yesterday", dates)
    growth.ts                      growth progress and bloom timing for growing flowers
  auth/
    WelcomeScreen.tsx              A.1: "Create an account" or "Log in" (email; no guest, Apple or Google)
    EmailScreen.tsx                A.2: email + password, "Create account" or "Log in" (no "Forgot password?" yet)
    NameScreen.tsx                 name step after a new email account
    components/ConceptRow.tsx, NameStep.tsx, PasswordRules.tsx
    passwordRules.ts               password rules for a new account (checked on submit, listed under the field)
  onboarding/
    TourStartScreen.tsx (O.1), PickSeedScreen.tsx (O.2), DrawItScreen.tsx (O.3),
    PlantedScreen.tsx (O.6), ShareScreen.tsx (O.7); O.4 and O.5 reuse PlantScreen with a `tour` prop
    components/StepHeader.tsx
    useFinishTour.ts               "Skip tour" and "Go to Home"
  settings/
    SettingsScreen.tsx             part of A.4: profile, replay the tour, log out (A.5), "Save sketch locations", dev-only "Start over"
    components/SettingsRow.tsx, SettingsToggleRow.tsx
  bouquets/
    BouquetsScreen.tsx             the Bouquets tab: Created / Received switch (3.8, 3.10). Created lists the bouquets
                                   you made with Scheduled / Draft / Sent chips (empty state 3.1); Received lists Etch's
                                   weekly presents under the next one's countdown, then bouquets from friends
    BouquetDetailScreen.tsx        one bouquet you made: scheduled, draft or sent (3.9) + "Cancel delivery" (3.9b)
    GiftScreen.tsx                 a bouquet you made as its recipient sees it: the GIF a friend got ("Watch the GIF", share again), or the in-app reveal of a gift to yourself (from Home)
    compose/                       make, edit, send or reschedule a bouquet (3.2 to 3.7b), shared draft in ComposeProvider:
                                   PickFlowersScreen (3.2, 3.2b), NoteScreen (3.3), PreviewScreen (3.4, 3.4b, 3.5),
                                   ShareScreen (3.6, 3.6b, 3.7b: preview card, Send to, app tiles),
                                   ScheduleChip + ScheduleSheet (3.6c, also Reschedule on 3.9: system wheel), SentScreen (3.7)
    useBouquetLists.ts, useBouquet.ts, bouquetCopy.ts (status and subtitle copy)
    WeeklyPresentScreen.tsx        one present: locked with a countdown, "Open present", then the wrapped bouquet with
                                   Etch's note on a string (3.12, 3.12b); tap the bouquet for the sketches (3.13)
    presentCopy.ts                 the note Etch writes (pieces drawn, miles walked)
    components/PresentLocked.tsx, BouquetRow.tsx (any bouquet, with its chip),
               BouquetStatusChip.tsx, EmptyCreated.tsx
src/ui/                     shared building blocks with no feature knowledge:
                            PaperCard + CrimpEdge (crimped paper), PillButton, MonoLabel, BackLink,
                            BottomSheet, ConfirmSheet, SegmentedControl (Map / List),
                            StatusMessage
                            (loading / error / empty), TabBar, GlowBackground, SpeciesArt, RiseIn,
                            PlaceholderScreen, PaperScreen (paper + glows + header + footer), TextField,
                            TextLink, HeaderAction, map/FlowerMap + map/FlowerArt (zoom-scaled; a bloom is centered on its coordinate, a stem stands on it), drawn as map/FlowerPin over the map on iOS (react-native-maps issue #5918) and as map/FlowerMarker on Android, icons.tsx,
                            art.ts (bundled art by catalog slug, and the point of each art that sits on the map coordinate), format.ts (dates and times as UI copy),
                            useReduceMotion.ts, Avatar (the shared artist avatar),
                            StoredPhoto + PhotoPair (flower photos; they read usePhotoSource),
                            Countdown (a live lock countdown; it reads useNow),
                            SeedPacketCard (a seed as a kraft packet: Home, tour O.2), OpenSeedPacket + drawGuide
                            (the opened packet: flower, prompt, steps: the draw screen, tour O.3),
                            PresentReveal + NoteTag + NoteCard + PresentGallery (an opened bouquet, its note and
                            its sketches; Bouquets, and the tour's sample bouquet), PhotoPair (a photo or local art),
                            TapHint (a floating "Tap to view sketches" tip), WrappedBouquet (the bouquet: sleeves or loose stems, the satin bow; Bouquets, tour O.7),
                            LockedPresentCard + LockedBuds (the next present's countdown, on Home and Bouquets)
src/state/                  AuthProvider + useAuth (status: loading, signedOut, needsName, touring, ready);
                            FlowersProvider + useFlowers / useFlower(id); SeedPacketProvider + useTodaySeedPacket;
                            PlaceSavingProvider + usePlaceSaving ("Save sketch locations" in Settings);
                            usePhotoSource (signed photo URLs, batched);
                            ClockProvider + useNow (the app clock, ticks on minute boundaries; dev builds can shift it in Settings);
                            useWeeklyPresents (presents derived from flowers + the clock, and `open`)
                            useGiftsToSelf (bouquets sent to "Me" that arrived and are not opened yet)
src/data/                   repositories.ts (interfaces), supabase/ (client, rows, repositories, photo storage),
                            device/ (device-only settings in AsyncStorage)
src/domain/                 types.ts, catalog.ts, flowerLifecycle.ts, weeklyPresents.ts, seedPackets.ts (pure functions, no React)
src/theme/                  colors.ts, typography.ts, spacing.ts, index.ts
```

Rules for each layer:
- **Route file** (`src/app/`): read params with `useLocalSearchParams`, convert them to typed IDs, render `<SomethingScreen />`. No styles, no data access, about 10 to 20 lines.
- **Screen** (`features/*/*Screen.tsx`): layout and wiring. It gets data from hooks and passes props down. It handles navigation (`router.push`).
- **Feature component** (`features/*/components/`): presentational. Props in, callbacks out. It does not call repositories or the router.
- **Hook** (`features/*/use*.ts`, `state/`): state and side effects (camera, location, repository calls). Returns `{ data, loading, error, actions }`.
- **`ui/`**: shared visual pieces. A component moves here only when two or more features use it.
- **`domain/`** and **`data/`**: no React. `domain/` is pure, so we can unit-test it later.
- **Import direction:** `app → features → ui / state → data → domain`. Never upward. Features do not import from each other; shared code goes to `ui/` or `domain/`. This keeps task 2 and task 3 work from breaking task 1.
- **Size guide:** a component file longer than about 150 lines is a sign to split it.
- **Imports:** add the `@/*` path alias to `tsconfig.json` (`"baseUrl": "."`, `"paths": { "@/*": ["src/*"] }`; Expo CLI supports it by default). Example: `import { PillButton } from "@/ui/PillButton"`.

Example route file:
```tsx
// src/app/flower/[flowerId].tsx
import { useLocalSearchParams } from "expo-router";

import { toFlowerId } from "@/domain/types";
import FlowerDetailScreen from "@/features/flowers/FlowerDetailScreen";

const FlowerDetailRoute = () => {
  const { flowerId } = useLocalSearchParams<{ flowerId: string }>();

  return <FlowerDetailScreen flowerId={toFlowerId(flowerId)} />;
};

export default FlowerDetailRoute;
```

Data layer files:
```
src/data/repositories.ts                       all repository interfaces
src/data/supabase/client.ts                    createClient (AsyncStorage sessions, refresh while active), requireUserId
src/data/supabase/rows.ts                      row types (snake_case) + mappers to domain types
src/data/supabase/supabaseFlowerRepository.ts, supabaseSeedPacketRepository.ts
src/data/supabase/supabaseAccountRepositories.ts   AuthRepository + ProfileRepository
src/data/supabase/photoStorage.ts              upload, remove, signed URLs (cached for 1 hour)
src/data/index.ts                              picks the implementation: the only file to change for another backend
supabase/migrations/                           the schema, RLS policies, functions, storage bucket, catalog rows
scripts/demo-account/reset.mjs                 fills the shared demo account (npm run demo:reset)
```
- Repository interfaces: `FlowerRepository { list(); get(id); plant(input); remove(id); bloom(ids, at); unbloom(ids) }`, `SeedPacketRepository { getOrIssue(issuedOn); open(packetId); getSeeds(ids) }`, `AuthRepository`, `ProfileRepository`, `PhotoRepository`., `BouquetRepository { listCreated(); listReceived(); get(id); cancelDelivery(id); create(input); update(id, input); send(bouquetId, input); reschedule(deliveryId, at) }`
- `remove` is a soft delete (`deletedAt`), the same as the schema. The photos stay for bouquets.
- `plant` uploads both photos, then inserts the row. If the insert fails, it removes the photos again.

Routes (`src/app/`):
```
_layout.tsx              root Stack; fonts; providers; Stack.Protected guards by account status:
                         signedOut: welcome, email. needsName: name. touring: onboarding/.
                         ready: (tabs), plant, flower/[flowerId], settings
welcome.tsx, email.tsx (?mode=logIn), name.tsx
                         account screens (A.1, A.2, name step); change-password.tsx (Settings)
onboarding/              the tour: index (O.1), seed (O.2), draw (O.3), snap (O.4, O.5), planted (O.6), share (O.7)
(tabs)/_layout.tsx       Tabs + custom TabBar (labels: Home, Sketches, Bouquets)
(tabs)/index.tsx         Home (H.0, H.1, H.2)
(tabs)/flowers.tsx       the "Sketches" tab: Map / List (2.7, 2.8, 2.8b, 2.9); ?plantedFlowerId= shows the 2.7 toast
(tabs)/bouquets.tsx      Created / Received (making personal bouquets comes with task 3)
plant.tsx                "Snap both" modal (2.2 to 2.6); ?seedId= optional (a flower can have no seed)
flower/[flowerId].tsx    flower detail + delete confirm (2.10, 2.11)
present/[arrivesOn].tsx  one weekly present (locked, ready, or the gallery); arrivesOn = the Sunday, "YYYY-MM-DD"
gift/[bouquetId].tsx     a bouquet you made, played as a gift (full-screen modal)
bouquet/[bouquetId].tsx  a bouquet you made or received (3.9, 3.9b)
compose/                 full-screen modal stack: index (pick flowers), note, preview, share, sent (3.2 to 3.7b);
                         ?bouquetId= edits or sends one
settings.tsx             Settings (part of A.4)
```
Route names use the concept (`flowers`, `plant`, `flower/[flowerId]`). The labels use the copy ("Sketches", "Snap both"). Each route file renders one screen from `src/features/`.

