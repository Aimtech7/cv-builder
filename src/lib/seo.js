/**
 * SEO & Open Graph Meta Tags Helper Utility
 * Updates document.title and inserts/updates meta tags dynamically for public pages, portfolios, and resumes.
 */

export function updateMetaTags({
  title = '',
  description = '',
  image = '',
  url = typeof window !== 'undefined' ? window.location.href : '',
  type = 'website',
  keywords = '',
  author = '',
}) {
  if (typeof document === 'undefined') return;

  // 1. Update Document Title
  if (title) {
    document.title = title;
  }

  // Helper to set or update meta tag
  const setMeta = (selector, attrName, attrValue, content) => {
    if (!content) return;
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  // 2. Standard Meta Tags
  if (description) {
    setMeta('meta[name="description"]', 'name', 'description', description);
  }
  if (keywords) {
    setMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
  }
  if (author) {
    setMeta('meta[name="author"]', 'name', 'author', author);
  }

  // 3. Open Graph Tags
  if (title) {
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  }
  if (description) {
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  }
  if (url) {
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
  }
  if (type) {
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
  }
  if (image) {
    setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  } else {
    setMeta('meta[property="og:image"]', 'property', 'og:image', `${window.location.origin}/cv.png`);
  }
  setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'AimnexTech CV & Portfolio Engine');
}

/**
 * Custom React Hook for SEO metadata management
 */
import { useEffect } from 'react';
import { useResumeSEO } from '@/hooks/useResumeSEO';

export { useResumeSEO };

export function useSEO({ title, description, image, url, type, keywords, author }) {
  useEffect(() => {
    updateMetaTags({ title, description, image, url, type, keywords, author });
  }, [title, description, image, url, type, keywords, author]);
}

