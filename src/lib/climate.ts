// Climate lookup pipeline: zip → lat/lon → elevation + frost dates.
// Each step is independent and returns a partial result on failure so the
// caller can persist whatever succeeded.
//
// Sources (all free, no API keys):
//   zip → lat/lon         api.zippopotam.us/us/{zip}
//   lat/lon → elevation   epqs.nationalmap.gov/v1/json   (USGS, US-only, meters)
//   lat/lon → frost       archive-api.open-meteo.com    (historical daily min temps; we
//                                                       derive last-spring/first-fall
//                                                       freezes ourselves)

const TIMEOUT_MS = 4000;

export type ClimateResult = {
  ok: boolean;
  zipcode: string;
  latitude: number | null;
  longitude: number | null;
  elevationFt: number | null;
  lastSpringFrost: string | null;   // "MM-DD"
  firstFallFrost: string | null;    // "MM-DD"
  growingSeasonDays: number | null;
  failedStep?: 'zip' | 'elevation' | 'frost';
  message?: string;
};

async function fetchWithTimeout(url: string): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function lookupZip(zipcode: string): Promise<{ lat: number; lon: number }> {
  const res = await fetchWithTimeout(`https://api.zippopotam.us/us/${zipcode}`);
  if (res.status === 404) throw new Error('not_found');
  if (!res.ok) throw new Error(`zippopotam ${res.status}`);
  const data = await res.json() as { places?: Array<{ latitude: string; longitude: string }> };
  const place = data.places?.[0];
  if (!place) throw new Error('no_place');
  return { lat: parseFloat(place.latitude), lon: parseFloat(place.longitude) };
}

async function lookupElevation(lat: number, lon: number): Promise<number> {
  // USGS EPQS returns elevation in meters when units=Meters.
  const url = `https://epqs.nationalmap.gov/v1/json?x=${lon}&y=${lat}&units=Meters&wkid=4326&includeDate=false`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`epqs ${res.status}`);
  const data = await res.json() as { value?: number | string };
  if (data.value == null) throw new Error('no_elevation');
  const meters = typeof data.value === 'string' ? parseFloat(data.value) : data.value;
  if (!Number.isFinite(meters)) throw new Error('bad_elevation');
  return Math.round(meters * 3.28084);
}

function mmddToDayOfYear(mmdd: string): number {
  const [m, d] = mmdd.split('-').map(Number);
  const daysBefore = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return daysBefore[m - 1] + d;
}

function dayOfYearToMmdd(doy: number): string {
  const daysBefore = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let month = 12;
  for (let i = 0; i < 12; i += 1) {
    if (doy <= daysBefore[i] + [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i]) {
      month = i + 1;
      break;
    }
  }
  const day = doy - daysBefore[month - 1];
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const FREEZE_F = 32;
const MID_DOY = 200; // ~mid-July: splits spring vs fall halves of the year

async function lookupFrost(lat: number, lon: number): Promise<{ spring: string | null; fall: string | null }> {
  // Pull 5 most recent full calendar years of daily min temps. Open-Meteo's
  // archive lags by ~5 days, so we use [now - 6 years, now - 1 year] to be safe.
  const today = new Date();
  const endYear = today.getUTCFullYear() - 1;
  const startYear = endYear - 4;
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}` +
    `&start_date=${startYear}-01-01&end_date=${endYear}-12-31` +
    `&daily=temperature_2m_min&temperature_unit=fahrenheit&timezone=UTC`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`open-meteo ${res.status}`);
  const data = await res.json() as {
    daily?: { time?: string[]; temperature_2m_min?: Array<number | null> };
  };
  const times = data.daily?.time;
  const temps = data.daily?.temperature_2m_min;
  if (!times || !temps || times.length !== temps.length) throw new Error('bad_archive_shape');

  // For each year, find the last spring freeze and first fall freeze.
  const springDoys: number[] = [];
  const fallDoys: number[] = [];
  const byYear: Record<number, Array<{ doy: number; temp: number | null }>> = {};
  for (let i = 0; i < times.length; i += 1) {
    const d = new Date(`${times[i]}T00:00:00Z`);
    const year = d.getUTCFullYear();
    const doy = Math.floor((d.getTime() - Date.UTC(year, 0, 0)) / 86_400_000);
    (byYear[year] ??= []).push({ doy, temp: temps[i] });
  }
  for (const days of Object.values(byYear)) {
    let lastSpring: number | null = null;
    let firstFall: number | null = null;
    for (const { doy, temp } of days) {
      if (temp == null) continue;
      if (temp <= FREEZE_F) {
        if (doy <= MID_DOY) lastSpring = lastSpring == null ? doy : Math.max(lastSpring, doy);
        else if (firstFall == null) firstFall = doy;
      }
    }
    if (lastSpring != null) springDoys.push(lastSpring);
    if (firstFall != null) fallDoys.push(firstFall);
  }

  // Frost-free climates (e.g. coastal CA, FL) return nulls — that's a valid
  // answer, not a failure. The caller treats this as success with no frost data.
  const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
  return {
    spring: springDoys.length > 0 ? dayOfYearToMmdd(avg(springDoys)) : null,
    fall: fallDoys.length > 0 ? dayOfYearToMmdd(avg(fallDoys)) : null,
  };
}

export async function lookupClimate(zipcode: string): Promise<ClimateResult> {
  const result: ClimateResult = {
    ok: false,
    zipcode,
    latitude: null,
    longitude: null,
    elevationFt: null,
    lastSpringFrost: null,
    firstFallFrost: null,
    growingSeasonDays: null,
  };

  let lat: number, lon: number;
  try {
    const coords = await lookupZip(zipcode);
    lat = coords.lat;
    lon = coords.lon;
    result.latitude = lat;
    result.longitude = lon;
  } catch (err) {
    result.failedStep = 'zip';
    result.message = err instanceof Error && err.message === 'not_found'
      ? "We couldn't find that ZIP — double-check the digits."
      : 'Could not look up that ZIP. Try again.';
    return result;
  }

  try {
    result.elevationFt = await lookupElevation(lat, lon);
  } catch {
    result.failedStep = 'elevation';
    result.message = 'Could not fetch elevation. You can retry.';
    return result;
  }

  try {
    const { spring, fall } = await lookupFrost(lat, lon);
    result.lastSpringFrost = spring;
    result.firstFallFrost = fall;
    if (spring && fall) {
      const days = mmddToDayOfYear(fall) - mmddToDayOfYear(spring);
      result.growingSeasonDays = days > 0 ? days : null;
    }
  } catch {
    result.failedStep = 'frost';
    result.message = 'Could not fetch frost dates. You can retry.';
    return result;
  }

  result.ok = true;
  return result;
}
