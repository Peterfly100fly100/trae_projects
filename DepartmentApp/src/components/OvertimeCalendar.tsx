import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { overtimeApi, type ApiResponse } from '../api/apiService';
import { overtimeHours } from '../data/mockData';

interface OvertimeCalendarProps {
  userId: number;
}

export const OvertimeCalendar: React.FC<OvertimeCalendarProps> = ({ userId }) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHours, setSelectedHours] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markedDates, setMarkedDates] = useState<Record<string, { marked: boolean; dotColor: string; customStyles?: { textColor: string } }>>({});

  useEffect(() => {
    loadOvertimeData();
  }, [userId]);

  const loadOvertimeData = async () => {
    try {
      const response: ApiResponse<{ date: string; hours: number }[]> = await overtimeApi.getByUser(userId);
      
      if (response.code === 200 && response.data) {
        const newMarkedDates: Record<string, { marked: boolean; dotColor: string; customStyles?: { textColor: string } }> = {};
        response.data.forEach(record => {
          newMarkedDates[record.date] = {
            marked: true,
            dotColor: '#2563eb',
            customStyles: { textColor: '#2563eb' },
          };
        });
        setMarkedDates(newMarkedDates);
      }
    } catch (error) {
      console.log('加载加班数据失败:', error);
    }
  };

  const handleDayPress = async (day: DateData) => {
    setSelectedDate(day.dateString);
    
    try {
      const response: ApiResponse<{ hours: number }> = await overtimeApi.getByUserAndDate(userId, day.dateString);
      if (response.code === 200 && response.data) {
        setSelectedHours(response.data.hours);
      } else {
        setSelectedHours(0);
      }
    } catch (error) {
      setSelectedHours(0);
    }
    
    setModalVisible(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response: ApiResponse = await overtimeApi.save(userId, selectedDate!, selectedHours);
      
      if (response.code === 200) {
        Alert.alert('成功', '加班记录已保存');
        await loadOvertimeData();
      } else {
        Alert.alert('错误', response.message || '保存失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络连接失败');
    } finally {
      setLoading(false);
      setModalVisible(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>加班管理</Text>
      <Calendar
        onDayPress={handleDayPress}
        markedDates={markedDates}
        theme={{
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#6b7280',
          selectedDayBackgroundColor: '#2563eb',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#2563eb',
          dayTextColor: '#374151',
          textDisabledColor: '#d1d5db',
          monthTextColor: '#1f2937',
          arrowColor: '#2563eb',
        }}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedDate} 选择加班时间</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.hoursGrid}>
              {overtimeHours.map(hour => (
                <TouchableOpacity
                  key={hour}
                  style={[styles.hourButton, selectedHours === hour && styles.hourButtonSelected]}
                  onPress={() => setSelectedHours(hour)}
                >
                  <Text style={[styles.hourText, selectedHours === hour && styles.hourTextSelected]}>
                    {hour}小时
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.saveButtonText}>确认保存</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    padding: 16,
    paddingBottom: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalClose: {
    fontSize: 24,
    color: '#9ca3af',
    padding: 8,
  },
  hoursGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  hourButton: {
    width: '23%',
    height: 48,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourButtonSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  hourText: {
    fontSize: 14,
    color: '#374151',
  },
  hourTextSelected: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  saveButton: {
    height: 48,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
  },
});