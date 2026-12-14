import { apiRequest } from '../../lib/apiClient';
import type { TeamMember, UserProfile } from '../../types';

export const settingsService = {
  updateProfile(input: {
    name?: string;
    email?: string;
    role?: string;
    theme?: 'light' | 'dark';
  }) {
    return apiRequest<{ user: UserProfile; team: TeamMember[] }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  changePassword(input: { currentPassword: string; newPassword: string }) {
    return apiRequest<{ ok: boolean }>('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  deleteWorkspace() {
    return apiRequest<{ ok: boolean }>('/api/auth/workspace', {
      method: 'DELETE',
    });
  },
};
