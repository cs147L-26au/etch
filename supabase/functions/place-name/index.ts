// place-name: the most specific name for where a flower is planted
// ("Lake Lagunita", "Main Quad"), from OpenStreetMap through the Overpass API.
//
// Called by the app from "Snap both" with { latitude, longitude }. Returns { placeName }
// (null when OpenStreetMap has nothing specific; the app then keeps the phone's own name).
// Two OpenStreetMap services, asked at once: Overpass (the smallest named area you are
// inside, such as a lake; public servers are often slow) and Nominatim (the nearest
// named object; fast). Overpass answers are cached in public.place_name_lookups for
// about 11 m squares. Phones never contact OpenStreetMap directly.

import { createClient } from "npm:@supabase/supabase-js@2";

import {
  nominatimPlaceName,
  overpassQuery,
  pickPlaceName,
  type NominatimResult,
  type OsmElement,
  type Point,
} from "./pickPlace.ts";

// Public Overpass servers are often overloaded, so ask a few at once and take the first answer.
const overpassUrls = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
const nominatimUrl = "https://nominatim.openstreetmap.org/reverse";
// OpenStreetMap services ask clients to identify themselves.
const userAgent = "etch-app/1.0 (Stanford CS 147 student project; Supabase Edge Function)";
// The app waits 5 s in total, so every lookup here must finish well before that.
const lookupTimeoutMs = 4000;
const cacheDays = 30;

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const secretKey =
  JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
// Admin client: only this function reads and writes the cache table (it has no client policies).
const admin = createClient(supabaseUrl, secretKey, { auth: { persistSession: false } });

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Rounds to 4 decimals (about 11 m), the cache cell. */
const cellOf = ({ latitude, longitude }: Point) => `${latitude.toFixed(4)},${longitude.toFixed(4)}`;

const isPoint = (value: unknown): value is Point => {
  const p = value as Partial<Point> | null;

  return (
    typeof p?.latitude === "number" &&
    typeof p?.longitude === "number" &&
    Math.abs(p.latitude) <= 90 &&
    Math.abs(p.longitude) <= 180
  );
};

const askOverpassAt = async (url: string, point: Point): Promise<string | null> => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "User-Agent": userAgent, "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(overpassQuery(point))}`,
    signal: AbortSignal.timeout(lookupTimeoutMs),
  });

  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`);
  }

  const { elements } = (await response.json()) as { elements: OsmElement[] };

  return pickPlaceName(elements, point);
};

/** The smartest answer (the lake you stand in). Rejects when no server answers in time. */
const askOverpass = (point: Point): Promise<string | null> =>
  Promise.any(overpassUrls.map((url) => askOverpassAt(url, point)));

/** The fast fallback: the nearest named object. Null on any failure. */
const askNominatim = async ({ latitude, longitude }: Point): Promise<string | null> => {
  try {
    const url = `${nominatimUrl}?format=jsonv2&zoom=18&namedetails=1&lat=${latitude}&lon=${longitude}`;
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent, "Accept-Language": "en" },
      signal: AbortSignal.timeout(lookupTimeoutMs),
    });

    return response.ok ? nominatimPlaceName((await response.json()) as NominatimResult) : null;
  } catch {
    return null;
  }
};

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Use POST." }, 405);
  }

  // Signed-in users only (guests count). The gateway checks the JWT; this checks it is a user.
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
  const { data: userData, error: userError } = token
    ? await admin.auth.getUser(token)
    : { data: null, error: new Error("No token") };

  if (userError || !userData?.user) {
    return json({ error: "Sign in first." }, 401);
  }

  const body = await request.json().catch(() => null);

  if (!isPoint(body)) {
    return json({ error: "Send { latitude, longitude }." }, 400);
  }

  const point: Point = { latitude: body.latitude, longitude: body.longitude };
  const cell = cellOf(point);
  const freshSince = new Date(Date.now() - cacheDays * 24 * 60 * 60 * 1000).toISOString();

  const { data: cached } = await admin
    .from("place_name_lookups")
    .select("place_name")
    .eq("cell", cell)
    .gte("looked_up_at", freshSince)
    .maybeSingle();

  if (cached) {
    return json({ placeName: cached.place_name, source: "cache" });
  }

  // Both at once: Overpass when it answers, else Nominatim.
  const [overpass, nominatim] = await Promise.allSettled([askOverpass(point), askNominatim(point)]);

  if (overpass.status === "fulfilled") {
    // Overpass's answer (a name, or null for "nothing specific here") is worth keeping for 30 days.
    const placeName = overpass.value ?? (nominatim.status === "fulfilled" ? nominatim.value : null);
    const { error: cacheError } = await admin
      .from("place_name_lookups")
      .upsert({ cell, place_name: placeName, looked_up_at: new Date().toISOString() });

    if (cacheError) {
      console.error("place-name cache write failed", cacheError.message);
    }

    return json({ placeName, source: "overpass" });
  }

  console.error("place-name: no Overpass server answered", overpass.reason);

  // Not cached, so a later lookup can still get Overpass's better answer.
  const placeName = nominatim.status === "fulfilled" ? nominatim.value : null;

  return json({ placeName, source: placeName ? "nominatim" : "none" });
});
