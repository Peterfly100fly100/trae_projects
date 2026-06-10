import { User, OvertimeRecord, TripRecord, UserStatus } from '../types';

export const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    password: 'admin',
    realName: '系统管理员',
    isAdmin: true,
    status: 1,
    createdAt: '2026-01-01 00:00:00',
    updatedAt: '2026-01-01 00:00:00',
  },
  {
    id: 2,
    username: 'zhangsan',
    password: '123456',
    realName: '张三',
    isAdmin: false,
    status: 1,
    createdAt: '2026-01-02 00:00:00',
    updatedAt: '2026-01-02 00:00:00',
  },
  {
    id: 3,
    username: 'lisi',
    password: '123456',
    realName: '李四',
    isAdmin: false,
    status: 1,
    createdAt: '2026-01-03 00:00:00',
    updatedAt: '2026-01-03 00:00:00',
  },
  {
    id: 4,
    username: 'wangwu',
    password: '123456',
    realName: '王五',
    isAdmin: false,
    status: 1,
    createdAt: '2026-01-04 00:00:00',
    updatedAt: '2026-01-04 00:00:00',
  },
];

export const mockOvertimeRecords: OvertimeRecord[] = [
  { id: 1, userId: 2, date: '2026-05-15', hours: 3, createdAt: '2026-05-15 09:00:00', updatedAt: '2026-05-15 09:00:00' },
  { id: 2, userId: 2, date: '2026-05-20', hours: 5, createdAt: '2026-05-20 18:00:00', updatedAt: '2026-05-20 18:00:00' },
  { id: 3, userId: 3, date: '2026-05-25', hours: 2, createdAt: '2026-05-25 17:30:00', updatedAt: '2026-05-25 17:30:00' },
  { id: 4, userId: 4, date: '2026-05-30', hours: 4, createdAt: '2026-05-30 19:00:00', updatedAt: '2026-05-30 19:00:00' },
];

export const mockTripRecords: TripRecord[] = [
  { id: 1, userId: 2, date: '2026-05-28', type: '出差', leader: '王经理', days: 3, description: '参加技术培训', createdAt: '2026-05-28 08:00:00', updatedAt: '2026-05-28 08:00:00' },
  { id: 2, userId: 3, date: '2026-05-30', type: '出差', leader: '李总', days: 5, description: '客户拜访', createdAt: '2026-05-30 09:00:00', updatedAt: '2026-05-30 09:00:00' },
];

export const mockUserStatus: UserStatus[] = [
  { userId: 1, status: 'on_duty', lastUpdateTime: '2026-05-30 09:00:00' },
  { userId: 2, status: 'business_trip', tripStartDate: '2026-05-28', lastUpdateTime: '2026-05-28 08:00:00' },
  { userId: 3, status: 'business_trip', tripStartDate: '2026-05-30', lastUpdateTime: '2026-05-30 09:00:00' },
  { userId: 4, status: 'on_duty', lastUpdateTime: '2026-05-30 08:00:00' },
];

export const overtimeHours = Array.from({ length: 13 }, (_, i) => i);