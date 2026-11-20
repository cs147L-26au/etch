// Picks the most specific place name for a point from OpenStreetMap (Overpass) results.
// Pure: no Deno or network APIs, so it can be tested on its own.

export type Point = { latitude: number; longitude: number };

/** One element of an Overpass `out tags center bb` response. */
export type OsmElement = {
  type: "node" | "way" | "relation" | "area";
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  bounds?: { minlat: number; minlon: number; maxlat: number; maxlon: number };
  tags?: Record<string, string>;
};

/** Features this big are a campus or a town, not "where I drew it" (about 600 m x 600 m). */
const maxAreaSquareMeters = 400_000;
/** A nearby feature counts only when it is this close. */
const maxNearbyMeters = 60;

// Named things that are not places a person stands at.
const skippedKeys = ["boundary", "admin_level", "timezone", "highway", "route", "railway", "power", "public_transport"];
const skippedPlaces = new Set(["continent", "country", "state", "region", "county", "city", "town", "village", "hamlet", "suburb", "quarter", "neighbourhood", "locality"]);

/** The Overpass query: named features around the point, plus the named areas it is inside. */
export const overpassQuery = ({ latitude, longitude }: Point): string => {
  const at = `${latitude},${longitude}`;

  return `[out:json][timeout:4];
is_in(${at})->.a;
(
  way(pivot.a)[name];
  rel(pivot.a)[name];
  nwr(around:${maxNearbyMeters},${at})[name];
);
out tags center bb;`;
};

const metersPerDegreeLatitude = 111_320;

const distanceMeters = (a: Point, b: Point): number => {
  const dLat = (b.latitude - a.latitude) * metersPerDegreeLatitude;
  const dLon =
    (b.longitude - a.longitude) * metersPerDegreeLatitude * Math.cos((a.latitude * Math.PI) / 180);

  return Math.hypot(dLat, dLon);
};

const isPlaceLike = (tags: Record<string, string>): boolean =>
  !skippedKeys.some((key) => key in tags) && !skippedPlaces.has(tags.place ?? "");

type Candidate = { name: string; contains: boolean; size: number; distance: number };

const toCandidate = (element: OsmElement, point: Point): Candidate | null => {
  const tags = element.tags ?? {};
  const name = (tags["name:en"] ?? tags.name)?.trim();

  // "area" elements are is_in's copies of ways and relations; the ways and relations themselves carry the bounds.
  if (!name || element.type === "area" || !isPlaceLike(tags)) {
    return null;
  }

  const b = element.bounds;

  if (b) {
    const width = distanceMeters(
      { latitude: b.minlat, longitude: b.minlon },
      { latitude: b.minlat, longitude: b.maxlon },
    );
    const height = distanceMeters(
      { latitude: b.minlat, longitude: b.minlon },
      { latitude: b.maxlat, longitude: b.minlon },
    );
    const size = width * height;
    const contains =
      point.latitude >= b.minlat &&
      point.latitude <= b.maxlat &&
      point.longitude >= b.minlon &&
      point.longitude <= b.maxlon;
    const center = element.center ?? { lat: (b.minlat + b.maxlat) / 2, lon: (b.minlon + b.maxlon) / 2 };
    const distance = contains ? 0 : distanceMeters(point, { latitude: center.lat, longitude: center.lon });

    return size > maxAreaSquareMeters ? null : { name, contains, size, distance };
  }

  if (element.lat === undefined || element.lon === undefined) {
    return null;
  }

  return {
    name,
    contains: false,
    size: 0,
    distance: distanceMeters(point, { latitude: element.lat, longitude: element.lon }),
  };
};

/**
 * The best name: the smallest named area the point is inside (a lake, a garden, a
 * building), else the nearest named feature within 60 m. Null when nothing fits.
 */
export const pickPlaceName = (elements: OsmElement[], point: Point): string | null => {
  const candidates = elements
    .map((element) => toCandidate(element, point))
    .filter((candidate): candidate is Candidate => candidate !== null);

  const inside = candidates.filter((c) => c.contains).sort((a, b) => a.size - b.size);

  if (inside.length > 0) {
    return inside[0].name;
  }

  const near = candidates
    .filter((c) => c.distance <= maxNearbyMeters)
    .sort((a, b) => a.distance - b.distance);

  return near[0]?.name ?? null;
};

/** The fields of a Nominatim `/reverse?format=jsonv2` answer that matter here. */
export type NominatimResult = {
  name?: string;
  category?: string;
  type?: string;
  namedetails?: Record<string, string>;
};

// Named paths people stand on ("White Memorial Plaza", "Inner Quad"); other roads are not places.
const walkableHighways = new Set(["pedestrian", "footway", "path"]);

/**
 * The name from a Nominatim reverse lookup (the nearest mapped object), or null when
 * it is unnamed or a road ("Lane L"). Less smart than pickPlaceName: it never sees
 * the lake you stand in, only the nearest object. Used when Overpass is unavailable.
 */
export const nominatimPlaceName = (result: NominatimResult | null): string | null => {
  const name = (result?.namedetails?.["name:en"] ?? result?.name)?.trim();

  if (!name) {
    return null;
  }

  if (result?.category === "highway" && !walkableHighways.has(result.type ?? "")) {
    return null;
  }

  if (result?.category === "boundary" || result?.category === "place") {
    return null;
  }

  return name;
};
