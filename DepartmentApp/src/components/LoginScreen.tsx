import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { authApi, setToken, type ApiResponse, type LoginResponseData } from '../api/apiService';
import { User } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [realName, setRealName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('提示', '请填写用户名和密码');
      return;
    }

    setLoading(true);
    try {
      const response: ApiResponse<LoginResponseData> = await authApi.login(username, password);
      
      if (response.code === 200 && response.data) {
        setToken(response.data.token);
        onLoginSuccess(response.data.user);
      } else {
        Alert.alert('错误', response.message || '登录失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络连接失败，请检查后端服务是否启动');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !realName || !password) {
      Alert.alert('提示', '请填写完整信息');
      return;
    }

    setLoading(true);
    try {
      const response: ApiResponse = await authApi.register(username, realName, password);
      
      if (response.code === 200) {
        Alert.alert('成功', '注册成功，请登录');
        setIsRegister(false);
        setUsername('');
        setPassword('');
        setRealName('');
      } else {
        Alert.alert('错误', response.message || '注册失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络连接失败，请检查后端服务是否启动');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>科室管理系统</Text>
        <Text style={styles.subtitle}>{isRegister ? '创建账户' : '请登录'}</Text>
      </View>

      <View style={styles.form}>
        {isRegister && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>真实姓名</Text>
            <TextInput
              style={styles.input}
              placeholder="请输入真实姓名"
              value={realName}
              onChangeText={setRealName}
              placeholderTextColor="#9ca3af"
            />
          </View>
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>用户名</Text>
          <TextInput
            style={styles.input}
            placeholder="请输入用户名"
            value={username}
            onChangeText={setUsername}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>密码</Text>
          <TextInput
            style={styles.input}
            placeholder="请输入密码"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#9ca3af"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={isRegister ? handleRegister : handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>{isRegister ? '注册' : '登录'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
          <Text style={styles.link}>
            {isRegister ? '已有账户？立即登录' : '还没有账户？立即注册'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  form: {
    paddingHorizontal: 16,
  },
  inputContainer: {
    marginBottom: 20,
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
    backgroundColor: '#ffffff',
  },
  button: {
    height: 48,
    backgroundColor: '#2563eb',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
  },
  link: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    color: '#2563eb',
  },
});