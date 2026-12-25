import { useEffect } from 'react';

interface PageSEOOptions {
  title: string;
  description: string;
}

function setMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageSEO({ title, description }: PageSEOOptions) {
  useEffect(() => {
    const fullTitle =
      title === 'DEEP TECHNOLOGIES' || title.startsWith('DEEP TECHNOLOGIES')
        ? title
        : `${title} | DEEP TECHNOLOGIES`;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

    document.title = fullTitle;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setCanonicalLink(canonicalUrl);
  }, [title, description]);
}
