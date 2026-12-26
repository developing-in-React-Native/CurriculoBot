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
  ActivityIndicator
} from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { BottomNavigation } from '../components/BottomNavigation';
import { Colors } from '../constants';
import { DatabaseService } from '../utils/database';
import { GeminiService } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

// Função para converter markdown básico em texto formatado
const formatMarkdownText = (text) => {
  if (!text) return '';
  
  // Substituir markdown por formatação visual
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Negrito
    .replace(/\*(.*?)\*/g, '$1') // Itálico
    .replace(/#{1,6}\s(.+)/g, '\n$1\n') // Headers
    .replace(/\n-\s/g, '\n• ') // Lista
    .replace(/\n\d+\.\s/g, '\n• ') // Lista numerada
    .replace(/\n\n+/g, '\n\n') // Múltiplas quebras
    .trim();
};

// Componente para renderizar texto formatado
const FormattedText = ({ text, style }) => {
  const lines = text.split('\n');
  
  return (
    <View>
      {lines.map((line, index) => {
        if (line.trim() === '') {
          return <View key={index} style={{ height: 8 }} />;
        }
        
        // Detectar headers (linhas com : no final ou em maiúscula)
        const isHeader = (line.includes(':') && line.length < 100) || 
                        (line === line.toUpperCase() && line.length < 80 && line.length > 5);
        
        // Detectar itens de lista
        const isListItem = line.startsWith('•');
        
        // Detectar texto em negrito (linhas curtas e importantes)
        const isBold = line.length < 60 && (
          line.includes('Pontos fortes') ||
          line.includes('Recomendações') ||
          line.includes('Competências') ||
          line.includes('Análise') ||
          line.includes('Sugestões')
        );
        
        return (
          <Text 
            key={index} 
            style={[
              style,
              isHeader && { 
                fontWeight: 'bold', 
                fontSize: 16, 
                color: Colors.primary,
                marginTop: 15,
                marginBottom: 8,
                lineHeight: 22
              },
              isListItem && { 
                marginLeft: 15, 
                marginBottom: 6,
                lineHeight: 20
              },
              isBold && {
                fontWeight: 'bold',
                color: Colors.dark,
                marginTop: 10,
                marginBottom: 5
              }
            ]}
          >
            {line}
          </Text>
        );
      })}
    </View>
  );
};

export const CareerAnalysisScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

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

  const analyzeCareer = async (curriculum) => {
    setAnalyzing(true);
    setSelectedCurriculum(curriculum);
    
    try {
      const analysis = await GeminiService.analyzeCareer(curriculum.data_curriculo);
      setAnalysisResult(analysis);
      
      // Salvar análise no banco
      await DatabaseService.saveCareerAnalysis(user.id, curriculum.id, {
        analysis: analysis,
        type: 'career_analysis'
      });
      
      await DatabaseService.logActivity(user.id, 'career_analysis', {
        curriculum_id: curriculum.id
      });
    } catch (error) {
      console.error('Erro ao analisar carreira:', error);
      Alert.alert('Erro', 'Não foi possível analisar sua carreira no momento');
    } finally {
      setAnalyzing(false);
    }
  };

  const CurriculumCard = ({ curriculum }) => (
    <TouchableOpacity
      style={styles.curriculumCard}
      onPress={() => analyzeCareer(curriculum)}
      disabled={analyzing}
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
      <View style={styles.analyzeButtonContainer}>
        <Text style={styles.analyzeIcon}>📈</Text>
        <Text style={styles.analyzeText}>Analisar</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.header}>
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => navigation.openDrawer()}
          >
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
          </TouchableOpacity>
          <Text style={globalStyles.headerTitle}>Análise de Carreira</Text>
        </View>
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Carregando currículos...</Text>
        </View>
        <BottomNavigation navigation={navigation} currentRoute="CareerAnalysis" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      
      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.openDrawer()}
        >
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Análise de Carreira</Text>
      </View>

      <View style={styles.containerWithFixedNav}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {!analysisResult ? (
            <View>
              <View style={styles.instructionCard}>
                <Text style={styles.instructionTitle}>🎯 Análise Profunda de Carreira</Text>
                <Text style={styles.instructionText}>
                  Nossa inteligência artificial analisará seu currículo de forma completa e profissional, fornecendo insights valiosos sobre:
                </Text>
                <View style={styles.featuresList}>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>💪</Text>
                    <Text style={styles.featureItem}>Pontos fortes da sua trajetória profissional</Text>
                  </View>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>🎯</Text>
                    <Text style={styles.featureItem}>Áreas de melhoria e desenvolvimento</Text>
                  </View>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>🚀</Text>
                    <Text style={styles.featureItem}>Oportunidades de crescimento na carreira</Text>
                  </View>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>💡</Text>
                    <Text style={styles.featureItem}>Recomendações personalizadas e estratégicas</Text>
                  </View>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>⚡</Text>
                    <Text style={styles.featureItem}>Análise detalhada de competências</Text>
                  </View>
                  <View style={styles.featureRow}>
                    <Text style={styles.featureIcon}>🎪</Text>
                    <Text style={styles.featureItem}>Próximos passos sugeridos para sua carreira</Text>
                  </View>
                </View>
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Selecione um Currículo</Text>
                <Text style={styles.sectionSubtitle}>
                  Escolha qual currículo você deseja analisar
                </Text>
              </View>

              {curriculos.length > 0 ? (
                curriculos.map((curriculum) => (
                  <CurriculumCard key={curriculum.id} curriculum={curriculum} />
                ))
              ) : (
                <View style={styles.emptyCurriculums}>
                  <Text style={styles.emptyIcon}>📄</Text>
                  <Text style={styles.emptyTitle}>Nenhum currículo encontrado</Text>
                  <Text style={styles.emptyText}>
                    Você ainda não tem currículos salvos. Crie seu primeiro currículo para começar a análise!
                  </Text>
                  <TouchableOpacity
                    style={globalStyles.primaryButton}
                    onPress={() => navigation.navigate('ChatbotScreen')}
                  >
                    <Text style={globalStyles.primaryButtonText}>Criar Primeiro Currículo</Text>
                  </TouchableOpacity>
                </View>
              )}

              {analyzing && (
                <View style={styles.analyzingContainer}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={styles.analyzingText}>Analisando sua carreira...</Text>
                  <Text style={styles.analyzingSubtext}>
                    Nossa IA está fazendo uma análise profunda do seu perfil profissional. 
                    Isso pode levar alguns instantes.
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
                <Text style={styles.resultTitle}>📊 Análise Completa</Text>
                <Text style={styles.resultSubtitle}>
                  Baseado no currículo: {selectedCurriculum?.nome}
                </Text>
                <Text style={styles.resultDate}>
                  Análise realizada em: {new Date().toLocaleDateString('pt-BR')}
                </Text>
                <TouchableOpacity
                  style={styles.newAnalysisButton}
                  onPress={() => {
                    setAnalysisResult(null);
                    setSelectedCurriculum(null);
                  }}
                >
                  <Text style={styles.newAnalysisText}>🔄 Nova Análise</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.resultContent}>
                <ScrollView style={styles.analysisScroll} showsVerticalScrollIndicator={false}>
                  <FormattedText 
                    text={formatMarkdownText(analysisResult)} 
                    style={styles.analysisText}
                  />
                </ScrollView>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[globalStyles.secondaryButton, { marginBottom: 10 }]}
                  onPress={() => navigation.navigate('JobSearchScreen')}
                >
                  <Text style={globalStyles.secondaryButtonText}>🔍 Buscar Vagas</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={globalStyles.primaryButton}
                  onPress={() => navigation.navigate('InterviewPrepScreen')}
                >
                  <Text style={globalStyles.primaryButtonText}>🎯 Preparar Entrevista</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        <BottomNavigation navigation={navigation} currentRoute="CareerAnalysis" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerWithFixedNav: {
    flex: 1,
  },
  hamburgerLine: {
    width: 20,
    height: 3,
    backgroundColor: Colors.white,
    marginBottom: 3,
    borderRadius: 2,
  },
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
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 30,
  },
  featureItem: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.dark,
    flex: 1,
  },
  sectionHeader: {
    marginHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.lightText,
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
  analyzeButtonContainer: {
    alignItems: 'center',
    paddingLeft: 15,
  },
  analyzeIcon: {
    fontSize: 28,
    marginBottom: 5,
  },
  analyzeText: {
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
  analyzingContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 15,
    elevation: 2,
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 20,
    textAlign: 'center',
  },
  analyzingSubtext: {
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
    marginBottom: 5,
  },
  resultDate: {
    fontSize: 12,
    color: Colors.lightText,
    marginBottom: 20,
  },
  newAnalysisButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  newAnalysisText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  resultContent: {
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 12,
    elevation: 2,
    maxHeight: 450,
  },
  analysisScroll: {
    padding: 25,
  },
  analysisText: {
    fontSize: 15,
    lineHeight: 24,
    color: Colors.dark,
  },
  actionButtons: {
    padding: 20,
  },
});