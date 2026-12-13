import { apiRequest } from '../../lib/apiClient';
import type { SearchResults } from '../../types';

export const searchService = {
  search(q: string, save = false) {
    const qs = new URLSearchParams({ q, save: save ? 'true' : 'false' });
    return apiRequest<SearchResults>(`/api/search?${qs.toString()}`);
  },
};
