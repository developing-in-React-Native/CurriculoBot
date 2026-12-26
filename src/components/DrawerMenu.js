import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert
} from 'react-native';
import { Colors } from '../constants';
import { useAuth } from '../contexts/AuthContext';

export const DrawerMenu = ({ navigation, closeDrawer }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      title: 'Dashboard',
      icon: '📊',
      onPress: () => {
        navigation.navigate('Dashboard');
        closeDrawer();
      }
    },
    {
      title: 'Meus Currículos',
      icon: '📄',
      onPress: () => {
        navigation.navigate('MeusCurriculos');
        closeDrawer();
      }
    },
    {
      title: 'Novo Currículo',
      icon: '➕',
      onPress: () => {
        navigation.navigate('Chatbot');
        closeDrawer();
      }
    },
    {
      title: 'Preparar Entrevista',
      icon: '🎯',
      onPress: () => {
        navigation.navigate('InterviewPrep');
        closeDrawer();
      }
    },
    {
      title: 'Buscar Vagas',
      icon: '🔍',
      onPress: () => {
        navigation.navigate('JobSearch');
        closeDrawer();
      }
    },
    {
      title: 'Configurações',
      icon: '⚙️',
      onPress: () => {
        navigation.navigate('Settings');
        closeDrawer();
      }
    },
    {
      title: 'Sobre o App',
      icon: 'ℹ️',
      onPress: () => {
        navigation.navigate('About');
        closeDrawer();
      }
    }
  ];

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive', 
          onPress: () => {
            logout();
            closeDrawer();
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.nome?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.nome || 'Usuário'}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    backgroundColor: Colors.primary,
    padding: 20,
    paddingTop: 50,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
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
    borderBottomColor: Colors.lightGray,
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 25,
  },
  menuText: {
    fontSize: 16,
    color: Colors.dark,
    fontWeight: '500',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    padding: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 25,
  },
  logoutText: {
    fontSize: 16,
    color: Colors.danger,
    fontWeight: '500',
  },
});