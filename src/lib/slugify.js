export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function uniqueSlug(base, existingSlugs) {
  const s = slugify(base) || 'survey';
  if (!existingSlugs.includes(s)) return s;
  let i = 2;
  while (existingSlugs.includes(`${s}-${i}`)) i++;
  return `${s}-${i}`;
}
