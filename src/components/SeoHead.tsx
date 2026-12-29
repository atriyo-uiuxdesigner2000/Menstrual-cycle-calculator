import React, { useEffect } from 'react';
import { RouteSeoConfig } from '../types/cycle';

interface SeoHeadProps {
  config: RouteSeoConfig;
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const SeoHead: React.FC<SeoHeadProps> = ({ config }) => {
  useEffect(() => {
    document.title = config.title;

    upsertMetaTag(
      'meta[name="description"]',
      'name',
      'description',
      config.description
    );
    upsertMetaTag(
      'meta[property="og:title"]',
      'property',
      'og:title',
      config.title
    );
    upsertMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      config.description
    );
    upsertMetaTag(
      'meta[name="twitter:title"]',
      'name',
      'twitter:title',
      config.title
    );
    upsertMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      config.description
    );

    const canonicalUrl = `${window.location.origin}${config.path}`;
    upsertMetaTag(
      'meta[property="og:url"]',
      'property',
      'og:url',
      canonicalUrl
    );

    let canonicalLink = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Inject dynamic JSON-LD structured data (WebApplication + FAQPage)
    const schemaId = 'cycleclarity-jsonld';
    let scriptEl = document.head.querySelector<HTMLScriptElement>(
      `#${schemaId}`
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const isCompliancePage =
      config.mode === 'about' ||
      config.mode === 'privacy' ||
      config.mode === 'terms' ||
      config.mode === 'contact';

    const primaryEntity = isCompliancePage
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: config.h1,
          url: canonicalUrl,
          description: config.description,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: config.h1,
          url: canonicalUrl,
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
          description: config.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        };

    const structuredData: Record<string, unknown>[] = [primaryEntity];

    if (config.faqs.length > 0) {
      structuredData.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: config.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    scriptEl.textContent = JSON.stringify(structuredData);
  }, [config]);

  return null;
};
