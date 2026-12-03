import { expect, test } from '@playwright/test';
import { directoryServices } from '../src/lib/directory';
import { recommendDiscoveryServices } from '../src/lib/guidedDiscovery';
import { buyerProblems } from '../src/lib/marketingTaxonomy';

test('every buyer goal resolves to distinct existing directory services with reasons', () => {
  for (const goal of buyerProblems) {
    for (const website of [undefined, 'existing', 'none'] as const) {
      for (const audience of [undefined, 'local', 'online'] as const) {
        const answers = { goal: goal.id, website, audience };
        const result = recommendDiscoveryServices(answers);
        expect(result).toEqual(recommendDiscoveryServices(answers));
        expect(result.services.length).toBeGreaterThan(0);
        expect(result.services.length).toBeLessThanOrEqual(3);
        expect(new Set(result.services.map(({ serviceId }) => serviceId)).size).toBe(result.services.length);
        for (const suggestion of result.services) {
          const service = directoryServices.find(({ id }) => id === suggestion.serviceId);
          expect(service?.label).toBe(suggestion.label);
          expect(service?.tokens.length).toBeGreaterThan(0);
          expect(suggestion.reason.trim()).not.toBe('');
        }
      }
    }
  }
});

test('location and digital presence refine services without changing directory aliases', () => {
  const local = recommendDiscoveryServices({ goal: 'need-more-customers', audience: 'local', website: 'existing' });
  expect(local.services.map(({ serviceId }) => serviceId)).toEqual([
    'paid-ads-lead-generation.lead-generation',
    'local-search-seo.local-seo',
    'website-landing-pages.landing-pages',
  ]);
  expect(directoryServices.find(({ id }) => id === local.services[1].serviceId)?.tokens).toEqual(['local-seo', 'seo']);

  const online = recommendDiscoveryServices({ goal: 'cannot-find-business', audience: 'online' });
  expect(online.services.map(({ serviceId }) => serviceId)).toEqual(['local-search-seo.technical-seo']);
  const noSite = recommendDiscoveryServices({ goal: 'website-not-converting', website: 'none' });
  expect(noSite.services.map(({ serviceId }) => serviceId)).toEqual(['website-landing-pages.website-design']);
});

test('unknown goals and budget uncertainty never invent a match or price', () => {
  expect(recommendDiscoveryServices({ goal: 'unknown' })).toEqual({ services: [], scopeAdvice: null });
  const unsure = recommendDiscoveryServices({ goal: 'not-sure' });
  expect(unsure.services.map(({ serviceId }) => serviceId)).toEqual(['strategy-analytics-consulting.marketing-strategy']);
  expect(unsure.scopeAdvice).toBeNull();

  const small = recommendDiscoveryServices({ goal: 'need-better-content', budget: 'start-small' });
  expect(small.services).toHaveLength(1);
  expect(small.scopeAdvice).toContain('ask for a quote');
});
