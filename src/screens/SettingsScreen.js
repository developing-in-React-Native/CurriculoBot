import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  ActivityIndicator
} from 'react-native';
import { DatabaseService } from '../utils/database';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Colors } from '../constants';

export const SettingsScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    tema: 'light',
    notificacoes: true,
    idioma: 'pt-BR'
  });
  const [loading, setLoading] = useState(true);
  const [clearingData, setClearingData] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const userSettings = await DatabaseService.getUserSettings(user.id);
      if (userSettings) {
        setSettings({
          tema: isDarkMode ? 'dark' : 'light',
          notificacoes: userSettings.notificacoes ?? true,
          idioma: userSettings.idioma || 'pt-BR'
        });
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      const newSettings = { ...settings, [key]: value };
      setSettings(newSettings);
      await DatabaseService.updateUserSettings(user.id, newSettings);
    } catch (error) {
      console.error('Erro ao atualizar configuração:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a configuração');
    }
  };

  const handleThemeToggle = async () => {
    await toggleTheme();
    const newTheme = !isDarkMode ? 'dark' : 'light';
    await updateSetting('tema', newTheme);
  };

  const handleLanguageChange = () => {
    Alert.alert(
      'Idioma',
      'Escolha o idioma do aplicativo',
      [
        { 
          text: 'Português (BR)', 
          onPress: () => updateSetting('idioma', 'pt-BR'),
          style: settings.idioma === 'pt-BR' ? 'default' : 'cancel'
        },
        { 
          text: 'English (US)', 
          onPress: () => updateSetting('idioma', 'en-US'),
          style: settings.idioma === 'en-US' ? 'default' : 'cancel'
        },
        { 
          text: 'Español', 
          onPress: () => updateSetting('idioma', 'es-ES'),
          style: settings.idioma === 'es-ES' ? 'default' : 'cancel'
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Limpar Todos os Dados',
      'Esta ação irá remover permanentemente:\n\n• Todos os seus currículos\n• Histórico de análises\n• Resultados de entrevistas\n• Logs de atividades\n\nEsta ação não pode ser desfeita. Tem certeza?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, limpar tudo',
          style: 'destructive',
          onPress: confirmClearData
        }
      ]
    );
  };

  const confirmClearData = () => {
    Alert.alert(
      'Confirmação Final',
      'Tem ABSOLUTA certeza? Todos os seus dados serão perdidos permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sim, confirmo',
          style: 'destructive',
          onPress: clearAllUserData
        }
      ]
    );
  };

  const clearAllUserData = async () => {
    setClearingData(true);
    try {
      const curriculos = await DatabaseService.getUserCurriculums(user.id);
      
      for (const curriculum of curriculos) {
        await DatabaseService.deleteCurriculum(curriculum.id);
      }

      await DatabaseService.clearChatbotState(user.id);

      await DatabaseService.logActivity(user.id, 'data_cleared', {
        timestamp: new Date().toISOString(),
        curriculos_removed: curriculos.length
      });

      Alert.alert(
        'Dados Limpos',
        `Todos os seus dados foram removidos com sucesso.\n\n• ${curriculos.length} currículos removidos\n• Histórico de análises limpo\n• Estados salvos removidos`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home')
          }
        ]
      );
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      Alert.alert('Erro', 'Não foi possível limpar todos os dados. Tente novamente.');
    } finally {
      setClearingData(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair da Conta',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => logout()
        }
      ]
    );
  };

  const getLanguageLabel = (lang) => {
    switch (lang) {
      case 'pt-BR': return 'Português (BR)';
      case 'en-US': return 'English (US)';
      case 'es-ES': return 'Español';
      default: return 'Português (BR)';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Carregando configurações...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configurações</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Seção do Perfil */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Perfil</Text>
          
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.nome?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.nome || 'Usuário'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('ProfileScreen')}
            >
              <Text style={styles.editButtonText}>Editar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Seção de Aparência */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Aparência</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Tema Escuro</Text>
              <Text style={styles.settingDescription}>
                Alternar entre tema claro e escuro
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={handleThemeToggle}
              trackColor={{ false: Colors.mediumGray, true: Colors.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#F4F3F4'}
            />
          </View>
        </View>

        {/* Seção de Idioma */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌐 Idioma</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleLanguageChange}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Idioma do App</Text>
              <Text style={styles.settingDescription}>
                {getLanguageLabel(settings.idioma)}
              </Text>
            </View>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Seção de Notificações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notificações</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Notificações Push</Text>
              <Text style={styles.settingDescription}>
                Receber notificações sobre análises e vagas
              </Text>
            </View>
            <Switch
              value={settings.notificacoes}
              onValueChange={(value) => updateSetting('notificacoes', value)}
              trackColor={{ false: Colors.mediumGray, true: Colors.primary }}
              thumbColor={settings.notificacoes ? '#FFFFFF' : '#F4F3F4'}
            />
          </View>
        </View>

        {/* Seção de Dados */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Dados</Text>
          
          <TouchableOpacity
            style={[styles.settingItem, styles.dangerItem]}
            onPress={handleClearAllData}
            disabled={clearingData}
          >
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: Colors.danger }]}>
                {clearingData ? 'Limpando Dados...' : 'Limpar Todos os Dados'}
              </Text>
              <Text style={styles.settingDescription}>
                Remove currículos, análises e histórico
              </Text>
            </View>
            {clearingData ? (
              <ActivityIndicator size="small" color={Colors.danger} />
            ) : (
              <Text style={[styles.settingArrow, { color: Colors.danger }]}>⚠️</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Seção Sobre */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ Sobre</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => navigation.navigate('AboutScreen')}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Sobre o App</Text>
              <Text style={styles.settingDescription}>
                Versão, créditos e informações
              </Text>
            </View>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => navigation.navigate('AIConfigScreen')}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Configurações da IA</Text>
              <Text style={styles.settingDescription}>
                Ajustar parâmetros da inteligência artificial
              </Text>
            </View>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Botão de Logout */}
        <View style={styles.logoutContainer}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>🚪 Sair da Conta</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.lightText,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  profileCard: {
    backgroundColor: Colors.lightGray,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.lightText,
  },
  editButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: Colors.lightText,
    lineHeight: 18,
  },
  settingArrow: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.lightText,
  },
  dangerItem: {
    borderBottomColor: 'rgba(244, 67, 54, 0.1)',
  },
  logoutContainer: {
    paddingHorizontal: 5,
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: Colors.danger,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacing: {
    height: 30,
  },
});