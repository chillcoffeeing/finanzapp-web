import type { AxiosInstance } from 'axios';
import type { Overview } from '@/shared/types/finance';

export interface IOverviewService {
  get(): Promise<Overview>;
}

export class HttpOverviewService implements IOverviewService {
  constructor(private readonly http: AxiosInstance) {}
  async get() {
    const { data } = await this.http.get<Overview>('/overview');
    return data;
  }
}
