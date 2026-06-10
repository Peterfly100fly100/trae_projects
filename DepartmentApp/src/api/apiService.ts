import { User, OvertimeRecord, TripRecord, UserStatus } from '../types';

const BASE_URL = 'http://192.168.2.5:8080/api';

let token: string | null = null;

export const setToken = (newToken: string) => {
  token = newToken;
};

export const getToken = () => token;

const createHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const authApi = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  register: async (username: string, realName: string, password: string) => {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ username, realName, password }),
    });
    return response.json();
  },
};

export const userApi = {
  getAll: async () => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  getById: async (id: number) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  create: async (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(user),
    });
    return response.json();
  },

  update: async (id: number, user: Partial<User>) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(user),
    });
    return response.json();
  },

  delete: async (id: number) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const overtimeApi = {
  save: async (userId: number, date: string, hours: number, remark?: string) => {
    const response = await fetch(`${BASE_URL}/overtime`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ userId, date, hours, remark }),
    });
    return response.json();
  },

  getByUser: async (userId: number) => {
    const response = await fetch(`${BASE_URL}/overtime/user/${userId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  getByUserAndDate: async (userId: number, date: string) => {
    const response = await fetch(`${BASE_URL}/overtime/user/${userId}/date/${date}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  delete: async (userId: number, date: string) => {
    const response = await fetch(`${BASE_URL}/overtime/user/${userId}/date/${date}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const tripApi = {
  save: async (userId: number, date: string, type: '出差' | '返回', leader: string, days: number, description: string) => {
    const response = await fetch(`${BASE_URL}/trip`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ userId, date, type, leader, days, description }),
    });
    return response.json();
  },

  getByUser: async (userId: number) => {
    const response = await fetch(`${BASE_URL}/trip/user/${userId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  getByUserAndDate: async (userId: number, date: string) => {
    const response = await fetch(`${BASE_URL}/trip/user/${userId}/date/${date}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  delete: async (userId: number, date: string) => {
    const response = await fetch(`${BASE_URL}/trip/user/${userId}/date/${date}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const situationApi = {
  getToday: async () => {
    const response = await fetch(`${BASE_URL}/situation/today`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export type ApiResponse<T = unknown> = {
  code: number;
  message: string;
  data: T;
};

export type LoginResponseData = {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
};