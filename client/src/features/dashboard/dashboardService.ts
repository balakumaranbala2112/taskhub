import { apiRequest } from '../../lib/apiClient';
import type { DashboardData } from '../../types';

export const dashboardService = {
  getDashboard() {
    return apiRequest<DashboardData>('/api/dashboard');
  },
};
