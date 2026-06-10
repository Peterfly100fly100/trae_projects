import { useState } from 'react';

interface User {
  id: number;
  username: string;
  realName: string;
  isAdmin: number;
}

interface SituationData {
  onDutyCount: number;
  tripCount: number;
  overtimeCount: number;
  overtimeTotalHours: number;
  todayTripCount: number;
  userStatusList: Array<{
    userId: number;
    realName: string;
    status: string;
    overtimeHours?: number;
    tripLeader?: string;
    tripDestination?: string;
  }>;
}

interface OvertimeRecord {
  id: number;
  userId: number;
  username: string;
  date: string;
  hours: number;
  reason: string;
  createdAt: string;
}

interface TripRecord {
    id: number;
    userId: number;
    username: string;
    realName: string;
    destination: string;
    startDate: string;
    taskLeader: string;
    reason: string;
    status: string;
}

type PageType = 'situation' | 'overtime' | 'trip' | 'users';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageType>('situation');
  
  const [situationData, setSituationData] = useState<SituationData | null>(null);
  const [overtimeList, setOvertimeList] = useState<OvertimeRecord[]>([]);
  const [tripList, setTripList] = useState<TripRecord[]>([]);
  const [userList, setUserList] = useState<User[]>([]);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (data.code === 200 && data.data) {
        localStorage.setItem('token', data.data.token);
        setUser(data.data.user);
        setIsLoggedIn(true);
        loadAllData();
      } else {
        setError(data.message || '登录失败');
      }
    } catch (e) {
      setError('网络连接失败');
    } finally {
      setLoading(false);
    }
  };

  const loadAllData = async () => {
    await loadSituation();
    await loadOvertime();
    await loadTrips();
    await loadUsers();
  };

  const loadSituation = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch('/api/situation/today', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.code === 200) {
        setSituationData(data.data);
      }
    } catch (e) {
      console.error('加载态势失败', e);
    }
  };

  const loadOvertime = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;
    try {
      const url = user.isAdmin === 1 ? '/api/overtime/all' : `/api/overtime/user/${user.id}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.code === 200) {
        let records = data.data;
        
        records = records.map((record: any) => ({
          ...record,
          reason: (record.remark || record.reason || '').toString().trim() || '无',
          username: record.username || record.realName || 
                    (record.userId === user.id ? (user.realName || user.username || '未知用户') : '未知用户')
        }));
        
        setOvertimeList(records);
      }
    } catch (e) {
      console.error('加载加班记录失败', e);
    }
  };

  const loadTrips = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;
    try {
      const url = user.isAdmin === 1 ? '/api/trip/all' : `/api/trip/user/${user.id}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.code === 200) {
        let records = data.data.map((record: any) => ({
          ...record,
          username: record.username || record.realName || '未知用户',
          realName: record.realName || record.username || '未知用户'
        }));
        
        setTripList(records);
      }
    } catch (e) {
      console.error('加载出差记录失败', e);
    }
  };

  const loadUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user?.isAdmin) return;
    try {
      const response = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.code === 200) {
        setUserList(data.data);
      }
    } catch (e) {
      console.error('加载用户列表失败', e);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUser(null);
    setCurrentPage('situation');
  };

  const [showAddOvertime, setShowAddOvertime] = useState(false);
  const [newOvertime, setNewOvertime] = useState({ date: '', hours: '', reason: '' });
  const [editingOvertime, setEditingOvertime] = useState<OvertimeRecord | null>(null);

  const addOvertime = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;
    try {
      const response = await fetch('/api/overtime', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: editingOvertime ? editingOvertime.userId : user.id,
          date: newOvertime.date,
          hours: parseInt(newOvertime.hours),
          remark: newOvertime.reason
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        setShowAddOvertime(false);
        setNewOvertime({ date: '', hours: '', reason: '' });
        setEditingOvertime(null);
        await loadOvertime();
        await loadSituation();
      } else {
        setError(data.message || (editingOvertime ? '修改失败' : '添加失败'));
      }
    } catch (e) {
      console.error(editingOvertime ? '修改加班失败' : '添加加班失败', e);
    }
  };

  const editOvertime = (record: OvertimeRecord) => {
    setEditingOvertime(record);
    setNewOvertime({
      date: record.date,
      hours: record.hours?.toString() || '',
      reason: record.reason || ''
    });
    setShowAddOvertime(true);
  };

  const deleteOvertime = async (record: OvertimeRecord) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await fetch(`/api/overtime/user/${record.userId}/date/${record.date}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      await loadOvertime();
      await loadSituation();
    } catch (e) {
      console.error('删除加班失败', e);
    }
  };

  const [showAddTrip, setShowAddTrip] = useState(false);
  const [newTrip, setNewTrip] = useState({ destination: '', startDate: '', taskLeader: '', reason: '' });
  const [editingTrip, setEditingTrip] = useState<TripRecord | null>(null);

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', realName: '', isAdmin: 0 });
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [showBatchAdd, setShowBatchAdd] = useState(false);
  const [batchNames, setBatchNames] = useState('');

  const addTrip = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;
    try {
      const response = await fetch('/api/trip', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: editingTrip ? editingTrip.userId : user.id,
          startDate: newTrip.startDate,
          destination: newTrip.destination,
          taskLeader: newTrip.taskLeader,
          reason: newTrip.reason,
          status: editingTrip ? editingTrip.status : 'in_progress'
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        setShowAddTrip(false);
        setNewTrip({ destination: '', startDate: '', taskLeader: '', reason: '' });
        setEditingTrip(null);
        await loadTrips();
        await loadSituation();
      } else {
        setError(data.message || '申请失败');
      }
    } catch (e) {
      console.error('申请出差失败', e);
    }
  };

  const editTrip = (record: TripRecord) => {
    setEditingTrip(record);
    setNewTrip({
      destination: record.destination,
      startDate: record.startDate,
      taskLeader: record.taskLeader,
      reason: record.reason
    });
    setShowAddTrip(true);
  };

  const deleteTrip = async (record: TripRecord) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await fetch(`/api/trip/delete/${record.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      await loadTrips();
      await loadSituation();
    } catch (e) {
      console.error('删除出差失败', e);
    }
  };

  const returnTrip = async (record: TripRecord) => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;
    try {
      const response = await fetch('/api/trip', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: record.userId,
          startDate: record.startDate,
          destination: record.destination,
          taskLeader: record.taskLeader,
          reason: record.reason,
          status: 'completed'
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        await loadTrips();
        await loadSituation();
      }
    } catch (e) {
      console.error('出差返回失败', e);
    }
  };

  const addUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: newUser.username,
          password: newUser.password,
          realName: newUser.realName,
          isAdmin: newUser.isAdmin
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        setShowAddUser(false);
        setNewUser({ username: '', password: '', realName: '', isAdmin: 0 });
        setEditingUser(null);
        await loadUsers();
      } else {
        setError(data.message || '添加用户失败');
      }
    } catch (e) {
      console.error('添加用户失败', e);
    }
  };

  const editUser = (userItem: User) => {
    setEditingUser(userItem);
    setNewUser({
      username: userItem.username,
      password: '',
      realName: userItem.realName,
      isAdmin: userItem.isAdmin
    });
    setShowAddUser(true);
  };

  const updateUser = async () => {
    const token = localStorage.getItem('token');
    if (!token || !editingUser) return;
    try {
      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: newUser.username,
          realName: newUser.realName,
          isAdmin: newUser.isAdmin,
          password: newUser.password || undefined
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        setShowAddUser(false);
        setNewUser({ username: '', password: '', realName: '', isAdmin: 0 });
        setEditingUser(null);
        await loadUsers();
      } else {
        setError(data.message || '更新用户失败');
      }
    } catch (e) {
      console.error('更新用户失败', e);
    }
  };

  const deleteUser = async (userItem: User) => {
    if (!confirm(`确定要删除用户 ${userItem.realName} 吗？`)) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await fetch(`/api/admin/users/${userItem.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });
      await loadUsers();
    } catch (e) {
      console.error('删除用户失败', e);
    }
  };

  const resetPassword = async (userItem: User) => {
    if (!confirm(`确定要将用户 ${userItem.realName} 的密码重置为 111111 吗？`)) return;
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/users/${userItem.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: userItem.username,
          realName: userItem.realName,
          isAdmin: userItem.isAdmin,
          password: '111111'
        }),
      });
      const data = await response.json();
      if (data.code === 200) {
        alert(`用户 ${userItem.realName} 的密码已重置为 111111`);
      } else {
        alert(data.message || '重置密码失败');
      }
    } catch (e) {
      console.error('重置密码失败', e);
      alert('重置密码失败');
    }
  };

  const batchAddUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    const names = batchNames.split('\n')
      .map(name => name.trim())
      .filter(name => name.length > 0);
    
    if (names.length === 0) {
      alert('请输入至少一个姓名');
      return;
    }
    
    let successCount = 0;
    let failCount = 0;
    
    for (const name of names) {
      try {
        const response = await fetch('/api/admin/users', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: name,
            password: '111111',
            realName: name,
            isAdmin: 0
          }),
        });
        
        const data = await response.json();
        if (data.code === 200) {
          successCount++;
        } else {
          failCount++;
          console.error(`添加用户 ${name} 失败:`, data.message);
        }
      } catch (e) {
        failCount++;
        console.error(`添加用户 ${name} 失败:`, e);
      }
    }
    
    setShowBatchAdd(false);
    setBatchNames('');
    await loadUsers();
    
    let message = `批量添加完成！`;
    if (successCount > 0) {
      message += ` 成功 ${successCount} 人`;
    }
    if (failCount > 0) {
      message += ` 失败 ${failCount} 人`;
    }
    alert(message);
  };

  if (!isLoggedIn) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '16px',
          width: '90%',
          maxWidth: '400px'
        }}>
          <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>🏥 科室管理系统</h1>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '2px solid #ddd', 
                borderRadius: '8px' 
              }}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '2px solid #ddd', 
                borderRadius: '8px' 
              }}
            />
          </div>
          {error && <p style={{ color: 'red', marginBottom: '16px' }}>{error}</p>}
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '登录中...' : '登录'}
          </button>
          <div style={{ marginTop: '20px', padding: '16px', background: '#f5f5f5', borderRadius: '8px' }}>
            <p style={{ marginBottom: '8px' }}><strong>测试账户：</strong></p>
            <p>👑 admin / admin (管理员)</p>
            <p>👤 zhangsan / 123456</p>
            <p>👤 wangwu / 123456 (出差中)</p>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { key: 'situation' as PageType, label: '📊 态势显示' },
    { key: 'overtime' as PageType, label: '⏰ 加班管理' },
    { key: 'trip' as PageType, label: '✈️ 出差管理' },
  ];

  if (user?.isAdmin === 1) {
    navItems.push({ key: 'users' as PageType, label: '👥 用户管理' });
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <header style={{
        background: '#2563eb',
        color: 'white',
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1>🏥 科室管理系统</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span>欢迎, {user?.realName}</span>
          {user?.isAdmin === 1 && <span style={{ background: '#fbbf24', color: '#92400e', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>管理员</span>}
          <button onClick={handleLogout} style={{
            background: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}>退出</button>
        </div>
      </header>

      <nav style={{ background: 'white', padding: '16px', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setCurrentPage(item.key);
                if (item.key === 'situation') {
                  loadSituation();
                } else if (item.key === 'overtime') {
                  loadOvertime();
                } else if (item.key === 'trip') {
                  loadTrips();
                } else if (item.key === 'users') {
                  loadUsers();
                }
              }}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                background: currentPage === item.key ? '#2563eb' : '#f3f4f6',
                color: currentPage === item.key ? 'white' : '#374151',
                fontWeight: currentPage === item.key ? 'bold' : 'normal'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main style={{ padding: '30px' }}>
        {currentPage === 'situation' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
            <h2>📊 今日态势</h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
              gap: '16px', 
              margin: '20px 0' 
            }}>
              <div style={{ background: '#f3f4f6', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{situationData?.userStatusList?.length || 0}</div>
                <div style={{ color: '#666' }}>总人数</div>
              </div>
              <div style={{ background: '#dcfce7', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{situationData?.onDutyCount || 0}</div>
                <div style={{ color: '#666' }}>在岗</div>
              </div>
              <div style={{ background: '#fef3c7', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{situationData?.tripCount || 0}</div>
                <div style={{ color: '#666' }}>出差中</div>
              </div>
              <div style={{ background: '#bfdbfe', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{situationData?.todayTripCount || 0}</div>
                <div style={{ color: '#666' }}>今日出差</div>
              </div>
              <div style={{ background: '#fce7f3', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{situationData?.overtimeCount || 0}</div>
                <div style={{ color: '#666' }}>今日加班 ({situationData?.overtimeTotalHours || 0}小时)</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '16px' }}>人员状态列表</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>姓名</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>状态</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>详情</th>
                </tr>
              </thead>
              <tbody>
                {situationData?.userStatusList?.map((u) => (
                  <tr key={u.userId}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{u.realName}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      <span style={{ fontWeight: 'bold', color: 
                        u.status === 'on_duty' ? '#16a34a' : 
                        u.status === 'business_trip' ? '#f59e0b' : '#3b82f6'
                      }}>
                        {u.status === 'on_duty' ? '在岗' : u.status === 'business_trip' ? '出差中' : '今日返回'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      {u.overtimeHours && <span>加班 {u.overtimeHours}小时</span>}
                      {u.tripDestination && <span>前往 {u.tripDestination}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {currentPage === 'overtime' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>⏰ 加班管理</h2>
              <button onClick={() => setShowAddOvertime(true)} style={{
                padding: '10px 20px',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                + 添加加班记录
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>姓名</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>日期</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>时长(小时)</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>原因</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {overtimeList.map((record) => (
                  <tr key={record.id}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.username}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.date}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.hours}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.reason}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      <button onClick={() => editOvertime(record)} style={{
                        padding: '6px 12px',
                        background: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        marginRight: '8px'
                      }}>
                        修改
                      </button>
                      <button onClick={() => deleteOvertime(record)} style={{
                        padding: '6px 12px',
                        background: '#dc2626',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}>
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {showAddOvertime && (
              <div style={{ marginTop: '20px', padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
                <h3>{editingOvertime ? '修改加班记录' : '添加加班记录'}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', margin: '16px 0' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>日期</label>
                    <input
                      type="date"
                      value={newOvertime.date}
                      onChange={(e) => setNewOvertime({...newOvertime, date: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>时长(小时)</label>
                    <input
                      type="number"
                      value={newOvertime.hours}
                      onChange={(e) => setNewOvertime({...newOvertime, hours: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>原因</label>
                    <input
                      type="text"
                      value={newOvertime.reason}
                      onChange={(e) => setNewOvertime({...newOvertime, reason: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={addOvertime} style={{
                    padding: '10px 24px',
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>{editingOvertime ? '确认修改' : '确认添加'}</button>
                  <button onClick={() => setShowAddOvertime(false)} style={{
                    padding: '10px 24px',
                    background: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>取消</button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentPage === 'trip' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>✈️ 出差管理</h2>
              <button onClick={() => setShowAddTrip(true)} style={{
                padding: '10px 20px',
                background: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                + 申请出差
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>姓名</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>目的地</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>开始日期</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>布置任务领导</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>状态</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>原因</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {tripList.map((record) => (
                  <tr key={record.id}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.realName}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.destination}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.startDate}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.taskLeader}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      <span style={{ fontWeight: 'bold', color: record.status === 'in_progress' ? '#f59e0b' : '#16a34a' }}>
                        {record.status === 'in_progress' ? '出差中' : '已返回'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{record.reason}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                      {record.status === 'in_progress' ? (
                        <>
                          <button onClick={() => editTrip(record)} style={{
                            padding: '6px 12px',
                            background: '#f59e0b',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            marginRight: '8px'
                          }}>
                            修改
                          </button>
                          <button onClick={() => returnTrip(record)} style={{
                            padding: '6px 12px',
                            background: '#16a34a',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            marginRight: '8px'
                          }}>
                            返回
                          </button>
                          <button onClick={() => deleteTrip(record)} style={{
                            padding: '6px 12px',
                            background: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px'
                          }}>
                            删除
                          </button>
                        </>
                      ) : (
                        <span style={{ color: '#6b7280', fontSize: '14px' }}>已完成</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {showAddTrip && (
              <div style={{ marginTop: '20px', padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
                <h3>{editingTrip ? '修改出差记录' : '申请出差'}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', margin: '16px 0' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>目的地</label>
                    <input
                      type="text"
                      value={newTrip.destination}
                      onChange={(e) => setNewTrip({...newTrip, destination: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>开始日期</label>
                    <input
                      type="date"
                      value={newTrip.startDate}
                      onChange={(e) => setNewTrip({...newTrip, startDate: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>布置任务领导</label>
                    <input
                      type="text"
                      value={newTrip.taskLeader}
                      onChange={(e) => setNewTrip({...newTrip, taskLeader: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>出差原因</label>
                    <input
                      type="text"
                      value={newTrip.reason}
                      onChange={(e) => setNewTrip({...newTrip, reason: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={addTrip} style={{
                    padding: '10px 24px',
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>确认</button>
                  <button onClick={() => setShowAddTrip(false)} style={{
                    padding: '10px 24px',
                    background: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>取消</button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentPage === 'users' && (
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>👥 用户管理</h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => {
                  setShowBatchAdd(true);
                  setBatchNames('');
                }} style={{
                  padding: '10px 20px',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}>
                  批量新增
                </button>
                <button onClick={() => {
                  setEditingUser(null);
                  setNewUser({ username: '', password: '', realName: '', isAdmin: 0 });
                  setShowAddUser(true);
                }} style={{
                  padding: '10px 20px',
                  background: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}>
                  + 新增用户
                </button>
              </div>
            </div>

            {/* 用户列表 - 带滚动条 */}
            <div style={{ 
              maxHeight: '400px', 
              overflowY: 'auto', 
              border: '1px solid #e5e7eb', 
              borderRadius: '8px' 
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: '#f9fafb', zIndex: 10 }}>
                  <tr>
                    <th style={{ padding: '12px', textAlign: 'left', minWidth: '60px' }}>序号</th>
                    <th style={{ padding: '12px', textAlign: 'left', minWidth: '120px' }}>用户名</th>
                    <th style={{ padding: '12px', textAlign: 'left', minWidth: '120px' }}>姓名</th>
                    <th style={{ padding: '12px', textAlign: 'left', minWidth: '100px' }}>角色</th>
                    <th style={{ padding: '12px', textAlign: 'left', minWidth: '160px' }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {userList.map((u, index) => (
                    <tr key={u.id}>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{index + 1}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{u.username}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{u.realName}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                        {u.isAdmin === 1 ? (
                          <span style={{ background: '#fbbf24', color: '#92400e', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>管理员</span>
                        ) : (
                          <span style={{ background: '#e5e7eb', color: '#374151', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>普通用户</span>
                        )}
                      </td>
                      <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                        <button onClick={() => editUser(u)} style={{
                          padding: '6px 12px',
                          background: '#f59e0b',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          marginRight: '4px'
                        }}>
                          编辑
                        </button>
                        <button onClick={() => resetPassword(u)} style={{
                          padding: '6px 12px',
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px',
                          marginRight: '4px'
                        }}>
                          重置密码
                        </button>
                        <button onClick={() => deleteUser(u)} style={{
                          padding: '6px 12px',
                          background: '#dc2626',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 单用户新增/编辑表单 */}
            {showAddUser && (
              <div style={{ marginTop: '20px', padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
                <h3>{editingUser ? '编辑用户' : '新增用户'}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', margin: '16px 0' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>用户名</label>
                    <input
                      type="text"
                      value={newUser.username}
                      onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>
                      密码 {editingUser && <span style={{ color: '#666', fontSize: '12px' }}>（留空表示不修改）</span>}
                    </label>
                    {editingUser && (
                      <div style={{ 
                        background: '#fffbeb', 
                        padding: '10px 12px', 
                        borderRadius: '6px', 
                        marginBottom: '10px',
                        fontSize: '13px',
                        color: '#92400e',
                        border: '1px solid #fcd34d'
                      }}>
                        ⚠️ 密码已加密存储，不可查看。如需修改请输入新密码，或在列表中点击"重置密码"按钮一键重置为 111111
                      </div>
                    )}
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                      placeholder={editingUser ? '留空不修改，输入新密码则更新' : '请输入密码'}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>姓名</label>
                    <input
                      type="text"
                      value={newUser.realName}
                      onChange={(e) => setNewUser({...newUser, realName: e.target.value})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px' }}>角色</label>
                    <select
                      value={newUser.isAdmin}
                      onChange={(e) => setNewUser({...newUser, isAdmin: parseInt(e.target.value)})}
                      style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
                    >
                      <option value={0}>普通用户</option>
                      <option value={1}>管理员</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={editingUser ? updateUser : addUser} style={{
                    padding: '10px 24px',
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>
                    {editingUser ? '确认修改' : '确认新增'}
                  </button>
                  <button onClick={() => {
                    setShowAddUser(false);
                    setEditingUser(null);
                    setNewUser({ username: '', password: '', realName: '', isAdmin: 0 });
                  }} style={{
                    padding: '10px 24px',
                    background: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>
                    取消
                  </button>
                </div>
              </div>
            )}

            {/* 批量新增用户表单 */}
            {showBatchAdd && (
              <div style={{ marginTop: '20px', padding: '24px', background: '#f9fafb', borderRadius: '12px' }}>
                <h3>批量新增用户</h3>
                <div style={{ margin: '16px 0' }}>
                  <label style={{ display: 'block', marginBottom: '8px' }}>
                    请输入姓名（每行一个姓名，用户名默认与姓名相同，密码默认111111）
                  </label>
                  <textarea
                    value={batchNames}
                    onChange={(e) => setBatchNames(e.target.value)}
                    placeholder="张三&#10;李四&#10;王五"
                    rows={6}
                    style={{ 
                      width: '100%', 
                      padding: '10px', 
                      border: '1px solid #ddd', 
                      borderRadius: '6px',
                      resize: 'vertical'
                    }}
                  />
                </div>
                <div style={{ 
                  background: '#fffbeb', 
                  padding: '12px', 
                  borderRadius: '6px', 
                  marginBottom: '16px',
                  fontSize: '14px',
                  color: '#92400e'
                }}>
                  <strong>说明：</strong>输入的姓名将自动作为用户名，密码统一为 111111，角色默认为普通用户
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={batchAddUsers} style={{
                    padding: '10px 24px',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>
                    确认批量新增
                  </button>
                  <button onClick={() => setShowBatchAdd(false)} style={{
                    padding: '10px 24px',
                    background: '#e5e7eb',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}>
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
