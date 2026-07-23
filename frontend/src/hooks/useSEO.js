import { useEffect } from 'react';

const DEFAULT_TITLE = 'Kanha Dental Shop — Premium Dental Supplies Online';
const DEFAULT_DESCRIPTION = 'Shop genuine dental supplies online — handpieces, materials, orthodontic supplies, and sterilization equipment, with bulk pricing for clinics.';

const setMetaTag = (attr, key, content) => {
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

/**
 * Sets the document title, meta description, canonical URL, and Open Graph
 * tags for the current page. Call at the top of any page component.
 *
 * Reverts to the site defaults on unmount, so navigating to a page that
 * doesn't call this hook doesn't leave a stale title/description behind.
 */
export const useSEO = ({ title, description, image } = {}) => {
  useEffect(() => {
    document.title = title ? `${title} | Kanha Dental Shop` : DEFAULT_TITLE;
    setMetaTag('name', 'description', description || DEFAULT_DESCRIPTION);
    setMetaTag('property', 'og:title', title ? `${title} | Kanha Dental Shop` : DEFAULT_TITLE);
    setMetaTag('property', 'og:description', description || DEFAULT_DESCRIPTION);
    if (image) setMetaTag('property', 'og:image', image);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.href);

    return () => {
      document.title = DEFAULT_TITLE;
      setMetaTag('name', 'description', DEFAULT_DESCRIPTION);
    };
  }, [title, description, image]);
};
