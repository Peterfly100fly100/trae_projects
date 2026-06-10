const BASE_URL = 'http://192.168.2.5:8080/api';

export interface User {
  id: number;
  username: string;
  realName: string;
  email: string;
  phone: string;
  isAdmin: number;
  status: number;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface OvertimeRecord {
  id: number;
  userId: number;
  date: string;
  hours: number;
  createdAt: string;
}

export interface TripRecord {
  id: number;
  userId: number;
  date: string;
  type: string;
  leader: string;
  days: number;
  description: string;
  createdAt: string;
}

export interface SituationData {
  totalUsers: number;
  onDuty: number;
  businessTrip: number;
  todayReturn: number;
  overtimeToday: number;
  users: Array<{
    id: number;
    name: string;
    status: string;
    overtimeHours?: number;
    tripDays?: number;
  }>;
}

const createHeaders = (includeToken: boolean = true): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (includeToken) {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

export const authApi = {
  login: async (username: string, password: string): Promise<ApiResponse<LoginResponse>> => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },

  register: async (
    username: string,
    password: string,
    realName: string,
    email: string,
    phone: string
  ): Promise<ApiResponse<User>> => {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ username, password, realName, email, phone }),
    });
    return response.json();
  },
};

export const overtimeApi = {
  getByUser: async (userId: number): Promise<ApiResponse<OvertimeRecord[]>> => {
    const response = await fetch(`${BASE_URL}/overtime/user/${userId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  save: async (userId: number, date: string, hours: number): Promise<ApiResponse> => {
    const response = await fetch(`${BASE_URL}/overtime`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ userId, date, hours }),
    });
    return response.json();
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await fetch(`${BASE_URL}/overtime/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const tripApi = {
  getByUser: async (userId: number): Promise<ApiResponse<TripRecord[]>> => {
    const response = await fetch(`${BASE_URL}/trip/user/${userId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  save: async (
    userId: number,
    date: string,
    type: string,
    leader: string,
    days: number,
    description: string
  ): Promise<ApiResponse> => {
    const response = await fetch(`${BASE_URL}/trip`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ userId, date, type, leader, days, description }),
    });
    return response.json();
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await fetch(`${BASE_URL}/trip/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const situationApi = {
  getToday: async (): Promise<ApiResponse<SituationData>> => {
    const response = await fetch(`${BASE_URL}/situation/today`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },
};

export const adminApi = {
  getUsers: async (): Promise<ApiResponse<User[]>> => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return response.json();
  },

  updateUser: async (
    id: number,
    username: string,
    realName: string,
    email: string,
    phone: string,
    isAdmin: number,
    status: number
  ): Promise<ApiResponse<User>> => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify({ username, realName, email, phone, isAdmin, status }),
    });
    return response.json();
  },

  deleteUser: async (id: number): Promise<ApiResponse> => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return response.json();
  },
};