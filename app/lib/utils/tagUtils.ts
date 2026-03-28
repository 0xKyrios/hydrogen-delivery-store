export type TagValue = string | null | undefined;

export function normalizeTags(tags: TagValue[]): string[] {
  return tags
    .map((tag) => (typeof tag === 'string' ? tag.toLowerCase() : null))
    .filter((tag): tag is string => Boolean(tag));
}

export function normalizeTagValue(tag?: string | null): string {
  return typeof tag === 'string' ? tag.toLowerCase() : '';
}

export function hasExactTag(tags: TagValue[], value: string): boolean {
  const normalizedValue = value.toLowerCase();
  return normalizeTags(tags).some((tag) => tag === normalizedValue);
}

export function hasTagSubstring(tags: TagValue[], value: string): boolean {
  const normalizedValue = value.toLowerCase();
  return normalizeTags(tags).some((tag) => tag.includes(normalizedValue));
}

export function isAddonTag(tag: string): boolean {
  const normalized = tag.toLowerCase();
  return normalized.includes('add-on') || normalized.includes('addon');
}

export function extractFilterCategories(tags: TagValue[]): string[] {
  return tags
    .filter((tag): tag is string => typeof tag === 'string')
    .filter((tag) => tag.toLowerCase().startsWith('filter:'))
    .map((tag) => {
      const firstColonIndex = tag.indexOf(':');
      if (firstColonIndex === -1) return null;
      return tag
        .slice(firstColonIndex + 1)
        .trim()
        .toLowerCase();
    })
    .filter((tag): tag is string => Boolean(tag));
}
