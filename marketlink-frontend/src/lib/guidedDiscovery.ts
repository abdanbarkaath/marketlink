import { directoryServices } from './directory';
import { getBuyerProblemById, type BuyerProblemId } from './marketingTaxonomy';

type DiscoveryAnswers = {
  goal?: string;
  website?: 'existing' | 'none';
  audience?: 'local' | 'online';
  budget?: 'start-small';
};

type ServiceSuggestion = { serviceId: string; reason: string };

function suggestionsForGoal(goal: BuyerProblemId, { website, audience }: DiscoveryAnswers): ServiceSuggestion[] {
  switch (goal) {
    case 'need-more-customers':
      return [
        { serviceId: 'paid-ads-lead-generation.lead-generation', reason: 'Explore ways to bring in more calls, bookings, or inquiries.' },
        ...(audience === 'local' ? [{ serviceId: 'local-search-seo.local-seo', reason: 'Help nearby customers find you when they search for what you offer.' }] : []),
        ...(website === 'existing' ? [{ serviceId: 'website-landing-pages.landing-pages', reason: 'Give visitors to your existing site a page focused on one offer or next step.' }] : []),
      ];
    case 'cannot-find-business':
      if (audience === 'online' && website === 'none') {
        return [{ serviceId: 'website-landing-pages.website-design', reason: 'Give people searching online a website where they can learn about your business.' }];
      }
      if (audience === 'online') {
        return [{ serviceId: 'local-search-seo.technical-seo', reason: 'If you have a website, check whether search engines can find and understand it.' }];
      }
      return [
        { serviceId: 'local-search-seo.google-business-profile', reason: 'If you serve nearby customers, help them find your business on Google Search and Maps.' },
        { serviceId: 'local-search-seo.local-seo', reason: 'If location matters to your buyers, review how your business appears in local searches.' },
      ];
    case 'website-not-converting':
      if (website === 'none') {
        return [{ serviceId: 'website-landing-pages.website-design', reason: 'Since you said you have no website, start with a page that gives customers a clear way to take action.' }];
      }
      return [
        { serviceId: 'website-landing-pages.conversion-rate-optimization', reason: 'Review what might make it difficult for site visitors to call, book, or buy.' },
        { serviceId: 'website-landing-pages.analytics-tracking', reason: 'Check whether you can see which visits turn into inquiries or sales.' },
      ];
    case 'social-not-working':
      return [{ serviceId: 'social-media-community.social-strategy', reason: 'Review what you want social media to achieve and which content supports that goal.' }];
    case 'want-local-creators':
      return [
        { serviceId: 'creator-influencer-marketing.local-influencers', reason: 'Find creators whose audience overlaps with the community you want to reach.' },
        { serviceId: 'creator-influencer-marketing.creator-outreach', reason: 'Get help finding and approaching creators who suit your campaign.' },
      ];
    case 'need-better-content':
      return [
        { serviceId: 'content-copywriting-creative.photography', reason: 'Choose photography when you need clearer images of your products, people, or place.' },
        { serviceId: 'content-copywriting-creative.video-production', reason: 'Choose video when showing how something works would help customers understand it.' },
        ...(website === 'existing' ? [{ serviceId: 'content-copywriting-creative.website-copy', reason: 'Clarify what you offer and what customers should do next on your existing site.' }] : []),
      ];
    case 'need-professional-brand':
      return [{ serviceId: 'brand-design-print.brand-identity', reason: 'Create a consistent look for your business across the places customers see it.' }];
    case 'need-more-reviews':
      return [
        { serviceId: 'reviews-reputation.review-generation', reason: 'Make it easier to ask actual customers for honest reviews.' },
        { serviceId: 'reviews-reputation.reputation-management', reason: 'Set up a way to monitor feedback and respond to customers.' },
      ];
    case 'selling-products-online':
      return [
        { serviceId: 'ecommerce-product-marketing.product-pages', reason: 'Make online listings clearer and help shoppers decide whether to buy.' },
        { serviceId: 'email-sms-retention.email-marketing', reason: 'Explore email to stay in touch with customers and encourage repeat purchases.' },
      ];
    case 'launching-something-new':
      return [
        { serviceId: 'events-pr-partnerships.event-marketing', reason: 'If your launch includes an event, plan how to let people know and invite them to attend.' },
        ...(audience === 'local' ? [{ serviceId: 'events-pr-partnerships.local-pr', reason: 'Reach nearby customers through relevant local publications and community channels.' }] : []),
      ];
    case 'not-sure':
      return [{ serviceId: 'strategy-analytics-consulting.marketing-strategy', reason: 'Work through your goal and current marketing before choosing a specific service.' }];
  }
}

export function recommendDiscoveryServices(answers: DiscoveryAnswers) {
  const problem = getBuyerProblemById(answers.goal);
  const subjects: readonly string[] = problem?.suggestedSubjectIds ?? [];
  const suggestions = new Map<string, ServiceSuggestion & { label: string }>();

  for (const suggestion of problem ? suggestionsForGoal(problem.id, answers) : []) {
    const service = directoryServices.find(({ id }) => id === suggestion.serviceId);
    if (service && subjects.includes(service.areaId) && !suggestions.has(service.id)) {
      suggestions.set(service.id, { ...suggestion, label: service.label });
    }
  }

  return {
    services: [...suggestions.values()].slice(0, answers.budget === 'start-small' ? 1 : 3),
    scopeAdvice: answers.budget === 'start-small' && suggestions.size > 0
      ? 'Start with one service and ask for a quote for a clearly defined first step.'
      : null,
  };
}
