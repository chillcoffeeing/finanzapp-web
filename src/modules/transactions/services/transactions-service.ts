import type { AxiosInstance } from 'axios';
import type { Category, Pagination, Transaction } from '@/shared/types/finance';

export interface ListParams {
  q?: string;
  categoryId?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateTransactionInput {
  categoryId: string;
  counterparty: string;
  description: string;
  amount: string;
  date: string;
  isRecurring?: boolean;
}

export interface ITransactionsService {
  list(params: ListParams): Promise<Pagination>;
  listCategories(): Promise<Category[]>;
  create(input: CreateTransactionInput): Promise<Transaction>;
  delete(id: string): Promise<void>;
}

export class HttpTransactionsService implements ITransactionsService {
  constructor(private readonly http: AxiosInstance) {}

  async list(params: ListParams) {
    const { data } = await this.http.get<Pagination>('/transactions', { params });
    return data;
  }

  async listCategories() {
    const { data } = await this.http.get<{ items: Category[] }>('/categories');
    return data.items;
  }

  async create(input: CreateTransactionInput) {
    const { data } = await this.http.post<Transaction>('/transactions', input);
    return data;
  }

  async delete(id: string) {
    await this.http.delete(`/transactions/${id}`);
  }
}
