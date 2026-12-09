export const getAssetUrl = (path: string): string => {
  if (!path) return '';
  // If absolute URL or data URL, return as is
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const base = import.meta.env.BASE_URL || './';
  return `${base}${cleanPath}`;
};
