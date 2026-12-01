// Resets the shared demo account to a known state: about two weeks of seed
// packets and flowers, some bloomed and some growing, around San Francisco.
//
// Run from the etch folder:  npm run demo:reset
// It reads .env (see .env.example). It needs SUPABASE_SECRET_KEY, which skips
// row-level security. Run it only on your own computer. Never ship that key.
//
// Run it again at any time. Each run deletes the demo account's data and
// writes the same data again, with dates relative to today.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createClient } from "@supabase/supabase-js";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "..", "..", "assets");
const bucket = "flower-photos";
const timeZone = "America/Los_Angeles";

const required = (name) => {
  const value = process.env[name];

  if (!value) {
    console.error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }

  return value;
};

const url = required("EXPO_PUBLIC_SUPABASE_URL");
const secretKey = required("SUPABASE_SECRET_KEY");
const email = required("DEMO_ACCOUNT_EMAIL").trim().toLowerCase();
const password = required("DEMO_ACCOUNT_PASSWORD");

const admin = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const check = ({ data, error }, what) => {
  if (error) {
    throw new Error(`${what}: ${error.message}`);
  }

  return data;
};

// Dates ---------------------------------------------------------------------

/** "YYYY-MM-DD" in the demo time zone. */
const localDate = (date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T12:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

/** An ISO timestamp for a local date and time in the demo time zone. */
const at = (isoDate, hours, minutes) => {
  const guess = new Date(`${isoDate}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00Z`);
  const offset = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(guess)
    .find((part) => part.type === "timeZoneName").value; // for example "GMT-08:00"
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(offset);
  const offsetMinutes = match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : 0;

  return new Date(guess.getTime() - offsetMinutes * 60 * 1000).toISOString();
};

/**
 * Same rule as nextPresentAfter in src/domain/flowerLifecycle.ts: the next Sunday
 * at 9:00 am after planting (a Sunday planting before 9:00 am joins that day's present).
 */
const bloomsOn = (plantedOn, [hour, minute]) => {
  const weekday = new Date(`${plantedOn}T12:00:00Z`).getUTCDay();
  const beforeNine = hour * 60 + minute < 9 * 60;

  return addDays(plantedOn, weekday === 0 && beforeNine ? 0 : (0 - weekday + 7) % 7 || 7);
};

// Photos ----------------------------------------------------------------------

/** Width and height from a JPEG file (the SOF marker). */
const jpegSize = (bytes) => {
  let offset = 2;

  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);

    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }

    offset += 2 + length;
  }

  throw new Error("Not a JPEG file.");
};

const loadPhoto = (path) => {
  const bytes = readFileSync(path);

  return { bytes, ...jpegSize(bytes) };
};

// Add more pairs (and files in ./photos) for more variety.
const photoPairs = [
  { artwork: join(here, "photos", "stow-lake-artwork.jpg"), inspo: join(here, "photos", "stow-lake-inspo.jpg") },
  { artwork: join(here, "photos", "stow-lake-artwork.jpg"), inspo: join(assets, "prompts", "texture-example.jpg") },
  { artwork: join(here, "photos", "stow-lake-artwork.jpg"), inspo: join(assets, "prompts", "pattern-example.jpg") },
  { artwork: join(here, "photos", "stow-lake-artwork.jpg"), inspo: join(assets, "prompts", "color-example.jpg") },
].map((pair) => ({ artwork: loadPhoto(pair.artwork), inspo: loadPhoto(pair.inspo) }));

// The demo data -----------------------------------------------------------------

const displayName = "Sam";
const packetDays = 13; // packets for the 13 days before today; the app issues today's

// daysAgo: when it was planted. seed: which seed of that day's packet (null: no seed).
const flowerPlan = [
  { daysAgo: 13, time: [10, 12], seed: 0, place: "Stow Lake path", lat: 37.77, lng: -122.477 },
  { daysAgo: 12, time: [16, 40], seed: 1, place: "Japanese Tea Garden", lat: 37.7702, lng: -122.4703 },
  { daysAgo: 11, time: [12, 5], seed: 2, place: "Conservatory of Flowers", lat: 37.7718, lng: -122.4605 },
  { daysAgo: 10, time: [17, 30], seed: 0, place: "Twin Peaks overlook", lat: 37.7544, lng: -122.4477 },
  { daysAgo: 9, time: [9, 50], seed: 1, place: "Dolores Park", lat: 37.7596, lng: -122.4269 },
  { daysAgo: 8, time: [15, 15], seed: null, place: "Ocean Beach steps", lat: 37.7694, lng: -122.5107 },
  { daysAgo: 7, time: [11, 0], seed: 2, place: "Lands End trail", lat: 37.7849, lng: -122.505 },
  { daysAgo: 6, time: [18, 20], seed: 0, place: "Bernal Hill", lat: 37.743, lng: -122.4148 },
  { daysAgo: 5, time: [13, 45], seed: 1, place: "Balmy Alley murals", lat: 37.7524, lng: -122.4125 },
  { daysAgo: 4, time: [16, 26], seed: 2, place: "Rose garden gate", lat: 37.7722, lng: -122.4547 },
  { daysAgo: 2, time: [10, 30], seed: 0, place: "Crissy Field", lat: 37.8039, lng: -122.4648 },
  { daysAgo: 1, time: [14, 10], seed: 1, place: "Alamo Square", lat: 37.7764, lng: -122.4346 },
];

// Steps -------------------------------------------------------------------------

const findOrCreateUser = async () => {
  for (let page = 1; ; page += 1) {
    const { users } = check(await admin.auth.admin.listUsers({ page, perPage: 200 }), "List users");
    const found = users.find((user) => user.email?.toLowerCase() === email);

    if (found) {
      // Keep the password in step with .env.
      check(await admin.auth.admin.updateUserById(found.id, { password, email_confirm: true }), "Update demo user");

      return found.id;
    }

    if (users.length < 200) {
      break;
    }
  }

  const { user } = check(
    await admin.auth.admin.createUser({ email, password, email_confirm: true }),
    "Create demo user",
  );

  return user.id;
};

const wipe = async (userId) => {
  // Photos first: the database does not delete storage files.
  const folders = check(await admin.storage.from(bucket).list(userId, { limit: 1000 }), "List photo folders");
  const paths = [];

  for (const folder of folders) {
    const files = check(
      await admin.storage.from(bucket).list(`${userId}/${folder.name}`, { limit: 100 }),
      "List photos",
    );

    paths.push(...files.map((file) => `${userId}/${folder.name}/${file.name}`));
  }

  if (paths.length > 0) {
    check(await admin.storage.from(bucket).remove(paths), "Remove photos");
  }

  // Deleting the profile cascades to seed packets, seeds, flowers, bouquets and deliveries.
  check(await admin.from("profiles").delete().eq("id", userId), "Delete profile");

  return paths.length;
};

const loadPrompts = async () => {
  const prompts = check(
    await admin.from("prompts").select("id, category_id, prompt_categories(default_species_id)").eq("is_active", true).order("id"),
    "Load prompts",
  );
  const byCategory = (categoryId) => prompts.filter((prompt) => prompt.category_id === categoryId);
  const categories = ["texture", "pattern", "color"].map(byCategory);

  if (categories.some((list) => list.length === 0)) {
    throw new Error("The prompts table is missing a category. Run the migrations first.");
  }

  return categories;
};

const write = async (userId) => {
  const today = localDate(new Date());
  const categories = await loadPrompts();

  check(
    await admin.from("profiles").insert({ id: userId, display_name: displayName, tour_finished_at: at(addDays(today, -packetDays), 9, 0) }),
    "Write profile",
  );

  // Seed packets, oldest first, so seed numbers count up.
  const packets = [];
  const seeds = [];
  let number = 1;

  for (let daysAgo = packetDays; daysAgo >= 1; daysAgo -= 1) {
    const issuedOn = addDays(today, -daysAgo);
    const packetId = crypto.randomUUID();

    packets.push({ id: packetId, user_id: userId, issued_on: issuedOn, opened_at: at(issuedOn, 8, 45), created_at: at(issuedOn, 8, 0) });
    categories.forEach((prompts, position) => {
      seeds.push({
        id: crypto.randomUUID(),
        user_id: userId,
        packet_id: packetId,
        prompt_id: prompts[(daysAgo + position) % prompts.length].id,
        number,
        position,
        created_at: at(issuedOn, 8, 0),
        daysAgo,
      });
      number += 1;
    });
  }

  check(await admin.from("seed_packets").insert(packets), "Write seed packets");
  check(await admin.from("seeds").insert(seeds.map(({ daysAgo: _daysAgo, ...row }) => row)), "Write seeds");

  const flowers = [];

  for (const [index, plan] of flowerPlan.entries()) {
    const plantedOn = addDays(today, -plan.daysAgo);
    const plantedAt = at(plantedOn, plan.time[0], plan.time[1]);
    const seed = plan.seed === null ? null : seeds.find((item) => item.daysAgo === plan.daysAgo && item.position === plan.seed);
    const speciesId = seed
      ? categories[seed.position].find((prompt) => prompt.id === seed.prompt_id).prompt_categories.default_species_id
      : "watercolor-sprig";
    const bloomDate = bloomsOn(plantedOn, plan.time);
    const flowerId = crypto.randomUUID();
    const pair = photoPairs[index % photoPairs.length];
    const artworkPath = `${userId}/${flowerId}/artwork.jpg`;
    const inspoPath = `${userId}/${flowerId}/inspo.jpg`;

    for (const [path, photo] of [[artworkPath, pair.artwork], [inspoPath, pair.inspo]]) {
      check(
        await admin.storage.from(bucket).upload(path, photo.bytes, { contentType: "image/jpeg", upsert: true }),
        "Upload photo",
      );
    }

    flowers.push({
      id: flowerId,
      user_id: userId,
      seed_id: seed?.id ?? null,
      species_id: speciesId,
      artwork_path: artworkPath,
      artwork_width: pair.artwork.width,
      artwork_height: pair.artwork.height,
      inspo_path: inspoPath,
      inspo_width: pair.inspo.width,
      inspo_height: pair.inspo.height,
      place_name: plan.place,
      latitude: plan.lat,
      longitude: plan.lng,
      planted_at: plantedAt,
      // Bloomed when its weekly present (the next Sunday) is today or earlier.
      bloomed_at: bloomDate <= today ? at(bloomDate, 9, 0) : null,
      created_at: plantedAt,
    });
  }

  check(await admin.from("flowers").insert(flowers), "Write flowers");

  const bouquets = await writeBouquets(userId, flowers, today);

  return {
    bouquets,
    packets: packets.length,
    seeds: seeds.length,
    flowers: flowers.length,
    bloomed: flowers.filter((flower) => flower.bloomed_at !== null).length,
  };
};

// Bouquets for 3.8 and 3.9: one of each state, made from bloomed flowers.
// daysAhead: when the delivery arrives (negative: already sent). null: a draft.
const bouquetPlan = [
  { title: "Saturday at the lake", to: "Me", channel: "self", daysAhead: 180, flowers: [0, 1, 2], note: "Remember this summer." },
  { title: "For Maya’s birthday", to: "Maya Chen", channel: "sms", daysAhead: 3, flowers: [3, 4, 5, 6], note: "Happy birthday! A few things I drew this month." },
  { title: "Fog week", to: null, channel: null, daysAhead: null, flowers: [7, 8, 9], note: null },
  { title: "First frost", to: "Leo", channel: "whatsapp", daysAhead: -14, flowers: [9, 10, 11], note: null },
];

const writeBouquets = async (userId, flowers, today) => {
  const bloomed = flowers.filter((flower) => flower.bloomed_at !== null);

  if (bloomed.length === 0) {
    return 0;
  }

  const bouquetRows = [];
  const flowerRows = [];
  const deliveryRows = [];

  bouquetPlan.forEach((plan, index) => {
    const bouquetId = crypto.randomUUID();
    const createdAt = at(addDays(today, -(20 - index * 3)), 19, 0);

    bouquetRows.push({ id: bouquetId, user_id: userId, kind: "personal", title: plan.title, note: plan.note, created_at: createdAt });
    // species_id is filled by a trigger from the flower.
    [...new Set(plan.flowers.map((pick) => bloomed[pick % bloomed.length].id))].forEach((flowerId, position) => {
      flowerRows.push({ bouquet_id: bouquetId, flower_id: flowerId, user_id: userId, position });
    });

    if (plan.daysAhead !== null) {
      const deliversAt = at(addDays(today, plan.daysAhead), 8, 0);
      const sent = plan.daysAhead < 0;

      deliveryRows.push({
        bouquet_id: bouquetId,
        user_id: userId,
        recipient_user_id: plan.channel === "self" ? userId : null,
        recipient_label: plan.to,
        sender_name: displayName,
        channel: plan.channel,
        scheduled_for: deliversAt,
        sent_at: sent ? deliversAt : null,
        created_at: createdAt,
      });
    }
  });

  check(await admin.from("bouquets").insert(bouquetRows), "Write bouquets");
  check(await admin.from("bouquet_flowers").insert(flowerRows), "Write bouquet flowers");
  check(await admin.from("deliveries").insert(deliveryRows), "Write deliveries");

  return bouquetRows.length;
};

const main = async () => {
  console.log(`Resetting the demo account ${email} ...`);
  const userId = await findOrCreateUser();
  const removedPhotos = await wipe(userId);
  const written = await write(userId);

  console.log(`Removed ${removedPhotos} old photos.`);
  console.log(
    `Wrote ${written.packets} seed packets, ${written.seeds} seeds, ${written.flowers} flowers (${written.bloomed} bloomed) and ${written.bouquets} bouquets.`,
  );
  console.log("Done. Log in with the demo email and password from .env.");
};

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
