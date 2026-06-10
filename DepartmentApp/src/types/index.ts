export interface User {
  id: number;
  username: string;
  password: string;
  realName: string;
  email?: string;
  phone?: string;
  isAdmin: boolean;
  status: number;
  createdAt: string;
  updatedAt: string;
}

export interface OvertimeRecord {
  id: number;
  userId: number;
  date: string;
  hours: number;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TripRecord {
  id: number;
  userId: number;
  date: string;
  type: '出差' | '返回';
  leader: string;
  days: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserStatus {
  userId: number;
  status: 'on_duty' | 'business_trip';
  tripStartDate?: string;
  tripEndDate?: string;
  lastUpdateTime: string;
}

export interface AuthState {
  isLoggedIn: boolean;
  user: User | null;
}

export type TabType = 'overtime' | 'trip' | 'situation' | 'info' | 'admin';