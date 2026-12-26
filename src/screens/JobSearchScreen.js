import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Linking,
  RefreshControl
} from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';
import { DatabaseService } from '../utils/database';
import { GeminiService } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

export const JobSearchScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  const [searchResults, setSearchResults] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCurriculums();
  }, []);

  const loadCurriculums = async () => {
    try {
      const userCurriculums = await DatabaseService.getUserCurriculums(user.id);
      setCurriculos(userCurriculums);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
      Alert.alert('Erro', 'Não foi possível carregar seus currículos');
    } finally {
      setLoading(false);
    }
  };

  const searchJobs = async (curriculum) => {
    setSearching(true);
    setSelectedCurriculum(curriculum);
    
    try {
      const jobResults = await GeminiService.searchJobs(curriculum.data_curriculo);
      setSearchResults(jobResults);
      
      // Salvar pesquisa no banco
      await DatabaseService.logActivity(user.id, 'job_search', {
        curriculum_id: curriculum.id,
        total_jobs: jobResults?.vagas?.length || 0
      });
    } catch (error) {
      console.error('Erro ao buscar vagas:', error);
      Alert.alert('Erro', 'Não foi possível buscar vagas no momento');
    } finally {
      setSearching(false);
    }
  };

  const handleJobClick = async (job) => {
    try {
      const url = job.link || 'https://www.linkedin.com/jobs/';
      const supported = await Linking.canOpenURL(url);
      
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Link indisponível', 'Não foi possível abrir o link da vaga.');
      }
    } catch (error) {
      console.error('Erro ao abrir link:', error);
      Alert.alert('Erro', 'Não foi possível abrir o link da vaga.');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (selectedCurriculum) {
      await searchJobs(selectedCurriculum);
    }
    setRefreshing(false);
  };

  const getCompatibilityColor = (compatibility) => {
    if (compatibility >= 90) return Colors.success;
    if (compatibility >= 70) return Colors.primary;
    if (compatibility >= 50) return Colors.warning;
    return Colors.danger;
  };

  const getCompatibilityText = (compatibility) => {
    if (compatibility >= 90) return 'Excelente match';
    if (compatibility >= 70) return 'Bom match';
    if (compatibility >= 50) return 'Match razoável';
    return 'Match baixo';
  };

  const JobCard = ({ job }) => (
    <TouchableOpacity 
      style={styles.jobCard}
      onPress={() => handleJobClick(job)}
      activeOpacity={0.7}
    >
      <View style={styles.jobHeader}>
        <View style={styles.jobMainInfo}>
          <Text style={styles.jobTitle}>{job.titulo}</Text>
          <Text style={styles.jobCompany}>{job.empresa}</Text>
          <Text style={styles.jobLocation}>📍 {job.localizacao}</Text>
        </View>
        <View style={styles.compatibilityBadge}>
          <Text style={[
            styles.compatibilityText,
            { color: getCompatibilityColor(job.compatibilidade) }
          ]}>
            {job.compatibilidade}%
          </Text>
          <Text style={styles.compatibilityLabel}>
            {getCompatibilityText(job.compatibilidade)}
          </Text>
        </View>
      </View>

      <View style={styles.jobDetails}>
        <View style={styles.jobInfoRow}>
          <Text style={styles.jobSalary}>💰 {job.salario}</Text>
          <Text style={styles.jobModalidade}>{job.modalidade || 'Presencial'}</Text>
          <Text style={styles.jobNivel}>{job.nivel || 'Pleno'}</Text>
        </View>

        <Text style={styles.jobDescription}>{job.descricao}</Text>

        {job.requisitos && job.requisitos.length > 0 && (
          <View style={styles.requisitosContainer}>
            <Text style={styles.requisitosTitle}>📋 Requisitos:</Text>
            {job.requisitos.slice(0, 3).map((req, index) => (
              <Text key={index} style={styles.requisitoItem}>• {req}</Text>
            ))}
          </View>
        )}

        {job.tecnologias && job.tecnologias.length > 0 && (
          <View style={styles.techContainer}>
            <Text style={styles.techTitle}>🔧 Tecnologias:</Text>
            <View style={styles.techTags}>
              {job.tecnologias.map((tech, index) => (
                <View key={index} style={styles.techTag}>
                  <Text style={styles.techTagText}>{tech}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {job.beneficios && job.beneficios.length > 0 && (
          <View style={styles.beneficiosContainer}>
            <Text style={styles.beneficiosTitle}>🎁 Benefícios:</Text>
            <Text style={styles.beneficiosText}>
              {job.beneficios.join(' • ')}
            </Text>
          </View>
        )}

        <View style={styles.jobFooter}>
          <Text style={styles.jobDate}>
            📅 {job.dataPublicacao ? new Date(job.dataPublicacao).toLocaleDateString('pt-BR') : 'Recente'}
          </Text>
          <Text style={styles.jobType}>{job.tipo || 'CLT'}</Text>
        </View>
      </View>

      <View style={styles.applyButton}>
        <Text style={styles.applyButtonText}>Ver Vaga Completa →</Text>
      </View>
    </TouchableOpacity>
  );

  const CurriculumCard = ({ curriculum }) => (
    <TouchableOpacity
      style={styles.curriculumCard}
      onPress={() => searchJobs(curriculum)}
      disabled={searching}
    >
      <View style={styles.cardContent}>
        <Text style={styles.curriculumName}>{curriculum.nome}</Text>
        <Text style={styles.curriculumDate}>
          Criado em: {new Date(curriculum.data_criacao).toLocaleDateString('pt-BR')}
        </Text>
        <View style={styles.curriculumStats}>
          <Text style={styles.statText}>
            ✓ {curriculum.data_curriculo?.experiencias?.length || 0} experiências
          </Text>
          <Text style={styles.statText}>
            ✓ {curriculum.data_curriculo?.formacoes_academicas?.length || 0} formações
          </Text>
        </View>
      </View>
      <View style={styles.searchButtonContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <Text style={styles.searchText}>Buscar</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Carregando currículos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      
      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={globalStyles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Buscar Vagas</Text>
      </View>

      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {!searchResults ? (
          <View>
            <View style={styles.instructionCard}>
              <Text style={styles.instructionTitle}>🔍 Como funciona?</Text>
              <Text style={styles.instructionText}>
                Selecione um currículo abaixo e nossa IA analisará seu perfil para encontrar vagas reais e compatíveis, 
                com informações detalhadas, requisitos, salários e links diretos para aplicar.
              </Text>
              
              <View style={styles.featuresList}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>🎯</Text>
                  <Text style={styles.featureText}>Vagas personalizadas para seu perfil</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>💼</Text>
                  <Text style={styles.featureText}>Empresas reais e atualizadas</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>📊</Text>
                  <Text style={styles.featureText}>Score de compatibilidade</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureIcon}>🔗</Text>
                  <Text style={styles.featureText}>Links diretos para aplicar</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Escolha um Currículo</Text>
            <Text style={styles.sectionSubtitle}>
              Selecione qual currículo usar para a busca personalizada
            </Text>

            {curriculos.length > 0 ? (
              curriculos.map((curriculum) => (
                <CurriculumCard key={curriculum.id} curriculum={curriculum} />
              ))
            ) : (
              <View style={styles.emptyCurriculums}>
                <Text style={styles.emptyIcon}>📄</Text>
                <Text style={styles.emptyTitle}>Nenhum currículo encontrado</Text>
                <Text style={styles.emptyText}>
                  Você ainda não tem currículos salvos. Crie seu primeiro currículo para começar a busca por vagas!
                </Text>
                <TouchableOpacity
                  style={globalStyles.primaryButton}
                  onPress={() => navigation.navigate('ChatbotScreen')}
                >
                  <Text style={globalStyles.primaryButtonText}>Criar Currículo</Text>
                </TouchableOpacity>
              </View>
            )}

            {searching && (
              <View style={styles.searchingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.searchingText}>🔍 Buscando vagas personalizadas...</Text>
                <Text style={styles.searchingSubtext}>
                  Nossa IA está analisando seu perfil e procurando as melhores oportunidades no mercado
                </Text>
                <View style={styles.progressDots}>
                  <View style={[styles.dot, styles.dotActive]} />
                  <View style={[styles.dot, styles.dotActive]} />
                  <View style={[styles.dot, styles.dotActive]} />
                  <View style={styles.dot} />
                </View>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>🎯 Vagas Encontradas</Text>
              <Text style={styles.resultSubtitle}>
                Baseado no currículo: {selectedCurriculum?.nome}
              </Text>
              
              {searchResults.estatisticas && (
                <View style={styles.statsContainer}>
                  <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{searchResults.estatisticas.totalVagas}</Text>
                    <Text style={styles.statLabel}>Vagas encontradas</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{searchResults.estatisticas.mediaCompatibilidade}%</Text>
                    <Text style={styles.statLabel}>Compatibilidade média</Text>
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={styles.newSearchButton}
                onPress={() => {
                  setSearchResults(null);
                  setSelectedCurriculum(null);
                }}
              >
                <Text style={styles.newSearchText}>🔄 Nova Busca</Text>
              </TouchableOpacity>
            </View>

            {searchResults.vagas && searchResults.vagas.length > 0 ? (
              <View style={styles.jobsList}>
                {searchResults.vagas.map((job, index) => (
                  <JobCard key={index} job={job} />
                ))}
              </View>
            ) : (
              <View style={styles.noJobsFound}>
                <Text style={styles.noJobsIcon}>🔍</Text>
                <Text style={styles.noJobsTitle}>Nenhuma vaga encontrada</Text>
                <Text style={styles.noJobsText}>
                  Não encontramos vagas compatíveis no momento. Tente novamente mais tarde ou ajuste seu currículo.
                </Text>
              </View>
            )}

            {searchResults.dicas && searchResults.dicas.length > 0 && (
              <View style={styles.tipsContainer}>
                <Text style={styles.tipsTitle}>💡 Dicas Personalizadas</Text>
                {searchResults.dicas.map((dica, index) => (
                  <View key={index} style={styles.tipItem}>
                    <Text style={styles.tipBullet}>•</Text>
                    <Text style={styles.tipText}>{dica}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  instructionCard: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 25,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  instructionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.lightText,
    marginBottom: 20,
    textAlign: 'center',
  },
  featuresList: {
    paddingHorizontal: 5,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 30,
  },
  featureText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.dark,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark,
    marginHorizontal: 20,
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.lightText,
    marginHorizontal: 20,
    marginBottom: 15,
  },
  curriculumCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardContent: {
    flex: 1,
  },
  curriculumName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 6,
  },
  curriculumDate: {
    fontSize: 13,
    color: Colors.lightText,
    marginBottom: 8,
  },
  curriculumStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '500',
  },
  searchButtonContainer: {
    alignItems: 'center',
    paddingLeft: 15,
  },
  searchIcon: {
    fontSize: 28,
    marginBottom: 5,
  },
  searchText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  emptyCurriculums: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 15,
    elevation: 2,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.lightText,
    marginBottom: 25,
    textAlign: 'center',
    lineHeight: 22,
  },
  searchingContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 15,
    elevation: 2,
  },
  searchingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 20,
    textAlign: 'center',
  },
  searchingSubtext: {
    fontSize: 14,
    color: Colors.lightText,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 20,
  },
  progressDots: {
    flexDirection: 'row',
    marginTop: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.lightGray,
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: Colors.primary,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.lightText,
    fontSize: 16,
  },
  resultsContainer: {
    flex: 1,
  },
  resultHeader: {
    backgroundColor: Colors.white,
    padding: 25,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  resultSubtitle: {
    fontSize: 16,
    color: Colors.lightText,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.lightText,
    textAlign: 'center',
  },
  newSearchButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  newSearchText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  jobsList: {
    padding: 20,
  },
  jobCard: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  jobMainInfo: {
    flex: 1,
    marginRight: 15,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  jobCompany: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 5,
  },
  jobLocation: {
    fontSize: 14,
    color: Colors.lightText,
  },
  compatibilityBadge: {
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  compatibilityText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  compatibilityLabel: {
    fontSize: 10,
    color: Colors.lightText,
    textAlign: 'center',
  },
  jobDetails: {
    marginBottom: 15,
  },
  jobInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: Colors.lightGray,
    padding: 10,
    borderRadius: 8,
  },
  jobSalary: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.success,
  },
  jobModalidade: {
    fontSize: 12,
    color: Colors.primary,
    backgroundColor: Colors.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontWeight: '500',
  },
  jobNivel: {
    fontSize: 12,
    color: Colors.warning,
    backgroundColor: Colors.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontWeight: '500',
  },
  jobDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.dark,
    marginBottom: 12,
  },
  requisitosContainer: {
    marginBottom: 12,
  },
  requisitosTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 6,
  },
  requisitoItem: {
    fontSize: 13,
    color: Colors.lightText,
    marginBottom: 3,
    marginLeft: 5,
  },
  techContainer: {
    marginBottom: 12,
  },
  techTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  techTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  techTag: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  techTagText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: '500',
  },
  beneficiosContainer: {
    marginBottom: 12,
  },
  beneficiosTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 6,
  },
  beneficiosText: {
    fontSize: 13,
    color: Colors.lightText,
    lineHeight: 18,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  jobDate: {
    fontSize: 12,
    color: Colors.lightText,
  },
  jobType: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '500',
  },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  noJobsFound: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 15,
    elevation: 2,
  },
  noJobsIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  noJobsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 10,
  },
  noJobsText: {
    fontSize: 16,
    color: Colors.lightText,
    textAlign: 'center',
    lineHeight: 22,
  },
  tipsContainer: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  tipBullet: {
    fontSize: 16,
    color: Colors.primary,
    marginRight: 10,
    fontWeight: 'bold',
  },
  tipText: {
    fontSize: 14,
    color: Colors.dark,
    lineHeight: 20,
    flex: 1,
  },
});