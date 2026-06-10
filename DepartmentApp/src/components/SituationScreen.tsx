import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { situationApi, type ApiResponse } from '../api/apiService';

interface UserStatusInfo {
  userId: number;
  realName: string;
  status: string;
  overtimeHours: number;
  tripLeader: string;
  tripDays: number;
}

interface SituationResponse {
  onDutyCount: number;
  tripCount: number;
  userStatusList: UserStatusInfo[];
}

export const SituationScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'trip' | 'overtime'>('trip');
  const [situationData, setSituationData] = useState<SituationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSituationData();
  }, []);

  const loadSituationData = async () => {
    setLoading(true);
    try {
      const response: ApiResponse<SituationResponse> = await situationApi.getToday();
      
      if (response.code === 200 && response.data) {
        setSituationData(response.data);
      }
    } catch (error) {
      console.log('加载态势数据失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSituationData();
  };

  const getStatusLabel = (status: string) => status === 'on_duty' ? '在岗' : '出差';
  const getStatusColor = (status: string) => status === 'on_duty' ? '#16a34a' : '#f59e0b';
  const getStatusBg = (status: string) => status === 'on_duty' ? '#dcfce7' : '#fef3c7';

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{situationData?.onDutyCount || 0}</Text>
          <Text style={styles.statLabel}>在岗人数</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{situationData?.tripCount || 0}</Text>
          <Text style={styles.statLabel}>出差人数</Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'trip' && styles.tabButtonActive]}
          onPress={() => setActiveTab('trip')}
        >
          <Text style={[styles.tabText, activeTab === 'trip' && styles.tabTextActive]}>出差态势</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'overtime' && styles.tabButtonActive]}
          onPress={() => setActiveTab('overtime')}
        >
          <Text style={[styles.tabText, activeTab === 'overtime' && styles.tabTextActive]}>加班态势</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'trip' ? (
          situationData?.userStatusList.map(user => (
            <View key={user.userId} style={styles.statusCard}>
              <View style={styles.statusHeader}>
                <Text style={styles.userName}>{user.realName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusBg(user.status) }]}>
                  <Text style={{ color: getStatusColor(user.status), fontWeight: 'bold' }}>
                    {getStatusLabel(user.status)}
                  </Text>
                </View>
              </View>
              <Text style={styles.statusInfo}>
                {user.status === 'business_trip' 
                  ? `出差中，领导：${user.tripLeader || '未知'}，预计${user.tripDays || 0}天` 
                  : '今日正常上班'}
              </Text>
            </View>
          ))
        ) : (
          situationData?.userStatusList.map(user => (
            <View key={user.userId} style={styles.statusCard}>
              <View style={styles.statusHeader}>
                <Text style={styles.userName}>{user.realName}</Text>
                <View style={[styles.statusBadge, user.overtimeHours > 0 ? { backgroundColor: '#dbeafe' } : { backgroundColor: '#dcfce7' }]}>
                  <Text style={user.overtimeHours > 0 ? { color: '#2563eb', fontWeight: 'bold' } : { color: '#16a34a', fontWeight: 'bold' }}>
                    {user.overtimeHours}小时
                  </Text>
                </View>
              </View>
              <Text style={styles.statusInfo}>{user.overtimeHours > 0 ? '今日加班' : '正常下班'}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    marginHorizontal: 16,
    borderRadius: 8,
    padding: 4,
    width: '90%',
  },
  tabButton: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  tabButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#2563eb',
  },
  content: {
    padding: 16,
    width: '100%',
    flex: 1,
  },
  statusCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusInfo: {
    fontSize: 13,
    color: '#6b7280',
  },
});