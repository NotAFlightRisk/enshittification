import { describe, expect, it } from 'vitest';
import { find, type Index } from '#lib/search.ts';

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

  it('always ends with a search of the wall, even when nothing else matches', () => {
    const groups = find(index, ' zzz ');
    expect(groups).toHaveLength(1);
    expect(groups[0].options[0]).toMatchObject({ href: '/the-wall?q=zzz' });
  });
});
