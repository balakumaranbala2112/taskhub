import { apiRequest } from '../../lib/apiClient';
import type { UserProfile } from '../../types';

export const settingsService = {
  updateProfile(input: {
    name?: string;
    email?: string;
    dailyDigest?: boolean;
    theme?: 'light' | 'dark';
  }) {
    return apiRequest<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  deleteWorkspace() {
    return apiRequest<{ ok: boolean }>('/api/auth/workspace', {
      method: 'DELETE',
    });
  },
};
