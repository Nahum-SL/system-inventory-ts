const MAX_SEARCH_TERMS = 5;
export const searchTerms = (q?: string): string[] =>
  (q ?? "").split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_TERMS);