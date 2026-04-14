import type { AxiosInstance } from 'axios';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface IAuthService {
  login(email: string, password: string): Promise<{ token: string; user: AuthUser }>;
  register(email: string, name: string, password: string): Promise<{ token: string; user: AuthUser }>;
  me(): Promise<AuthUser>;
  forgotPassword(email: string): Promise<{ message: string }>;
  resetPassword(token: string, password: string): Promise<{ message: string }>;
}

export class HttpAuthService implements IAuthService {
  constructor(private readonly http: AxiosInstance) {}

  async login(email: string, password: string) {
    const { data } = await this.http.post('/auth/login', { email, password });
    return data;
  }

  async register(email: string, name: string, password: string) {
    const { data } = await this.http.post('/auth/register', { email, name, password });
    return data;
  }

  async me() {
    const { data } = await this.http.get('/auth/me');
    return data.user;
  }

  async forgotPassword(email: string) {
    const { data } = await this.http.post('/auth/forgot-password', { email });
    return data;
  }

  async resetPassword(token: string, password: string) {
    const { data } = await this.http.post('/auth/reset-password', { token, password });
    return data;
  }
}
