/**
 * A cmdk `Command` filter that matches the search against option labels only (passed to each item as
 * `keywords`), never the hidden id `value`.
 */
export const matchLabel = (_value: string, search: string, keywords: string[] = []): number =>
  keywords.some(keyword => keyword.toLowerCase().includes(search.trim().toLowerCase())) ? 1 : 0;
