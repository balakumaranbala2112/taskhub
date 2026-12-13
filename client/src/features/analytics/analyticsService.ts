import { apiRequest } from '../../lib/apiClient';
import type { AnalyticsData } from '../../types';

export const analyticsService = {
  getAnalytics() {
    return apiRequest<AnalyticsData>('/api/analytics');
  },
};
