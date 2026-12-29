/**
 * Generates a deduplicated array of public routes for prerendering.
 * Fixed routes are always included first in the specified order, then work and series routes.
 * Slugs are validated against ^[a-z0-9]+(?:-[a-z0-9]+)*$.
 */
export function publicRoutes(works: readonly { slug: string }[], series: readonly { slug: string }[]): string[] {
  const fixedRoutes = ["/", "/archivo", "/artista", "/eventos", "/contacto", "/taller"];
  const routeSet = new Set<string>();

  // Add fixed routes first
  for (const route of fixedRoutes) {
    routeSet.add(route);
  }

  // Helper to validate slug
  const isValidSlug = (slug: string): boolean => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

  // Add work routes with validation, preserving original array order
  for (const { slug } of works) {
    if (!isValidSlug(slug)) {
      throw new Error(`Invalid work slug: ${slug}`);
    }
    routeSet.add(`/obra/${slug}`);
  }

  // Add series routes with validation, preserving original array order
  for (const { slug } of series) {
    if (!isValidSlug(slug)) {
      throw new Error(`Invalid series slug: ${slug}`);
    }
    routeSet.add(`/serie/${slug}`);
  }

  // Convert to array - Set preserves insertion order, so fixed routes come first,
  // followed by works in their original order, then series in their original order.
  return Array.from(routeSet);
}
