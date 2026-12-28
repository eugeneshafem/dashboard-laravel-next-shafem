import type { MetadataRoute } from 'next';

/** Admin panel: closed from search engines. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
