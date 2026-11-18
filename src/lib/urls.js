/** Public assets must also resolve under a GitHub Pages repository subpath. */
export function asset(file) {
  const base = import.meta.env.BASE_URL;
  return `${base.endsWith('/') ? base : `${base}/`}assets/${file}`;
}
