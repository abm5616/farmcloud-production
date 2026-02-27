import axios, { AxiosInstance, AxiosError } from 'axios';
import type { 
  Customer, Order, Animal, Breed, Offer, Delivery, User, Settings,
  PaginatedResponse, DashboardStats 
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle auth errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Token management
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  private clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  // Auth
  async login(username: string, password: string) {
    const response = await this.client.post('/api/token/', { username, password });
    this.setToken(response.data.access);
    return response.data;
  }

  async logout() {
    this.clearToken();
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await this.client.get('/api/dashboard/stats/');
    return response.data;
  }

  // Customers
  async getCustomers(params?: { search?: string; is_vip?: boolean; page?: number }) {
    const response = await this.client.get<PaginatedResponse<Customer>>('/api/customers/', { params });
    return response.data;
  }

  async getCustomer(id: number) {
    const response = await this.client.get<Customer>(`/api/customers/${id}/`);
    return response.data;
  }

  async createCustomer(data: Partial<Customer>) {
    const response = await this.client.post<Customer>('/api/customers/', data);
    return response.data;
  }

  async updateCustomer(id: number, data: Partial<Customer>) {
    const response = await this.client.patch<Customer>(`/api/customers/${id}/`, data);
    return response.data;
  }

  async deleteCustomer(id: number) {
    await this.client.delete(`/api/customers/${id}/`);
  }

  // Orders
  async getOrders(params?: { status?: string; search?: string; page?: number }) {
    const response = await this.client.get<PaginatedResponse<Order>>('/api/orders/', { params });
    return response.data;
  }

  async getOrder(id: number) {
    const response = await this.client.get<Order>(`/api/orders/${id}/`);
    return response.data;
  }

  async createOrder(data: Partial<Order>) {
    const response = await this.client.post<Order>('/api/orders/', data);
    return response.data;
  }

  async updateOrder(id: number, data: Partial<Order>) {
    const response = await this.client.patch<Order>(`/api/orders/${id}/`, data);
    return response.data;
  }

  async deleteOrder(id: number) {
    await this.client.delete(`/api/orders/${id}/`);
  }

  // Animals
  async getAnimals(params?: { status?: string; animal_type?: string; page?: number }) {
    const response = await this.client.get<PaginatedResponse<Animal>>('/api/animals/', { params });
    return response.data;
  }

  async getAnimal(id: number) {
    const response = await this.client.get<Animal>(`/api/animals/${id}/`);
    return response.data;
  }

  async createAnimal(data: Partial<Animal>) {
    const response = await this.client.post<Animal>('/api/animals/', data);
    return response.data;
  }

  async updateAnimal(id: number, data: Partial<Animal>) {
    const response = await this.client.patch<Animal>(`/api/animals/${id}/`, data);
    return response.data;
  }

  async deleteAnimal(id: number) {
    await this.client.delete(`/api/animals/${id}/`);
  }

  // Breeds
  async getBreeds() {
    const response = await this.client.get<Breed[]>('/api/breeds/');
    return response.data;
  }

  async getBreed(id: number) {
    const response = await this.client.get<Breed>(`/api/breeds/${id}/`);
    return response.data;
  }

  async createBreed(data: Partial<Breed>) {
    const response = await this.client.post<Breed>('/api/breeds/', data);
    return response.data;
  }

  async updateBreed(id: number, data: Partial<Breed>) {
    const response = await this.client.patch<Breed>(`/api/breeds/${id}/`, data);
    return response.data;
  }

  async deleteBreed(id: number) {
    await this.client.delete(`/api/breeds/${id}/`);
  }

  // Offers
  async getOffers(params?: { is_active?: boolean; page?: number }) {
    const response = await this.client.get<PaginatedResponse<Offer>>('/api/offers/', { params });
    return response.data;
  }

  async getOffer(id: number) {
    const response = await this.client.get<Offer>(`/api/offers/${id}/`);
    return response.data;
  }

  async createOffer(data: Partial<Offer>) {
    const response = await this.client.post<Offer>('/api/offers/', data);
    return response.data;
  }

  async updateOffer(id: number, data: Partial<Offer>) {
    const response = await this.client.patch<Offer>(`/api/offers/${id}/`, data);
    return response.data;
  }

  async deleteOffer(id: number) {
    await this.client.delete(`/api/offers/${id}/`);
  }

  // Users
  async getUsers(params?: { role?: string; status?: string; page?: number }) {
    const response = await this.client.get<PaginatedResponse<User>>('/api/users/', { params });
    return response.data;
  }

  async getUser(id: number) {
    const response = await this.client.get<User>(`/api/users/${id}/`);
    return response.data;
  }

  async createUser(data: Partial<User> & { password: string }) {
    const response = await this.client.post<User>('/api/users/', data);
    return response.data;
  }

  async updateUser(id: number, data: Partial<User>) {
    const response = await this.client.patch<User>(`/api/users/${id}/`, data);
    return response.data;
  }

  async deleteUser(id: number) {
    await this.client.delete(`/api/users/${id}/`);
  }

  async toggleUserStatus(id: number) {
    const response = await this.client.patch<User>(`/api/users/${id}/toggle_status/`);
    return response.data;
  }

  // Settings
  async getSettings() {
    const response = await this.client.get<Settings>('/api/settings/1/');
    return response.data;
  }

  async updateSettings(data: Partial<Settings>) {
    const response = await this.client.patch<Settings>('/api/settings/1/', data);
    return response.data;
  }
}

export const api = new ApiClient();
export default api;

// Named exports for convenience
export const getCustomers = (params?: { search?: string; is_vip?: boolean; page?: number }) => api.getCustomers(params);
export const getCustomer = (id: number) => api.getCustomer(id);
export const createCustomer = (data: Partial<Customer>) => api.createCustomer(data);
export const updateCustomer = (id: number, data: Partial<Customer>) => api.updateCustomer(id, data);
export const deleteCustomer = (id: number) => api.deleteCustomer(id);

export const getOrders = (params?: { status?: string; search?: string; page?: number }) => api.getOrders(params);
export const getOrder = (id: number) => api.getOrder(id);
export const createOrder = (data: Partial<Order>) => api.createOrder(data);
export const updateOrder = (id: number, data: Partial<Order>) => api.updateOrder(id, data);
export const deleteOrder = (id: number) => api.deleteOrder(id);

export const getAnimals = (params?: { status?: string; animal_type?: string; page?: number }) => api.getAnimals(params);
export const getAnimal = (id: number) => api.getAnimal(id);
export const createAnimal = (data: Partial<Animal>) => api.createAnimal(data);
export const updateAnimal = (id: number, data: Partial<Animal>) => api.updateAnimal(id, data);
export const deleteAnimal = (id: number) => api.deleteAnimal(id);

export const getBreeds = () => api.getBreeds();
export const getBreed = (id: number) => api.getBreed(id);
export const createBreed = (data: Partial<Breed>) => api.createBreed(data);
export const updateBreed = (id: number, data: Partial<Breed>) => api.updateBreed(id, data);
export const deleteBreed = (id: number) => api.deleteBreed(id);

export const getOffers = (params?: { is_active?: boolean; page?: number }) => api.getOffers(params);
export const getOffer = (id: number) => api.getOffer(id);
export const createOffer = (data: Partial<Offer>) => api.createOffer(data);
export const updateOffer = (id: number, data: Partial<Offer>) => api.updateOffer(id, data);
export const deleteOffer = (id: number) => api.deleteOffer(id);

export const getUsers = (params?: { role?: string; status?: string; page?: number }) => api.getUsers(params);
export const getUser = (id: number) => api.getUser(id);
export const createUser = (data: Partial<User> & { password: string }) => api.createUser(data);
export const updateUser = (id: number, data: Partial<User>) => api.updateUser(id, data);
export const deleteUser = (id: number) => api.deleteUser(id);
export const toggleUserStatus = (id: number) => api.toggleUserStatus(id);

export const getSettings = () => api.getSettings();
export const updateSettings = (data: Partial<Settings>) => api.updateSettings(data);
