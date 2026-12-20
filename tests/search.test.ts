import { describe, expect, it, vi } from 'vitest';
import { createSearchIndexLoader, find, type Index } from '#lib/search.ts';

const index: Index = {
  services: [
    { id: 'youtube', name: 'YouTube', owner: 'Google', count: 11 },
    { id: 'youtube-tv', name: 'YouTube TV', owner: 'Google', count: 3 },
    { id: 'tube', name: 'Tube', owner: 'TfL', count: 1 }
  ],
  companies: [{ id: 'google', name: 'Google', count: 14 }],
  changes: [
    {
      path: '/youtube/ads',
      service: 'YouTube',
      kind: 'ads',
      severity: 3,
      status: 'in-force',
      title: 'YouTube blocks ad blockers'
    },
    {
      path: '/tube/fares',
      service: 'Tube',
      kind: 'price-rise',
      severity: 2,
      status: 'in-force',
      title: "Tube's fares go up"
    },
    {
      path: '/youtube/tv-ads',
      service: 'YouTube',
      kind: 'ads',
      severity: 2,
      status: 'in-force',
      title: 'YouTube shows more ads on TVs'
    },
    {
      path: '/youtube-tv/price',
      service: 'YouTube TV',
      kind: 'price-rise',
      severity: 2,
      status: 'in-force',
      title: 'YouTube TV goes up'
    }
  ]
};

const labels = (query: string) =>
  find(index, query).map(({ name, options }) => [name, options.map(({ label }) => label)]);

describe('search', () => {
  it('finds nothing for a blank query', () => {
    expect(find(index, '  ')).toEqual([]);
  });

  it('puts names that start with the query above ones that only contain it', () => {
    expect(labels('tube')[0]).toEqual(['Services', ['Tube', 'YouTube', 'YouTube TV']]);
  });

  it('matches a change by its service as well as its title', () => {
    expect(labels('google')).toContainEqual(['Owners', ['Google']]);
    expect(labels('youtube blocks')).toContainEqual(['Changes', ['YouTube blocks ad blockers']]);
  });

  it('matches each word on its own, in any order', () => {
    expect(labels('fares tube')).toContainEqual(['Changes', ["Tube's fares go up"]]);
    expect(labels('youtube blockers')).toContainEqual(['Changes', ['YouTube blocks ad blockers']]);
  });

  it('puts the whole phrase above the same words spread about', () => {
    expect(labels('youtube tv')).toContainEqual([
      'Changes',
      ['YouTube TV goes up', 'YouTube shows more ads on TVs']
    ]);
  });

  it('reads a curly apostrophe as a straight one', () => {
    expect(labels('tube’s fares')).toContainEqual(['Changes', ["Tube's fares go up"]]);
  });

  it('always ends with a search of the wall, even when nothing else matches', () => {
    const groups = find(index, ' zzz ');
    expect(groups).toHaveLength(1);
    expect(groups[0].options[0]).toMatchObject({ href: '/the-wall?q=zzz' });
  });
});

describe('search index loading', () => {
  it('handles network failure, retries on demand, and shares pending and successful loads', async () => {
    const request = vi
      .fn<() => Promise<Response>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(Response.json(index));
    const receive = vi.fn();
    const load = createSearchIndexLoader(receive, request);
    const first = load();
    expect(load()).toBe(first);
    await expect(first).resolves.toBeUndefined();
    expect(receive).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(1);
    const retry = load();
    expect(load()).toBe(retry);
    await retry;
    expect(receive).toHaveBeenCalledExactlyOnceWith(index);
    expect(load()).toBe(retry);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('also retries after a non-OK response or malformed JSON', async () => {
    const request = vi
      .fn<() => Promise<Response>>()
      .mockResolvedValueOnce(Response.json(index, { status: 500 }))
      .mockResolvedValueOnce(new Response('{'))
      .mockResolvedValueOnce(Response.json(index));
    const receive = vi.fn();
    const load = createSearchIndexLoader(receive, request);
    await load();
    await load();
    expect(receive).not.toHaveBeenCalled();
    await load();
    expect(receive).toHaveBeenCalledExactlyOnceWith(index);
    expect(request).toHaveBeenCalledTimes(3);
  });
});
