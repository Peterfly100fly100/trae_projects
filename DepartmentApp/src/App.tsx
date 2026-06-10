import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, SafeAreaProvider } from 'react-native';
import { LoginScreen } from './components/LoginScreen';
import { OvertimeCalendar } from './components/OvertimeCalendar';
import { TripCalendar } from './components/TripCalendar';
import { SituationScreen } from './components/SituationScreen';
import { AdminScreen } from './components/AdminScreen';
import { User } from './types';

const Tab = createBottomTabNavigator();

const TabNavigator: React.FC<{ user: User }> = ({ user }) => {
  const isAdmin = user?.isAdmin === 1;

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: { fontSize: 12 },
        tabBarStyle: { height: 60, paddingBottom: 8 },
      }}
    >
      <Tab.Screen
        name="加班管理"
        component={OvertimeCalendar}
        initialParams={{ userId: user?.id || 1 }}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>📅</Text>
          ),
        }}
      />
      <Tab.Screen
        name="出差管理"
        component={TripCalendar}
        initialParams={{ userId: user?.id || 1 }}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>✈️</Text>
          ),
        }}
      />
      <Tab.Screen
        name="态势显示"
        component={SituationScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24 }}>📊</Text>
          ),
        }}
      />
      {isAdmin && (
        <Tab.Screen
          name="权限管理"
          component={AdminScreen}
          options={{
            tabBarIcon: ({ color }) => (
              <Text style={{ fontSize: 24 }}>🔧</Text>
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {user ? (
          <TabNavigator user={user} />
        ) : (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;