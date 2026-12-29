import { request } from 'node:https';
import { brotliDecompressSync, gunzipSync, zstdDecompressSync } from 'node:zlib';
import { htmlToText } from '#lib/text.ts';

// The one door to the Wayback Machine: 4s apart, and a minute off after a 429, 5xx or refusal

const archiveAgent = 'snapshot-check/1.0';
const browserAgent = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0';

const gap = Number(process.env.WAYBACK_GAP_MS ?? 4000);
const cooldown = Number(process.env.WAYBACK_COOLDOWN_MS ?? 60_000);
let queue: Promise<unknown> = Promise.resolve();
let last = 0;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

export class Unavailable extends Error {}

/** A plain GET, as fetch always sends `Sec-Fetch-Mode: cors` and the archive 429s that */
function get(url: string, deadline: number, redirects: number): Promise<Response> {
  return new Promise((resolve, reject) => {
    const req = request(url, { headers: { 'User-Agent': archiveAgent } }, (res) => {
      const { statusCode = 0, headers } = res;
      const next = headers.location && URL.parse(headers.location, url);
      if (redirects && next && statusCode >= 300 && statusCode < 400) {
        res.resume();
        return resolve(get(next.href, deadline, redirects - 1));
      }
      const fields = Object.fromEntries(
        Object.entries(headers).map(([name, value]) => [name, String(value)])
      );
      res
        .toArray()
        .then((chunks) => new Response(new Blob(chunks), { status: statusCode, headers: fields }))
        .then(resolve, reject);
    });
    const fail = (reason: string, ms: number) =>
      setTimeout(() => req.destroy(new Error(reason)), ms);
    const timers = [fail('timed out', deadline - Date.now())];
    req.once('socket', (socket) => {
      if (!socket.connecting) return;
      const connecting = fail('no connection in 10s', 10_000);
      timers.push(connecting);
      socket.once('secureConnect', () => clearTimeout(connecting));
    });
    req.on('close', () => timers.forEach(clearTimeout));
    req.on('error', reject);
    req.end();
  });
}

/** A GET to archive.org, queued behind every other one this process makes */
export function archived(url: string, { timeout = 90_000, follow = true } = {}) {
  const turn = queue.then(async () => {
    await pause(Math.max(0, last + gap - Date.now()));
    try {
      const response = await get(url, Date.now() + timeout, follow ? 5 : 0);
      if (response.status === 429 || response.status >= 500) {
        await pause(cooldown);
        throw new Unavailable(`the archive answered ${response.status}`);
      }
      return response;
    } catch (error) {
      if (error instanceof Unavailable) throw error;
      await pause(cooldown);
      const { code, message } = error as NodeJS.ErrnoException;
      throw new Unavailable(`couldn't reach the archive (${code ?? message})`);
    } finally {
      last = Date.now();
    }
  });
  queue = turn.catch(() => {});
  return turn;
}

export const isSnapshot = (archive: string) =>
  /^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(archive);

const zstd = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

/** A capture's bytes, unpacked if the archive sent them compressed. Only the header gives brotli away */
export const unpack = (body: Buffer, encoding?: string | null) =>
  body[0] === 0x1f && body[1] === 0x8b
    ? gunzipSync(body)
    : body.subarray(0, 4).equals(zstd)
      ? zstdDecompressSync(body)
      : encoding === 'br'
        ? brotliDecompressSync(body)
        : body;

/** The raw page as captured, without the Wayback toolbar */
export async function snapshotText(archive: string) {
  const raw = archive.replace(/\/web\/(\d{14})\//, '/web/$1id_/');
  const response = await archived(raw);
  if (!response.ok) throw new Error(`the snapshot answered ${response.status}`);
  const body = Buffer.from(await response.arrayBuffer());
  return htmlToText(unpack(body, response.headers.get('content-encoding')).toString('utf8'));
}

/** The newest capture of a URL that answered 200, taken on or after `since`, or nothing */
export async function latestCapture(url: string, since: string) {
  const query = new URLSearchParams({
    url,
    from: since.replaceAll('-', ''),
    output: 'json',
    fl: 'timestamp',
    filter: 'statuscode:200',
    limit: '-1'
  });
  const response = await archived(`https://web.archive.org/cdx/search/cdx?${query}`);
  const rows: string[][] = response.ok ? await response.json() : [];
  const stamp = rows.slice(1).at(-1)?.[0];
  return stamp ? `https://web.archive.org/web/${stamp}/${url}` : undefined;
}

/** Asks the archive to capture a page, which can take a couple of minutes and often fails */
export async function save(url: string) {
  const response = await archived(`https://web.archive.org/save/${url}`, {
    follow: false,
    timeout: 240_000
  });
  const location = response.headers.get('location') ?? '';
  const stamp = location.match(/\/web\/(\d{14})\//)?.[1];
  if (!stamp) throw new Error(`the save answered ${response.status} with no snapshot`);
  return `https://web.archive.org/web/${stamp}/${url}`;
}

/** A live page as text, or the reason it couldn't be read */
export async function livePage(url: string) {
  const response = await fetch(url, {
    headers: { 'User-Agent': browserAgent, Accept: 'text/html,*/*', 'Accept-Language': 'en-US,en' },
    signal: AbortSignal.timeout(45_000)
  });
  const home = new URL(response.url).pathname === '/' && new URL(url).pathname !== '/';
  return {
    status: response.status,
    home,
    text: response.ok ? htmlToText(await response.text()) : ''
  };
}
