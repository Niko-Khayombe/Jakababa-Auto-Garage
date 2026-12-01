import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://jakababa-auto-garage.vercel.app';
const DEFAULT_IMAGE = `${SITE_URL}/images/generated/hero-garage.webp`;

const pages: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Jakababa Auto Garage | Professional Automotive Services',
    description:
      'Discover automotive services at Jakababa Auto Garage, including professional spray painting, body works, mechanical repairs, diagnostics and vehicle detailing.',
  },
  '/about': {
    title: 'About Us | Jakababa Auto Garage',
    description:
      'Learn about Jakababa Auto Garage, our approach to automotive care, vehicle restoration, spray painting and body repair services.',
  },
  '/services': {
    title: 'Our Services | Spray Painting, Body Works & Repairs',
    description:
      'Explore Jakababa Auto Garage services, including vehicle spray painting, body works, mechanical repairs, diagnostics and detailing.',
  },
  '/gallery': {
    title: 'Gallery | Jakababa Auto Garage',
    description:
      'Explore illustrative images of automotive spray painting, body works, detailing and mechanical services at Jakababa Auto Garage.',
  },
  '/booking': {
    title: 'Request a Service | Jakababa Auto Garage',
    description:
      'Send a service or appointment request to Jakababa Auto Garage for spray painting, body works, mechanical repairs and other automotive services.',
  },
  '/contact': {
    title: 'Contact Us | Jakababa Auto Garage',
    description:
      'Get in touch with Jakababa Auto Garage to enquire about automotive services, vehicle repairs, spray painting and bookings.',
  },
};

function setMeta(name: string, content: string, property = false) {
  const attribute = property ? 'property' : 'name';
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${name}"]`,
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.content = content;
}

export default function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = pages[pathname];
    const isAdmin = pathname.startsWith('/admin');
    const isNotFound = !page && !isAdmin;

    const title = page
      ? page.title
      : isAdmin
        ? 'Admin Area | Jakababa Auto Garage'
        : 'Page Not Found | Jakababa Auto Garage';

    const description = page?.description ??
      'Jakababa Auto Garage administration area.';

    const canonicalUrl = `${SITE_URL}${pathname}`;

    document.title = title;

    setMeta('description', description);
    setMeta('robots', isAdmin || isNotFound ? 'noindex, nofollow' : 'index, follow');

    setMeta('og:type', 'website', true);
    setMeta('og:site_name', 'Jakababa Auto Garage', true);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:url', canonicalUrl, true);
    setMeta('og:image', DEFAULT_IMAGE, true);
    setMeta('og:image:alt', 'Jakababa Auto Garage workshop', true);

    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', DEFAULT_IMAGE);

    let canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }

    if (page) {
      canonical.href = canonicalUrl;
    } else {
      canonical.removeAttribute('href');
    }
  }, [pathname]);

  return null;
}
