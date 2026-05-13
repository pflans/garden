import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { lookupClimate } from '@/lib/climate';

const ZIP_OK = {
  places: [{ latitude: '37.74', longitude: '-122.41' }],
};
const ELEVATION_OK = { value: 27.43 }; // meters

// Synthesize a 2-year daily-min-temp archive that yields last spring freeze
// around Apr 15 (DOY 105) and first fall freeze around Oct 22 (DOY 295).
function buildArchive(years: number[], springDoy: number, fallDoy: number) {
  const time: string[] = [];
  const temps: number[] = [];
  for (const y of years) {
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const days = isLeap ? 366 : 365;
    for (let doy = 1; doy <= days; doy += 1) {
      const d = new Date(Date.UTC(y, 0, doy));
      time.push(d.toISOString().slice(0, 10));
      temps.push(doy === springDoy || doy === fallDoy ? 30 : 50); // 30°F < 32°F
    }
  }
  return { daily: { time, temperature_2m_min: temps } };
}
const ARCHIVE_OK = buildArchive([2023, 2024], 105, 295);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function mockFetchSequence(responses: Array<Response | (() => Promise<Response>)>): void {
  const fn = vi.fn();
  for (const r of responses) {
    if (typeof r === 'function') fn.mockImplementationOnce(r);
    else fn.mockResolvedValueOnce(r);
  }
  vi.stubGlobal('fetch', fn);
}

describe('lookupClimate', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('returns full climate result on happy path', async () => {
    mockFetchSequence([
      jsonResponse(ZIP_OK),
      jsonResponse(ELEVATION_OK),
      jsonResponse(ARCHIVE_OK),
    ]);

    const result = await lookupClimate('94110');

    expect(result.ok).toBe(true);
    expect(result.zipcode).toBe('94110');
    expect(result.latitude).toBeCloseTo(37.74);
    expect(result.longitude).toBeCloseTo(-122.41);
    expect(result.elevationFt).toBe(Math.round(27.43 * 3.28084));
    expect(result.lastSpringFrost).toBe('04-15');
    expect(result.firstFallFrost).toBe('10-22');
    expect(result.growingSeasonDays).toBe(190); // Apr 15 -> Oct 22
  });

  it('returns zip failure with friendly message when zip is not found', async () => {
    mockFetchSequence([new Response('Not Found', { status: 404 })]);

    const result = await lookupClimate('00000');

    expect(result.ok).toBe(false);
    expect(result.failedStep).toBe('zip');
    expect(result.latitude).toBeNull();
    expect(result.message).toMatch(/double-check/i);
  });

  it('returns partial result when elevation step fails', async () => {
    mockFetchSequence([
      jsonResponse(ZIP_OK),
      new Response('boom', { status: 500 }),
    ]);

    const result = await lookupClimate('94110');

    expect(result.ok).toBe(false);
    expect(result.failedStep).toBe('elevation');
    expect(result.latitude).not.toBeNull();
    expect(result.elevationFt).toBeNull();
    expect(result.lastSpringFrost).toBeNull();
  });

  it('succeeds with null frost dates for frost-free climates', async () => {
    // Tropical/coastal climate — no day ever drops below 32°F.
    const noFreeze = {
      daily: {
        time: ['2023-01-01', '2023-07-01'],
        temperature_2m_min: [55, 70],
      },
    };
    mockFetchSequence([
      jsonResponse(ZIP_OK),
      jsonResponse(ELEVATION_OK),
      jsonResponse(noFreeze),
    ]);

    const result = await lookupClimate('94110');

    expect(result.ok).toBe(true);
    expect(result.failedStep).toBeUndefined();
    expect(result.elevationFt).not.toBeNull();
    expect(result.lastSpringFrost).toBeNull();
    expect(result.firstFallFrost).toBeNull();
    expect(result.growingSeasonDays).toBeNull();
  });

  it('treats a fetch timeout/abort as failure on the step it occurs', async () => {
    mockFetchSequence([
      jsonResponse(ZIP_OK),
      () => Promise.reject(new DOMException('aborted', 'AbortError')),
    ]);

    const result = await lookupClimate('94110');

    expect(result.ok).toBe(false);
    expect(result.failedStep).toBe('elevation');
  });
});
