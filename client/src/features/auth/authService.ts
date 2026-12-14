import { apiRequest } from '../../lib/apiClient';
import type { TeamMember, UserProfile, WorkspaceInfo } from '../../types';

export interface AuthSessionResponse {
  user: UserProfile;
  team: TeamMember[];
  workspace: WorkspaceInfo;
}

export const authService = {
  register(input: { name: string; email: string; password: string }) {
    return apiRequest<AuthSessionResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  login(input: { email: string; password: string }) {
    return apiRequest<AuthSessionResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  loginDemo() {
    return apiRequest<AuthSessionResponse>('/api/auth/demo', {
      method: 'POST',
    });
  },

  getSession() {
    return apiRequest<AuthSessionResponse>('/api/auth/me');
  },

  logout() {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },
};
