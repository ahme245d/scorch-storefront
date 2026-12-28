/** Resolve a public asset against the configured base path (GitHub Pages subpath). */
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

/** The generator writes a 700px companion for every full-size shot. */
export const srcSetFor = (src: string): string => {
  const small = src.replace(/\.webp$/, '-sm.webp');
  return `${asset(small)} 700w, ${asset(src)} 1400w`;
};
