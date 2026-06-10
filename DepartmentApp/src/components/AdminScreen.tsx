import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { userApi, type ApiResponse } from '../api/apiService';
import { User } from '../types';

export const AdminScreen: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    realName: '',
    password: '',
    isAdmin: 0,
    status: 1,
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response: ApiResponse<User[]> = await userApi.getAll();
      
      if (response.code === 200 && response.data) {
        setUsers(response.data);
      }
    } catch (error) {
      console.log('加载用户列表失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({ username: '', realName: '', password: '', isAdmin: 0, status: 1 });
    setModalVisible(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      realName: user.realName,
      password: '',
      isAdmin: user.isAdmin || 0,
      status: user.status || 1,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.username || !formData.realName) {
      Alert.alert('提示', '请填写用户名和真实姓名');
      return;
    }

    if (!editingUser && !formData.password) {
      Alert.alert('提示', '新增用户请设置密码');
      return;
    }

    setLoading(true);
    try {
      let response: ApiResponse;
      
      if (editingUser) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        response = await userApi.update(editingUser.id!, updateData);
      } else {
        response = await userApi.create(formData);
      }
      
      if (response.code === 200) {
        Alert.alert('成功', editingUser ? '用户已更新' : '用户已创建');
        await loadUsers();
        setModalVisible(false);
      } else {
        Alert.alert('错误', response.message || '操作失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络连接失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user: User) => {
    Alert.alert(
      '确认删除',
      `确定要删除用户 ${user.realName} 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              const response: ApiResponse = await userApi.delete(user.id!);
              
              if (response.code === 200) {
                Alert.alert('成功', '用户已删除');
                await loadUsers();
              } else {
                Alert.alert('错误', response.message || '删除失败');
              }
            } catch (error) {
              Alert.alert('错误', '网络连接失败');
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  const getStatusLabel = (status: number) => status === 1 ? '正常' : '禁用';
  const getStatusColor = (status: number) => status === 1 ? '#16a34a' : '#dc2626';
  const getAdminLabel = (isAdmin: number) => isAdmin === 1 ? '管理员' : '普通用户';

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>权限管理</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddUser}>
          <Text style={styles.addButtonText}>+ 添加用户</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.userList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {users.map(user => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.realName}</Text>
              <Text style={styles.userUsername}>@{user.username}</Text>
            </View>
            <View style={styles.userMeta}>
              <Text style={[styles.metaBadge, { backgroundColor: user.isAdmin === 1 ? '#fef3c7' : '#e5e7eb' }]}>
                <Text style={{ color: user.isAdmin === 1 ? '#f59e0b' : '#6b7280', fontSize: 12 }}>
                  {getAdminLabel(user.isAdmin)}
                </Text>
              </Text>
              <Text style={{ color: getStatusColor(user.status), fontSize: 12 }}>
                {getStatusLabel(user.status)}
              </Text>
            </View>
            <View style={styles.userActions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => handleEditUser(user)}>
                <Text style={styles.actionButtonText}>编辑</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButtonDelete} onPress={() => handleDelete(user)}>
                <Text style={styles.actionButtonText}>删除</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingUser ? '编辑用户' : '添加用户'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>用户名</Text>
              <TextInput
                style={styles.input}
                placeholder="请输入用户名"
                value={formData.username}
                onChangeText={text => setFormData({ ...formData, username: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>真实姓名</Text>
              <TextInput
                style={styles.input}
                placeholder="请输入真实姓名"
                value={formData.realName}
                onChangeText={text => setFormData({ ...formData, realName: text })}
              />
            </View>

            {!editingUser && (
              <View style={styles.formGroup}>
                <Text style={styles.label}>密码</Text>
                <TextInput
                  style={styles.input}
                  placeholder="请输入密码"
                  secureTextEntry
                  value={formData.password}
                  onChangeText={text => setFormData({ ...formData, password: text })}
                />
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.label}>角色</Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[styles.typeButton, formData.isAdmin === 0 && styles.typeButtonSelected]}
                  onPress={() => setFormData({ ...formData, isAdmin: 0 })}
                >
                  <Text style={[styles.typeText, formData.isAdmin === 0 && styles.typeTextSelected]}>普通用户</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, formData.isAdmin === 1 && styles.typeButtonSelected]}
                  onPress={() => setFormData({ ...formData, isAdmin: 1 })}
                >
                  <Text style={[styles.typeText, formData.isAdmin === 1 && styles.typeTextSelected]}>管理员</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.saveButtonText}>{editingUser ? '保存修改' : '创建用户'}</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  userList: {
    padding: 16,
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userInfo: {
    marginBottom: 8,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  userUsername: {
    fontSize: 12,
    color: '#6b7280',
  },
  userMeta: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  metaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  userActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonDelete: {
    flex: 1,
    height: 40,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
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
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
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