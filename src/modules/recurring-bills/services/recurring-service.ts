import type { AxiosInstance } from 'axios';
import type { RecurringBill } from '@/shared/types/finance';

export interface Summary {
  paidTotal: string;
  upcomingTotal: string;
  dueSoonTotal: string;
  count: number;
}

export interface IRecurringService {
  list(): Promise<RecurringBill[]>;
  summary(): Promise<Summary>;
}

export class HttpRecurringService implements IRecurringService {
  constructor(private readonly http: AxiosInstance) {}
  async list() {
    const { data } = await this.http.get<{ items: RecurringBill[] }>('/recurring-bills');
    return data.items;
  }
  async summary() {
    const { data } = await this.http.get<Summary>('/recurring-bills/summary');
    return data;
  }
}
