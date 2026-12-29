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

  // Add work routes with validation
  for (const { slug } of works) {
    if (!isValidSlug(slug)) {
      throw new Error(`Invalid work slug: ${slug}`);
    }
    routeSet.add(`/obra/${slug}`);
  }

  // Add series routes with validation
  for (const { slug } of series) {
    if (!isValidSlug(slug)) {
      throw new Error(`Invalid series slug: ${slug}`);
    }
    routeSet.add(`/serie/${slug}`);
  }

  // Convert to array and sort by fixed routes first, then alphabetically for consistency
  const routes = Array.from(routeSet);
  
  // Create a map of fixed routes for quick lookup
  const fixedRouteSet = new Set(fixedRoutes);
  
  // Separate fixed and dynamic routes
  const dynamicRoutes = routes.filter(route => !fixedRouteSet.has(route));
  
  // Sort dynamic routes alphabetically for deterministic output
  dynamicRoutes.sort();
  
  return [...fixedRoutes, ...dynamicRoutes];
}
