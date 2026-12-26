import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Dimensions
} from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { DatabaseService } from '../utils/database';
import { JobService } from '../services/jobService';

const { height } = Dimensions.get('window');

export const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [curriculos, setCurriculos] = useState([]);
  const [vagas, setVagas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingVagas, setLoadingVagas] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);
  const [savedProgressInfo, setSavedProgressInfo] = useState(null);

  useEffect(() => {
    loadData();
    checkSavedProgress();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        loadCurriculums(),
        loadRecommendedJobs()
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkSavedProgress = async () => {
    try {
      const savedState = await DatabaseService.getChatbotState(user.id);
      if (savedState && savedState.dados_temporarios) {
        const data = savedState.dados_temporarios;
        const timeDiff = new Date() - new Date(data.timestamp);
        const hoursDiff = timeDiff / (1000 * 60 * 60);
        
        // Mostrar apenas se foi salvo nas últimas 24 horas
        if (hoursDiff < 24) {
          setHasSavedProgress(true);
          setSavedProgressInfo({
            step: savedState.step_atual,
            timestamp: data.timestamp,
            hasData: !!(data.cvData && data.cvData.informacoes_pessoais?.nome)
          });
        }
      }
    } catch (error) {
      console.error('Erro ao verificar progresso salvo:', error);
    }
  };

  const loadCurriculums = async () => {
    try {
      const userCurriculums = await DatabaseService.getUserCurriculums(user.id);
      setCurriculos(userCurriculums);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
    }
  };

  const loadRecommendedJobs = async () => {
    if (curriculos.length === 0) return;
    
    setLoadingVagas(true);
    try {
      const curriculumData = curriculos[0]?.data_curriculo;
      if (curriculumData) {
        const recommendedJobs = await JobService.getRecommendedJobs(curriculumData);
        setVagas(recommendedJobs);
      }
    } catch (error) {
      console.error('Erro ao carregar vagas:', error);
    } finally {
      setLoadingVagas(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await checkSavedProgress();
    setRefreshing(false);
  };

  const continueSavedProgress = () => {
    // Resetar parâmetros de navegação antes de navegar
    navigation.setParams({ continueFromSaved: false });
    navigation.navigate('ChatbotScreen', { 
      continueFromSaved: true,
      timestamp: Date.now() // Adicionar timestamp para forçar re-render
    });
  };

  const getProgressDescription = () => {
    if (!savedProgressInfo) return '';
    
    const timeAgo = new Date() - new Date(savedProgressInfo.timestamp);
    const hoursAgo = Math.floor(timeAgo / (1000 * 60 * 60));
    const minutesAgo = Math.floor((timeAgo % (1000 * 60 * 60)) / (1000 * 60));
    
    let timeText = '';
    if (hoursAgo > 0) {
      timeText = `há ${hoursAgo}h`;
    } else if (minutesAgo > 0) {
      timeText = `há ${minutesAgo}min`;
    } else {
      timeText = 'agora mesmo';
    }

    const stepDescriptions = {
      'boas_vindas': 'Iniciando conversa',
      'nome': 'Informando nome',
      'email': 'Adicionando email',
      'telefone': 'Adicionando telefone',
      'cidade': 'Informando cidade',
      'resumo': 'Escrevendo resumo profissional',
      'formacao': 'Adicionando formação',
      'mais_formacao': 'Verificando mais formações',
      'experiencia': 'Adicionando experiências',
      'mais_experiencia': 'Verificando mais experiências',
      'escolher_template': 'Escolhendo template',
      'revisar_dados_extraidos': 'Revisando dados extraídos'
    };

    const stepDescription = stepDescriptions[savedProgressInfo.step] || 'Em progresso';
    
    return `${stepDescription} • ${timeText}`;
  };

  const JobCard = ({ vaga }) => (
    <TouchableOpacity style={styles.jobCard}>
      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle}>{vaga.titulo}</Text>
        <Text style={styles.jobCompany}>{vaga.empresa}</Text>
      </View>
      <Text style={styles.jobLocation}>{vaga.localizacao}</Text>
      <Text style={styles.jobSalary}>{vaga.salario}</Text>
      <View style={styles.jobTags}>
        {vaga.tecnologias?.slice(0, 3).map((tech, index) => (
          <View key={index} style={styles.techTag}>
            <Text style={styles.techText}>{tech}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity style={styles.viewJobButton}>
        <Text style={styles.viewJobText}>Ver Vaga</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      
      {/* Header único com botão hambúrguer e título centralizado */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.hamburgerButton}
          onPress={() => navigation.openDrawer()}
        >
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>CurriculoBot</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <View style={styles.containerWithFixedNav}>
        <ScrollView 
          style={styles.scrollContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Card de Progresso Salvo */}
          {hasSavedProgress && (
            <View style={styles.savedProgressCard}>
              <View style={styles.savedProgressHeader}>
                <Text style={styles.savedProgressIcon}>⏸️</Text>
                <View style={styles.savedProgressInfo}>
                  <Text style={styles.savedProgressTitle}>Continuar Currículo</Text>
                  <Text style={styles.savedProgressDescription}>
                    {getProgressDescription()}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={continueSavedProgress}
              >
                <Text style={styles.continueButtonText}>▶️ Continuar</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Saudação */}
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeText}>
              Olá, {user?.nome || 'Usuário'}! 👋
            </Text>
            <Text style={styles.welcomeSubtext}>
              Pronto para impulsionar sua carreira hoje?
            </Text>
          </View>

          {/* Estatísticas rápidas */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{curriculos.length}</Text>
              <Text style={styles.statLabel}>Currículos</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{vagas.length}</Text>
              <Text style={styles.statLabel}>Vagas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Análises</Text>
            </View>
          </View>

          {/* Ações principais */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionCard, styles.primaryAction]}
              onPress={() => navigation.navigate('ChatbotScreen')}
            >
              <Text style={styles.actionIcon}>🤖</Text>
              <Text style={styles.actionTitle}>Criar Currículo</Text>
              <Text style={styles.actionSubtitle}>Assistente IA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('Dashboard')}
            >
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionTitle}>Dashboard</Text>
              <Text style={styles.actionSubtitle}>Visão geral</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('CareerAnalysisScreen')}
            >
              <Text style={styles.actionIcon}>📈</Text>
              <Text style={styles.actionTitle}>Análise de Carreira</Text>
              <Text style={styles.actionSubtitle}>IA avançada</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('InterviewPrepScreen')}
            >
              <Text style={styles.actionIcon}>🎯</Text>
              <Text style={styles.actionTitle}>Preparar Entrevista</Text>
              <Text style={styles.actionSubtitle}>Simulação</Text>
            </TouchableOpacity>
          </View>

          {/* Vagas recomendadas */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔍 Vagas Recomendadas</Text>
            {loadingVagas && <ActivityIndicator size="small" color={Colors.primary} />}
          </View>

          {vagas.length > 0 ? (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.jobsContainer}
            >
              {vagas.map((vaga, index) => (
                <JobCard key={index} vaga={vaga} />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.noJobsContainer}>
              <Text style={styles.noJobsIcon}>💼</Text>
              <Text style={styles.noJobsText}>
                {curriculos.length === 0 
                  ? 'Crie seu primeiro currículo para ver vagas personalizadas!'
                  : 'Carregando vagas recomendadas...'
                }
              </Text>
            </View>
          )}

          {/* Espaço para navegação fixa - AUMENTADO */}
          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Navegação inferior fixa - POSIÇÃO AJUSTADA */}
        <View style={styles.fixedBottomNavigation}>
          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.navIcon}>🏠</Text>
            <Text style={styles.navLabel}>Início</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <Text style={styles.navIcon}>📊</Text>
            <Text style={styles.navLabel}>Dashboard</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('AIConfigScreen')}
          >
            <Text style={styles.navIcon}>🤖</Text>
            <Text style={styles.navLabel}>IA Config</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('SettingsScreen')}
          >
            <Text style={styles.navIcon}>⚙️</Text>
            <Text style={styles.navLabel}>Config</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    paddingVertical: 20,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  hamburgerButton: {
    padding: 8,
    borderRadius: 8,
    width: 45,
  },
  hamburgerLine: {
    width: 25,
    height: 3,
    backgroundColor: Colors.white,
    marginBottom: 4,
    borderRadius: 2,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 28,
    fontWeight: 'bold',
  },
  spacer: {
    width: 45, // Mesmo tamanho do botão hambúrguer para centralizar
  },
  containerWithFixedNav: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120, // AUMENTADO: mais espaço para navegação
  },
  savedProgressCard: {
    backgroundColor: Colors.warning + '15',
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  savedProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  savedProgressIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  savedProgressInfo: {
    flex: 1,
  },
  savedProgressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  savedProgressDescription: {
    fontSize: 13,
    color: Colors.lightText,
  },
  continueButton: {
    backgroundColor: Colors.warning,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  continueButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  welcomeCard: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 25,
    borderRadius: 15,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  welcomeSubtext: {
    fontSize: 16,
    color: Colors.lightText,
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    elevation: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.lightText,
    textAlign: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 15,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    elevation: 2,
  },
  primaryAction: {
    backgroundColor: Colors.primary,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 12,
    color: Colors.lightText,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginRight: 10,
  },
  jobsContainer: {
    paddingLeft: 20,
  },
  jobCard: {
    backgroundColor: Colors.white,
    width: 280,
    padding: 20,
    borderRadius: 12,
    marginRight: 15,
    elevation: 2,
  },
  jobHeader: {
    marginBottom: 10,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  jobCompany: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  jobLocation: {
    fontSize: 12,
    color: Colors.lightText,
    marginBottom: 5,
  },
  jobSalary: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 10,
  },
  jobTags: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  techTag: {
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 5,
  },
  techText: {
    fontSize: 10,
    color: Colors.dark,
  },
  viewJobButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewJobText: {
    color: Colors.white,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 12,
  },
  noJobsContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 15,
  },
  noJobsIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  noJobsText: {
    fontSize: 16,
    color: Colors.lightText,
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 70, // AUMENTADO: mais espaço
  },
  fixedBottomNavigation: {
    position: 'absolute',
    bottom: -30, // AJUSTADO: mais próximo da borda inferior
    left: 8,
    right: 8,
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingVertical: 15, // AUMENTADO: mais padding
    paddingHorizontal: 12,
    borderRadius: 50, // AUMENTADO: mais arredondado
    elevation: 12, // AUMENTADO: mais sombra
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: Colors.lightGray + '50',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8, // AUMENTADO: mais área tocável
  },
  navIcon: {
    fontSize: 22, // AUMENTADO: ícones maiores
    marginBottom: 0, // AUMENTADO: mais espaço
  },
  navLabel: {
    fontSize: 11,
    color: Colors.lightText,
    fontWeight: '600', // AUMENTADO: mais peso
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: Colors.lightText,
    fontSize: 16,
  },
});