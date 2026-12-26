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
import { Colors } from '../constants';
import { DatabaseService } from '../utils/database';
import { GeminiService } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

export const CurriculumAnalysisScreen = ({ navigation }) => {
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

  const analyzeCurriculum = async (curriculum) => {
    setAnalyzing(true);
    setSelectedCurriculum(curriculum);
    
    try {
      const analysis = await GeminiService.analyzeCurriculum(curriculum.data_curriculo);
      setAnalysisResult(analysis);
      
      await DatabaseService.saveCareerAnalysis(user.id, curriculum.id, {
        analysis: analysis,
        type: 'curriculum_analysis'
      });
      
      await DatabaseService.logActivity(user.id, 'curriculum_analysis', {
        curriculum_id: curriculum.id
      });
    } catch (error) {
      console.error('Erro ao analisar currículo:', error);
      Alert.alert('Erro', 'Não foi possível analisar seu currículo no momento');
    } finally {
      setAnalyzing(false);
    }
  };

  const CurriculumCard = ({ curriculum }) => (
    <TouchableOpacity
      style={styles.curriculumCard}
      onPress={() => analyzeCurriculum(curriculum)}
      disabled={analyzing}
    >
      <View style={styles.cardContent}>
        <Text style={styles.curriculumName}>{curriculum.nome}</Text>
        <Text style={styles.curriculumDate}>
          Criado em: {new Date(curriculum.data_criacao).toLocaleDateString('pt-BR')}
        </Text>
      </View>
      <Text style={styles.analyzeIcon}>📋</Text>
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
        <Text style={globalStyles.headerTitle}>Análise de Currículo</Text>
      </View>

      <ScrollView style={styles.container}>
        {!analysisResult ? (
          <View>
            <View style={styles.instructionCard}>
              <Text style={styles.instructionTitle}>Análise Detalhada do Currículo</Text>
              <Text style={styles.instructionText}>
                Nossa IA examinará seu currículo e fornecerá feedback específico sobre:
              </Text>
              <View style={styles.featuresList}>
                <Text style={styles.featureItem}>• Estrutura e organização</Text>
                <Text style={styles.featureItem}>• Conteúdo e clareza das informações</Text>
                <Text style={styles.featureItem}>• Pontos fortes identificados</Text>
                <Text style={styles.featureItem}>• Áreas que precisam melhorar</Text>
                <Text style={styles.featureItem}>• Sugestões específicas de melhoria</Text>
                <Text style={styles.featureItem}>• Nota geral e recomendações</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Selecione um Currículo</Text>
            {curriculos.length > 0 ? (
              curriculos.map((curriculum) => (
                <CurriculumCard key={curriculum.id} curriculum={curriculum} />
              ))
            ) : (
              <View style={styles.emptyCurriculums}>
                <Text style={styles.emptyText}>Você ainda não tem currículos</Text>
                <TouchableOpacity
                  style={globalStyles.primaryButton}
                  onPress={() => navigation.navigate('Chatbot')}
                >
                  <Text style={globalStyles.primaryButtonText}>Criar Currículo</Text>
                </TouchableOpacity>
              </View>
            )}

            {analyzing && (
              <View style={styles.analyzingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.analyzingText}>Analisando seu currículo...</Text>
                <Text style={styles.analyzingSubtext}>
                  Verificando estrutura, conteúdo e oportunidades de melhoria
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Análise do Currículo</Text>
              <Text style={styles.resultSubtitle}>
                Baseado no currículo: {selectedCurriculum?.nome}
              </Text>
              <TouchableOpacity
                style={styles.newAnalysisButton}
                onPress={() => {
                  setAnalysisResult(null);
                  setSelectedCurriculum(null);
                }}
              >
                <Text style={styles.newAnalysisText}>Nova Análise</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.resultContent}>
              <ScrollView style={styles.analysisScroll}>
                <Text style={styles.analysisText}>{analysisResult}</Text>
              </ScrollView>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[globalStyles.secondaryButton, { marginBottom: 10 }]}
                onPress={() => navigation.navigate('Chatbot')}
              >
                <Text style={globalStyles.secondaryButtonText}>Criar Novo CV</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={globalStyles.primaryButton}
                onPress={() => navigation.navigate('JobSearch')}
              >
                <Text style={globalStyles.primaryButtonText}>Buscar Vagas</Text>
              </TouchableOpacity>
            </View>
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
    padding: 20,
    borderRadius: 10,
    elevation: 2,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 10,
  },
  instructionText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.lightText,
    marginBottom: 15,
  },
  featuresList: {
    paddingLeft: 10,
  },
  featureItem: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.lightText,
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginHorizontal: 20,
    marginBottom: 15,
  },
  curriculumCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  cardContent: {
    flex: 1,
  },
  curriculumName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  curriculumDate: {
    fontSize: 12,
    color: Colors.lightText,
  },
  analyzeIcon: {
    fontSize: 24,
  },
  emptyCurriculums: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.lightText,
    marginBottom: 20,
  },
  analyzingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  analyzingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 15,
    textAlign: 'center',
  },
  analyzingSubtext: {
    fontSize: 14,
    color: Colors.lightText,
    marginTop: 5,
    textAlign: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: Colors.lightText,
  },
  resultsContainer: {
    flex: 1,
  },
  resultHeader: {
    backgroundColor: Colors.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  resultSubtitle: {
    fontSize: 14,
    color: Colors.lightText,
    marginBottom: 15,
  },
  newAnalysisButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  newAnalysisText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  resultContent: {
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 10,
    elevation: 2,
    maxHeight: 400,
  },
  analysisScroll: {
    padding: 20,
  },
  analysisText: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.dark,
  },
  actionButtons: {
    padding: 20,
  },
});