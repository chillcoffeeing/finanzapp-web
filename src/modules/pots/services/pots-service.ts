import type { AxiosInstance } from 'axios';
import type { Pot } from '@/shared/types/finance';

export interface CreatePotInput {
  name: string;
  target: string;
  themeColor: string;
}

export interface UpdatePotInput {
  name?: string;
  target?: string;
  themeColor?: string;
}

export interface IPotsService {
  list(): Promise<Pot[]>;
  create(input: CreatePotInput): Promise<Pot>;
  update(id: string, input: UpdatePotInput): Promise<Pot>;
  delete(id: string): Promise<void>;
  deposit(id: string, amount: string): Promise<Pot>;
  withdraw(id: string, amount: string): Promise<Pot>;
}

export class HttpPotsService implements IPotsService {
  constructor(private readonly http: AxiosInstance) {}
  async list() {
    const { data } = await this.http.get<{ items: Pot[] }>('/pots');
    return data.items;
  }
  async create(input: CreatePotInput) {
    const { data } = await this.http.post<Pot>('/pots', input);
    return data;
  }
  async update(id: string, input: UpdatePotInput) {
    const { data } = await this.http.patch<Pot>(`/pots/${id}`, input);
    return data;
  }
  async delete(id: string) {
    await this.http.delete(`/pots/${id}`);
  }
  async deposit(id: string, amount: string) {
    const { data } = await this.http.post<Pot>(`/pots/${id}/deposit`, { amount });
    return data;
  }
  async withdraw(id: string, amount: string) {
    const { data } = await this.http.post<Pot>(`/pots/${id}/withdraw`, { amount });
    return data;
  }
}
