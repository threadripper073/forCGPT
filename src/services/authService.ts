import api from '@/lib/axios';
import { User } from '@/contexts/AuthContext';

interface LoginResponse {
  status: boolean;
  message?: string;
  data?: {
    user: User;
    token: string;
  };
  errors?: Record<string, string[]>;
}

export const authService = {
  async login(email: string, password: string, rememberMe: boolean = false): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/IbasePMProERP/ApiNoAuth/User/Login', {
      username: email,  //  'email' to 'username'
      password: password,
      customer_subscription_plan_code: "IBASEPMPRO_ERP_DEMO",
      type: "Web",
      latitude: "29.533721",
      longitude: "75.0284235"
    });
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.get('/IbasePMProCRM/Logout');
    } catch {
      // Continue with local logout even if API fails
    }
  },
};