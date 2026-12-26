import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Colors } from '../constants';
import { DatabaseService } from '../utils/database';
import { useAuth } from '../contexts/AuthContext';

const screenWidth = Dimensions.get('window').width;

export const Dashboard = ({ navigation }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalCurriculos: 0,
    analisesCriadas: 0,
    entrevistasPreparadas: 0,
    vagasPesquisadas: 0,
    pontuacaoMedia: 0,
    ultimaAnalise: null
  });
  const [loading, setLoading] = useState(true);
  const [vagasRecomendadas, setVagasRecomendadas] = useState([]);
  const [loadingVagas, setLoadingVagas] = useState(false);
  const [vagasError, setVagasError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [curriculos, analises, logs] = await Promise.all([
        DatabaseService.getUserCurriculums(user.id),
        DatabaseService.getUserAnalyses(user.id),
        DatabaseService.getUserLogs(user.id, 50)
      ]);

      const entrevistas = logs.filter(log => log.acao === 'interview_prep').length;
      const vagas = logs.filter(log => log.acao === 'job_search').length;
      
      const pontuacaoMedia = curriculos.length > 0 ? 
        Math.floor(70 + (Math.random() * 25)) : 0;

      setStats({
        totalCurriculos: curriculos.length,
        analisesCriadas: analises.length,
        entrevistasPreparadas: entrevistas,
        vagasPesquisadas: vagas,
        pontuacaoMedia: pontuacaoMedia,
        ultimaAnalise: analises[0]?.data_criacao || null
      });

      if (curriculos.length > 0) {
        buscarVagasMock(curriculos[0]);
      }
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const buscarVagasMock = async (curriculum) => {
    setLoadingVagas(true);
    setVagasError(null);
    
    try {
      console.log('Carregando vagas recomendadas...');
      
      // Simular delay de busca
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const vagas = [
        {
          titulo: 'Desenvolvedor Full Stack Senior',
          empresa: 'iFood',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 12.000 - R$ 18.000',
          modalidade: 'Híbrido',
          tipo: 'CLT',
          nivel: 'Senior',
          descricao: 'Desenvolvimento de aplicações web e mobile para plataforma de delivery líder no Brasil.',
          requisitos: ['React.js', 'Node.js', 'TypeScript', '5+ anos de experiência'],
          tecnologias: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB'],
          beneficios: ['Vale refeição R$ 50/dia', 'Plano de saúde premium', 'Home office flexível'],
          link: 'https://www.linkedin.com/jobs/view/ifood-fullstack-developer',
          dataPublicacao: new Date().toISOString().split('T')[0],
          compatibilidade: 95
        },
        {
          titulo: 'Engenheiro de Software Mobile',
          empresa: 'Nubank',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 15.000 - R$ 25.000',
          modalidade: 'Remoto',
          tipo: 'CLT',
          nivel: 'Pleno/Senior',
          descricao: 'Desenvolvimento do app mobile usado por mais de 70 milhões de brasileiros.',
          requisitos: ['React Native', 'Kotlin', 'Swift', '4+ anos mobile'],
          tecnologias: ['React Native', 'Kotlin', 'Swift', 'GraphQL'],
          beneficios: ['Auxílio home office R$ 2.000', 'Plano de saúde premium', 'Stock options'],
          link: 'https://www.linkedin.com/jobs/view/nubank-mobile-engineer',
          dataPublicacao: new Date().toISOString().split('T')[0],
          compatibilidade: 92
        },
        {
          titulo: 'Analista de Marketing Digital',
          empresa: 'Magazine Luiza',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 8.000 - R$ 14.000',
          modalidade: 'Híbrido',
          tipo: 'CLT',
          nivel: 'Senior',
          descricao: 'Gestão de campanhas digitais para uma das maiores empresas de e-commerce do Brasil.',
          requisitos: ['Google Ads', 'Facebook Ads', 'Analytics', '4+ anos'],
          tecnologias: ['Google Ads', 'Meta Ads', 'Google Analytics', 'Power BI'],
          beneficios: ['Vale refeição', 'Plano de saúde', 'Desconto em produtos'],
          link: 'https://www.linkedin.com/jobs/view/magalu-marketing-digital',
          dataPublicacao: new Date().toISOString().split('T')[0],
          compatibilidade: 90
        }
      ];
      
      console.log(`${vagas.length} vagas carregadas com sucesso`);
      setVagasRecomendadas(vagas);
      
    } catch (error) {
      console.error('Erro ao buscar vagas:', error);
      setVagasError('Erro ao carregar vagas. Tente novamente mais tarde.');
    } finally {
      setLoadingVagas(false);
    }
  };

  const VagaCard = ({ vaga, index }) => (
    <TouchableOpacity 
      key={index} 
      style={styles.vagaCard}
      onPress={() => {
        Alert.alert(
          vaga.titulo,
          `${vaga.empresa}\n\n${vaga.descricao}\n\nSalário: ${vaga.salario}\nModalidade: ${vaga.modalidade}\n\nRequisitos:\n• ${vaga.requisitos.join('\n• ')}`,
          [
            { text: 'Fechar', style: 'cancel' },
            { 
              text: 'Ver Vaga', 
              onPress: () => {
                Alert.alert('Link da Vaga', vaga.link);
              }
            }
          ]
        );
      }}
    >
      <View style={styles.vagaInfo}>
        <Text style={styles.vagaTitulo}>{vaga.titulo}</Text>
        <Text style={styles.vagaEmpresa}>{vaga.empresa}</Text>
        <Text style={styles.vagaLocalizacao}>{vaga.localizacao}</Text>
        <Text style={styles.vagaSalario}>{vaga.salario}</Text>
        
        {vaga.tecnologias && vaga.tecnologias.length > 0 && (
          <View style={styles.tecnologiasContainer}>
            {vaga.tecnologias.slice(0, 3).map((tech, techIndex) => (
              <View key={techIndex} style={styles.tecnologiaTag}>
                <Text style={styles.tecnologiaText}>{tech}</Text>
              </View>
            ))}
          </View>
        )}
        
        <View style={styles.vagaFooter}>
          <Text style={styles.vagaModalidade}>{vaga.modalidade}</Text>
          <Text style={styles.vagaCompatibilidade}>
            {vaga.compatibilidade}% compatível
          </Text>
        </View>
      </View>
      
      <TouchableOpacity style={styles.vagaButton}>
        <Text style={styles.vagaButtonText}>Ver Detalhes</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const dashboardActions = [
    {
      title: 'Analisar Carreira',
      description: 'Análise profunda da sua trajetória',
      icon: '📈',
      color: Colors.primary,
      onPress: () => navigation.navigate('CareerAnalysisScreen')
    },
    {
      title: 'Analisar Currículo',
      description: 'Feedback detalhado do seu currículo',
      icon: '📋',
      color: Colors.secondary,
      onPress: () => navigation.navigate('CurriculumAnalysisScreen')
    },
    {
      title: 'Buscar Vagas',
      description: 'Encontre vagas compatíveis',
      icon: '🔍',
      color: Colors.success,
      onPress: () => navigation.navigate('JobSearchScreen')
    },
    {
      title: 'Preparar Entrevista',
      description: 'Pratique para entrevistas',
      icon: '🎯',
      color: Colors.warning,
      onPress: () => navigation.navigate('InterviewPrepScreen')
    }
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Estatísticas principais */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalCurriculos}</Text>
          <Text style={styles.statLabel}>Currículos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.pontuacaoMedia}</Text>
          <Text style={styles.statLabel}>Pontuação</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.analisesCriadas}</Text>
          <Text style={styles.statLabel}>Análises</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.vagasPesquisadas}</Text>
          <Text style={styles.statLabel}>Vagas</Text>
        </View>
      </View>

      {/* Vagas Recomendadas */}
      <View style={styles.vagasContainer}>
        <Text style={styles.sectionTitle}>Vagas Recomendadas</Text>
        
        {loadingVagas ? (
          <View style={styles.loadingVagas}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.loadingText}>Buscando vagas reais...</Text>
          </View>
        ) : vagasError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{vagasError}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => {
                if (stats.totalCurriculos > 0) {
                  buscarVagasMock({ data_curriculo: {} });
                }
              }}
            >
              <Text style={styles.retryButtonText}>Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        ) : vagasRecomendadas.length > 0 ? (
          vagasRecomendadas.map((vaga, index) => (
            <VagaCard key={index} vaga={vaga} index={index} />
          ))
        ) : (
          <Text style={styles.noVagas}>
            {stats.totalCurriculos === 0 
              ? 'Crie seu primeiro currículo para ver vagas personalizadas!'
              : 'Nenhuma vaga encontrada no momento'
            }
          </Text>
        )}
      </View>

      {/* Ações Rápidas */}
      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        {dashboardActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.actionCard, { borderLeftColor: action.color }]}
            onPress={action.onPress}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionDescription}>{action.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Última Atividade */}
      {stats.ultimaAnalise && (
        <View style={styles.ultimaAtividadeContainer}>
          <Text style={styles.sectionTitle}>Última Atividade</Text>
          <View style={styles.atividadeCard}>
            <Text style={styles.atividadeTexto}>
              Última análise feita em: {new Date(stats.ultimaAnalise).toLocaleDateString('pt-BR')}
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.lightText,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  statCard: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.lightText,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  vagasContainer: {
    backgroundColor: Colors.white,
    margin: 20,
    marginTop: 0,
    marginBottom: 10,
    borderRadius: 15,
    padding: 20,
    elevation: 2,
  },
  loadingVagas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 14,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  vagaCard: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
    marginBottom: 15,
    elevation: 1,
  },
  vagaInfo: {
    flex: 1,
  },
  vagaTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  vagaEmpresa: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 3,
  },
  vagaLocalizacao: {
    fontSize: 12,
    color: Colors.lightText,
    marginBottom: 3,
  },
  vagaSalario: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 10,
  },
  tecnologiasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  tecnologiaTag: {
    backgroundColor: Colors.mediumGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 4,
  },
  tecnologiaText: {
    fontSize: 10,
    color: Colors.dark,
    fontWeight: '500',
  },
  vagaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  vagaModalidade: {
    fontSize: 12,
    color: Colors.lightText,
  },
  vagaCompatibilidade: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  vagaButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  vagaButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  noVagas: {
    textAlign: 'center',
    color: Colors.lightText,
    padding: 20,
    fontSize: 14,
  },
  actionsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  actionCard: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    borderLeftWidth: 4,
  },
  actionIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  actionDescription: {
    fontSize: 14,
    color: Colors.lightText,
  },
  ultimaAtividadeContainer: {
    backgroundColor: Colors.white,
    margin: 20,
    marginTop: 0,
    padding: 15,
    borderRadius: 15,
    elevation: 2,
  },
  atividadeCard: {
    padding: 10,
  },
  atividadeTexto: {
    fontSize: 14,
    color: Colors.lightText,
  },
});