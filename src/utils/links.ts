export function isPlaceholderHref(href: string): boolean {
  const normalized = href.trim();
  return (
    normalized === '' ||
    normalized === '#' ||
    normalized === '#resume-slot' ||
    normalized === 'https://drive.google.com/'
  );
}
