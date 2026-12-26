import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { TouchableOpacity, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

import { HomeScreen } from '../screens/HomeScreen';
import { ChatbotScreen } from '../screens/ChatbotScreen';
import { MeusCurriculosScreen } from '../screens/MeusCurriculosScreen';
import { CareerAnalysisScreen } from '../screens/CareerAnalysisScreen';
import { CurriculumAnalysisScreen } from '../screens/CurriculumAnalysisScreen';
import { InterviewPrepScreen } from '../screens/InterviewPrepScreen';
import { InterviewResultScreen } from '../screens/InterviewResultScreen';
import { JobSearchScreen } from '../screens/JobSearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { AIConfigScreen } from '../screens/AIConfigScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const CustomDrawerContent = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erro no logout:', error);
    }
  };

  const menuItems = [
    { name: 'Início', screen: 'Home', icon: '🏠' },
    { name: 'Dashboard', screen: 'Dashboard', icon: '📊' },
    { name: 'Criar Currículo', screen: 'ChatbotScreen', icon: '📝' },
    { name: 'Meus Currículos', screen: 'MeusCurriculosScreen', icon: '📄' },
    { name: 'Análise de Carreira', screen: 'CareerAnalysisScreen', icon: '📈' },
    { name: 'Análise de Currículo', screen: 'CurriculumAnalysisScreen', icon: '📋' },
    { name: 'Preparar Entrevista', screen: 'InterviewPrepScreen', icon: '🎯' },
    { name: 'Buscar Vagas', screen: 'JobSearchScreen', icon: '🔍' },
    { name: 'Config. IA', screen: 'AIConfigScreen', icon: '🤖' },
    { name: 'Configurações', screen: 'SettingsScreen', icon: '⚙️' },
    { name: 'Sobre', screen: 'AboutScreen', icon: 'ℹ️' },
  ];

  return (
    <View style={styles.drawerContainer}>
      <View style={styles.drawerHeader}>
        <Text style={styles.userName}>{user?.nome || 'Usuário'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>
      </View>
      <View style={styles.menuContainer}>
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={styles.menuItem}
            onPress={() => {
              try {
                navigation.navigate(item.screen);
              } catch (error) {
                console.error('Erro na navegação:', error);
              }
            }}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.drawerFooter}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const MainStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="ChatbotScreen" component={ChatbotScreen} />
      <Stack.Screen name="MeusCurriculosScreen" component={MeusCurriculosScreen} />
      <Stack.Screen name="CareerAnalysisScreen" component={CareerAnalysisScreen} />
      <Stack.Screen name="CurriculumAnalysisScreen" component={CurriculumAnalysisScreen} />
      <Stack.Screen name="InterviewPrepScreen" component={InterviewPrepScreen} />
      <Stack.Screen name="InterviewResultScreen" component={InterviewResultScreen} />
      <Stack.Screen name="JobSearchScreen" component={JobSearchScreen} />
      <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
      <Stack.Screen name="AIConfigScreen" component={AIConfigScreen} />
      <Stack.Screen name="AboutScreen" component={AboutScreen} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
    </Stack.Navigator>
  );
};

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: '#FFFFFF',
          width: 280,
        },
        swipeEnabled: true,
        swipeEdgeWidth: 50,
      }}
    >
      <Drawer.Screen name="MainStack" component={MainStackNavigator} />
    </Drawer.Navigator>
  );
};

const AuthStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={DrawerNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthStackNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  drawerHeader: {
    backgroundColor: '#2E7D32',
    padding: 20,
    paddingTop: 50,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 30,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
    padding: 20,
  },
  logoutButton: {
    backgroundColor: '#F44336',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#2E7D32',
  },
});