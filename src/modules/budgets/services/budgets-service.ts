import type { AxiosInstance } from 'axios';
import type { Budget } from '@/shared/types/finance';

export interface CreateBudgetInput {
  categoryId: string;
  maximum: string;
  themeColor: string;
}

export interface UpdateBudgetInput {
  maximum?: string;
  themeColor?: string;
}

export interface IBudgetsService {
  list(): Promise<Budget[]>;
  create(input: CreateBudgetInput): Promise<Budget>;
  update(id: string, input: UpdateBudgetInput): Promise<Budget>;
  delete(id: string): Promise<void>;
}

export class HttpBudgetsService implements IBudgetsService {
  constructor(private readonly http: AxiosInstance) {}
  async list() {
    const { data } = await this.http.get<{ items: Budget[] }>('/budgets');
    return data.items;
  }
  async create(input: CreateBudgetInput) {
    const { data } = await this.http.post<Budget>('/budgets', input);
    return data;
  }
  async update(id: string, input: UpdateBudgetInput) {
    const { data } = await this.http.patch<Budget>(`/budgets/${id}`, input);
    return data;
  }
  async delete(id: string) {
    await this.http.delete(`/budgets/${id}`);
  }
}
