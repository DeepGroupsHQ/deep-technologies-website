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

export function usePageSEO({ title, description }: PageSEOOptions) {
  useEffect(() => {
    const fullTitle =
      title === 'DEEP TECHNOLOGIES'
        ? 'DEEP TECHNOLOGIES — Innovate • Build • Transform'
        : `${title} | DEEP TECHNOLOGIES`;

    document.title = fullTitle;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
  }, [title, description]);
}
