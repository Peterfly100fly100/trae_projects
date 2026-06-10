import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { tripApi, type ApiResponse } from '../api/apiService';

interface TripCalendarProps {
  userId: number;
}

export const TripCalendar: React.FC<TripCalendarProps> = ({ userId }) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [markedDates, setMarkedDates] = useState<Record<string, { marked: boolean; dotColor: string }>>({});
  const [formData, setFormData] = useState({
    type: '出差' as const,
    leader: '',
    days: '',
    description: '',
  });

  useEffect(() => {
    loadTripData();
  }, [userId]);

  const loadTripData = async () => {
    try {
      const response: ApiResponse<{ date: string; type: string }[]> = await tripApi.getByUser(userId);
      
      if (response.code === 200 && response.data) {
        const newMarkedDates: Record<string, { marked: boolean; dotColor: string }> = {};
        response.data.forEach(record => {
          newMarkedDates[record.date] = {
            marked: true,
            dotColor: record.type === '出差' ? '#f59e0b' : '#16a34a',
          };
        });
        setMarkedDates(newMarkedDates);
      }
    } catch (error) {
      console.log('加载出差数据失败:', error);
    }
  };

  const handleDayPress = async (day: DateData) => {
    setSelectedDate(day.dateString);
    
    try {
      const response: ApiResponse<{ type: string; leader: string; days: number; description: string }> = 
        await tripApi.getByUserAndDate(userId, day.dateString);
      
      if (response.code === 200 && response.data) {
        setFormData({
          type: response.data.type === '返回' ? '返回' : '出差',
          leader: response.data.leader || '',
          days: response.data.days?.toString() || '',
          description: response.data.description || '',
        });
      } else {
        setFormData({ type: '出差', leader: '', days: '', description: '' });
      }
    } catch (error) {
      setFormData({ type: '出差', leader: '', days: '', description: '' });
    }
    
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.leader || !formData.days || !formData.description) {
      Alert.alert('提示', '请填写完整信息');
      return;
    }

    setLoading(true);
    try {
      const response: ApiResponse = await tripApi.save(
        userId,
        selectedDate!,
        formData.type,
        formData.leader,
        parseInt(formData.days),
        formData.description
      );
      
      if (response.code === 200) {
        Alert.alert('成功', '出差记录已保存');
        await loadTripData();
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
      <Text style={styles.title}>出差管理</Text>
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
              <Text style={styles.modalTitle}>出差登记</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>类型</Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[styles.typeButton, formData.type === '出差' && styles.typeButtonSelected]}
                  onPress={() => setFormData({ ...formData, type: '出差' })}
                >
                  <Text style={[styles.typeText, formData.type === '出差' && styles.typeTextSelected]}>出差</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, formData.type === '返回' && styles.typeButtonSelected]}
                  onPress={() => setFormData({ ...formData, type: '返回' })}
                >
                  <Text style={[styles.typeText, formData.type === '返回' && styles.typeTextSelected]}>返回</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>安排领导</Text>
              <TextInput
                style={styles.input}
                placeholder="请输入领导姓名"
                value={formData.leader}
                onChangeText={text => setFormData({ ...formData, leader: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>预计天数</Text>
              <TextInput
                style={styles.input}
                placeholder="请输入天数"
                keyboardType="numeric"
                value={formData.days}
                onChangeText={text => setFormData({ ...formData, days: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>出差事项</Text>
              <TextInput
                style={styles.textarea}
                placeholder="请输入出差事项"
                multiline
                numberOfLines={4}
                value={formData.description}
                onChangeText={text => setFormData({ ...formData, description: text })}
              />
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
    maxHeight: '80%',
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
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    height: 48,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeButtonSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  typeText: {
    fontSize: 14,
    color: '#374151',
  },
  typeTextSelected: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  textarea: {
    height: 100,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    textAlignVertical: 'top',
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