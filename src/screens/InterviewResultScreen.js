import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Share,
  Dimensions,
  Animated
} from 'react-native';
import { PieChart, BarChart, LineChart } from 'react-native-chart-kit';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

const { width } = Dimensions.get('window');

export const InterviewResultScreen = ({ route, navigation }) => {
  const { interviewResult } = route.params;
  const [activeTab, setActiveTab] = useState('overview');

  const calculateOverallScore = () => {
    if (!interviewResult.answers || interviewResult.answers.length === 0) return 0;
    
    const scores = interviewResult.answers.map(answer => {
      if (answer.analysis && typeof answer.analysis.score === 'number') {
        return answer.analysis.score;
      }
      return 70;
    });
    
    const total = scores.reduce((sum, score) => sum + score, 0);
    return Math.round(total / scores.length);
  };

  const getCategoryScores = () => {
    const categories = {
      'Conhecimento Técnico': [],
      'Soft Skills': [],
      'Experiência': [],
      'Comunicação': [],
      'Motivação': []
    };

    interviewResult.answers.forEach(answer => {
      const category = answer.category || answer.question?.category || 'Comunicação';
      const score = answer.analysis?.score || 70;
      
      if (categories[category]) {
        categories[category].push(score);
      } else {
        categories['Comunicação'].push(score);
      }
    });

    return Object.entries(categories).map(([name, scores]) => ({
      name: name.length > 10 ? name.substring(0, 10) + '...' : name,
      fullName: name,
      score: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      total: scores.length,
      color: getColorForCategory(name)
    })).filter(cat => cat.total > 0);
  };

  const getColorForCategory = (category) => {
    const colors = {
      'Conhecimento Técnico': '#2196F3',
      'Soft Skills': '#4CAF50',
      'Experiência': '#FF9800',
      'Comunicação': '#9C27B0',
      'Motivação': '#F44336'
    };
    return colors[category] || '#757575';
  };

  const getScoreColor = (score) => {
    if (score >= 85) return Colors.success;
    if (score >= 70) return Colors.primary;
    if (score >= 55) return Colors.warning;
    return Colors.danger;
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excelente';
    if (score >= 80) return 'Muito Bom';
    if (score >= 70) return 'Bom';
    if (score >= 60) return 'Regular';
    return 'Precisa Melhorar';
  };

  const getPerformanceData = () => {
    return interviewResult.answers.map((answer, index) => ({
      question: index + 1,
      score: answer.analysis?.score || 70,
      category: answer.category || 'Geral'
    }));
  };

  const shareResults = async () => {
    try {
      const overallScore = calculateOverallScore();
      const shareText = `🎯 Resultado da Simulação de Entrevista\n\n` +
        `📊 Pontuação Geral: ${overallScore}/100 - ${getScoreLabel(overallScore)}\n` +
        `📝 Área: ${interviewResult.job_area}\n` +
        `❓ Perguntas: ${interviewResult.questions?.length || interviewResult.answers?.length}\n` +
        `📱 Gerado pelo CurriculoBot`;

      await Share.share({
        message: shareText,
        title: 'Resultado da Entrevista'
      });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  // CORRIGIDO: Função para formatar timestamp
  const formatTimestamp = (timestamp) => {
    try {
      if (!timestamp) return 'Não disponível';
      
      // Se já é string, usar diretamente; se é número, converter
      const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp);
      
      if (isNaN(date.getTime())) return 'Data inválida';
      
      return date.toLocaleString('pt-BR');
    } catch (error) {
      console.error('Erro ao formatar timestamp:', error);
      return 'Data inválida';
    }
  };

  const renderOverviewTab = () => {
    const overallScore = calculateOverallScore();
    const categoryScores = getCategoryScores();
    const performanceData = getPerformanceData();

    const pieData = categoryScores.map(cat => ({
      name: cat.name,
      population: cat.score,
      color: cat.color,
      legendFontColor: Colors.dark,
      legendFontSize: 12,
    }));

    const barData = {
      labels: categoryScores.map(cat => cat.name),
      datasets: [{
        data: categoryScores.map(cat => cat.score)
      }]
    };

    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        <View style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <Text style={styles.scoreTitle}>Pontuação Geral</Text>
            <Text style={styles.interviewInfo}>
              {interviewResult.answers?.length || 0} perguntas • {interviewResult.job_area}
            </Text>
          </View>
          
          <View style={styles.scoreDisplay}>
            <View style={[styles.scoreCircle, { borderColor: getScoreColor(overallScore) }]}>
              <Text style={[styles.scoreNumber, { color: getScoreColor(overallScore) }]}>
                {overallScore}
              </Text>
              <Text style={styles.scoreUnit}>pontos</Text>
            </View>
            
            <View style={styles.scoreDetails}>
              <Text style={[styles.scoreStatus, { color: getScoreColor(overallScore) }]}>
                {getScoreLabel(overallScore)}
              </Text>
              <Text style={styles.scoreDescription}>
                {overallScore >= 85 ? 'Parabéns! Excelente desempenho na entrevista.' :
                 overallScore >= 70 ? 'Boa performance! Algumas áreas podem ser melhoradas.' :
                 overallScore >= 55 ? 'Desempenho regular. Foque nas áreas de melhoria.' :
                 'Precisa de mais preparação. Vamos trabalhar juntos!'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>📈 Desempenho por Pergunta</Text>
          <LineChart
            data={{
              labels: performanceData.map((_, index) => `P${index + 1}`),
              datasets: [{
                data: performanceData.map(p => p.score),
                strokeWidth: 3,
                color: (opacity = 1) => `rgba(34, 150, 243, ${opacity})`
              }]
            }}
            width={width - 60}
            height={200}
            yAxisSuffix=" pts"
            chartConfig={{
              backgroundColor: Colors.white,
              backgroundGradientFrom: Colors.white,
              backgroundGradientTo: Colors.white,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(34, 150, 243, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: "4",
                strokeWidth: "2",
                stroke: Colors.primary
              }
            }}
            style={styles.chart}
          />
        </View>

        {categoryScores.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>📊 Desempenho por Categoria</Text>
            <BarChart
              data={barData}
              width={width - 60}
              height={220}
              yAxisSuffix=" pts"
              chartConfig={{
                backgroundColor: Colors.white,
                backgroundGradientFrom: Colors.white,
                backgroundGradientTo: Colors.white,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(34, 150, 243, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: { borderRadius: 16 }
              }}
              style={styles.chart}
            />
            
            <View style={styles.categoryLegend}>
              {categoryScores.map((cat, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: cat.color }]} />
                  <Text style={styles.legendText}>{cat.fullName}: {cat.score} pts</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {pieData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>🎯 Distribuição de Competências</Text>
            <PieChart
              data={pieData}
              width={width - 60}
              height={200}
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
              style={styles.chart}
            />
          </View>
        )}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>📝 Resumo das Respostas</Text>
          {interviewResult.answers.map((answer, index) => (
            <View key={index} style={styles.answerSummary}>
              <View style={styles.answerHeader}>
                <View style={styles.questionInfo}>
                  <Text style={styles.answerNumber}>Pergunta {index + 1}</Text>
                  <Text style={styles.answerCategory}>
                    {answer.category || answer.question?.category || 'Geral'}
                  </Text>
                </View>
                <View style={[
                  styles.answerScore, 
                  { backgroundColor: getScoreColor(answer.analysis?.score || 70) }
                ]}>
                  <Text style={styles.answerScoreText}>
                    {answer.analysis?.score || 70}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.answerQuestion} numberOfLines={2}>
                {answer.question?.question || answer.question}
              </Text>
              
              {answer.analysis?.feedback && (
                <Text style={styles.answerFeedback} numberOfLines={3}>
                  {answer.analysis.feedback}
                </Text>
              )}
              
              <View style={styles.answerMetrics}>
                <Text style={styles.answerTime}>
                  ⏱️ {Math.round(answer.timeSpent / 1000)}s
                </Text>
                <Text style={styles.answerType}>
                  {interviewResult.interview_type === 'multiple' ? '✅ Múltipla Escolha' : '✍️ Discursiva'}
                </Text>
              </View>
              
              {/* CORRIGIDO: Mostrar timestamp formatado */}
              <Text style={styles.answerTimestamp}>
                📅 {formatTimestamp(answer.timestamp)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  const renderAnalysisTab = () => {
    const analysis = interviewResult.final_analysis || {};
    
    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        <View style={styles.analysisCard}>
          <Text style={styles.analysisTitle}>🔍 Análise Detalhada</Text>
          <Text style={styles.analysisText}>
            {analysis.overall_feedback || 
             `Baseado na sua performance na entrevista, você demonstrou um bom conhecimento na área de ${interviewResult.job_area}. Algumas áreas podem ser melhoradas para alcançar resultados ainda melhores.`}
          </Text>
        </View>

        <View style={styles.strengthsCard}>
          <Text style={styles.strengthsTitle}>💪 Pontos Fortes</Text>
          {(analysis.strengths || [
            'Comunicação clara e objetiva',
            'Conhecimento técnico adequado',
            'Experiência relevante na área'
          ]).map((strength, index) => (
            <View key={index} style={styles.strengthItem}>
              <Text style={styles.strengthIcon}>✅</Text>
              <Text style={styles.strengthText}>{strength}</Text>
            </View>
          ))}
        </View>

        <View style={styles.improvementCard}>
          <Text style={styles.improvementTitle}>🎯 Áreas para Melhoria</Text>
          {(analysis.improvement_areas || [
            'Desenvolver exemplos mais específicos',
            'Aprofundar conhecimentos técnicos',
            'Melhorar estrutura das respostas'
          ]).map((area, index) => (
            <View key={index} style={styles.improvementItem}>
              <Text style={styles.improvementIcon}>🔧</Text>
              <Text style={styles.improvementText}>{area}</Text>
            </View>
          ))}
        </View>

        <View style={styles.studyCard}>
          <Text style={styles.studyTitle}>📚 Sugestões de Estudo</Text>
          {(analysis.study_suggestions || [
            'Pratique o método STAR para respostas comportamentais',
            'Estude casos de sucesso na sua área',
            'Desenvolva projetos práticos para demonstrar habilidades'
          ]).map((suggestion, index) => (
            <View key={index} style={styles.studyItem}>
              <Text style={styles.studyIcon}>📖</Text>
              <Text style={styles.studyText}>{suggestion}</Text>
            </View>
          ))}
        </View>

        <View style={styles.nextStepsCard}>
          <Text style={styles.nextStepsTitle}>🚀 Próximos Passos</Text>
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={styles.stepText}>
              Revisar e melhorar seu currículo baseado nos insights da entrevista
            </Text>
          </View>
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepText}>
              Praticar mais entrevistas focando nas áreas de melhoria identificadas
            </Text>
          </View>
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text style={styles.stepText}>
              Buscar vagas compatíveis com seu perfil atual
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderCurriculumTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.curriculumCard}>
        <Text style={styles.curriculumTitle}>📄 Melhorias Sugeridas no Currículo</Text>
        <Text style={styles.curriculumDescription}>
          Com base na sua performance na entrevista, aqui estão as sugestões específicas para otimizar seu currículo:
        </Text>
        
        <View style={styles.improvementsList}>
          <View style={styles.curriculumItem}>
            <Text style={styles.curriculumIcon}>📝</Text>
            <View style={styles.curriculumContent}>
              <Text style={styles.curriculumSection}>Resumo Profissional</Text>
              <Text style={styles.curriculumSuggestion}>
                Inclua palavras-chave específicas da área de {interviewResult.job_area} e destaque seus principais resultados quantificáveis.
              </Text>
            </View>
          </View>

          <View style={styles.curriculumItem}>
            <Text style={styles.curriculumIcon}>💼</Text>
            <View style={styles.curriculumContent}>
              <Text style={styles.curriculumSection}>Experiências</Text>
              <Text style={styles.curriculumSuggestion}>
                Use o método STAR (Situação, Tarefa, Ação, Resultado) para descrever suas experiências de forma mais impactante.
              </Text>
            </View>
          </View>

          <View style={styles.curriculumItem}>
            <Text style={styles.curriculumIcon}>🏆</Text>
            <View style={styles.curriculumContent}>
              <Text style={styles.curriculumSection}>Conquistas</Text>
              <Text style={styles.curriculumSuggestion}>
                Adicione uma seção de conquistas e resultados específicos que você mencionou durante a entrevista.
              </Text>
            </View>
          </View>

          <View style={styles.curriculumItem}>
            <Text style={styles.curriculumIcon}>🎯</Text>
            <View style={styles.curriculumContent}>
              <Text style={styles.curriculumSection}>Habilidades</Text>
              <Text style={styles.curriculumSuggestion}>
                Reorganize suas habilidades por relevância para {interviewResult.job_area} e adicione certificações relacionadas.
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.keywordsCard}>
        <Text style={styles.keywordsTitle}>🔑 Palavras-chave para ATS</Text>
        <Text style={styles.keywordsDescription}>
          Estas palavras-chave são essenciais para passar pelos filtros automáticos de recrutamento:
        </Text>
        <View style={styles.keywordsList}>
          {[
            interviewResult.job_area,
            'Liderança',
            'Trabalho em equipe',
            'Resolução de problemas',
            'Comunicação',
            'Gestão de projetos',
            'Inovação',
            'Resultados'
          ].map((keyword, index) => (
            <View key={index} style={styles.keywordTag}>
              <Text style={styles.keywordText}>{keyword}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.sectionsCard}>
        <Text style={styles.sectionsTitle}>📋 Seções Recomendadas</Text>
        <View style={styles.sectionsList}>
          <View style={styles.sectionItem}>
            <Text style={styles.sectionIcon}>✅</Text>
            <View style={styles.sectionContent}>
              <Text style={styles.sectionName}>Projetos Relevantes</Text>
              <Text style={styles.sectionDesc}>Destaque projetos que demonstrem suas competências técnicas</Text>
            </View>
          </View>
          
          <View style={styles.sectionItem}>
            <Text style={styles.sectionIcon}>✅</Text>
            <View style={styles.sectionContent}>
              <Text style={styles.sectionName}>Certificações</Text>
              <Text style={styles.sectionDesc}>Liste certificações relevantes para {interviewResult.job_area}</Text>
            </View>
          </View>
          
          <View style={styles.sectionItem}>
            <Text style={styles.sectionIcon}>✅</Text>
            <View style={styles.sectionContent}>
              <Text style={styles.sectionName}>Idiomas</Text>
              <Text style={styles.sectionDesc}>Especifique seu nível de proficiência em cada idioma</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.templateCard}>
        <Text style={styles.templateTitle}>🎨 Template Recomendado</Text>
        <Text style={styles.templateDescription}>
          Para a área de {interviewResult.job_area}, recomendamos:
        </Text>
        <View style={styles.templateSuggestion}>
          <Text style={styles.templateType}>Template Profissional Moderno</Text>
          <Text style={styles.templateReason}>
            • Layout limpo e organizado
            • Destaque para competências técnicas
            • Seção de resultados em evidência
            • Otimizado para sistemas ATS
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={globalStyles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Resultado da Entrevista</Text>
        <TouchableOpacity
          style={styles.shareButton}
          onPress={shareResults}
        >
          <Text style={styles.shareButtonText}>📤</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={styles.tabIcon}>📊</Text>
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Visão Geral
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'analysis' && styles.activeTab]}
          onPress={() => setActiveTab('analysis')}
        >
          <Text style={styles.tabIcon}>🔍</Text>
          <Text style={[styles.tabText, activeTab === 'analysis' && styles.activeTabText]}>
            Análise
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'curriculum' && styles.activeTab]}
          onPress={() => setActiveTab('curriculum')}
        >
          <Text style={styles.tabIcon}>📄</Text>
          <Text style={[styles.tabText, activeTab === 'curriculum' && styles.activeTabText]}>
            Currículo
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'analysis' && renderAnalysisTab()}
      {activeTab === 'curriculum' && renderCurriculumTab()}

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryAction]}
          onPress={() => navigation.navigate('InterviewPrepScreen')}
        >
          <Text style={styles.actionButtonIcon}>🔄</Text>
          <Text style={styles.secondaryActionText}>Nova Entrevista</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryAction]}
          onPress={() => navigation.navigate('ChatbotScreen')}
        >
          <Text style={styles.actionButtonIcon}>📝</Text>
          <Text style={styles.primaryActionText}>Melhorar Currículo</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  tabText: {
    fontSize: 12,
    color: Colors.lightText,
    fontWeight: '500',
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  tabContent: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  scoreCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scoreHeader: {
    marginBottom: 20,
  },
  scoreTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  interviewInfo: {
    fontSize: 14,
    color: Colors.lightText,
  },
  scoreDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 25,
    backgroundColor: Colors.white,
  },
  scoreNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  scoreUnit: {
    fontSize: 12,
    color: Colors.lightText,
    marginTop: 2,
  },
  scoreDetails: {
    flex: 1,
  },
  scoreStatus: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreDescription: {
    fontSize: 14,
    color: Colors.lightText,
    lineHeight: 20,
  },
  chartCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
    textAlign: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  categoryLegend: {
    marginTop: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  legendText: {
    fontSize: 13,
    color: Colors.dark,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 20,
  },
  answerSummary: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    paddingBottom: 15,
    marginBottom: 15,
  },
  answerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  questionInfo: {
    flex: 1,
  },
  answerNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 2,
  },
  answerCategory: {
    fontSize: 11,
    color: Colors.lightText,
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  answerScore: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    minWidth: 40,
    alignItems: 'center',
  },
  answerScoreText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  answerQuestion: {
    fontSize: 15,
    color: Colors.dark,
    marginBottom: 8,
    lineHeight: 20,
  },
  answerFeedback: {
    fontSize: 13,
    color: Colors.lightText,
    fontStyle: 'italic',
    lineHeight: 18,
    marginBottom: 8,
  },
  answerMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  answerTime: {
    fontSize: 11,
    color: Colors.warning,
  },
  answerType: {
    fontSize: 11,
    color: Colors.info,
  },
  answerTimestamp: {
    fontSize: 10,
    color: Colors.lightText,
    fontStyle: 'italic',
  },
  analysisCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  analysisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  analysisText: {
    fontSize: 15,
    color: Colors.dark,
    lineHeight: 22,
  },
  strengthsCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  strengthsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 15,
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  strengthIcon: {
    fontSize: 16,
    marginRight: 10,
    marginTop: 2,
  },
  strengthText: {
    fontSize: 15,
    color: Colors.dark,
    flex: 1,
    lineHeight: 20,
  },
  improvementCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  improvementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.warning,
    marginBottom: 15,
  },
  improvementItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  improvementIcon: {
    fontSize: 16,
    marginRight: 10,
    marginTop: 2,
  },
  improvementText: {
    fontSize: 15,
    color: Colors.dark,
    flex: 1,
    lineHeight: 20,
  },
  studyCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  studyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 15,
  },
  studyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  studyIcon: {
    fontSize: 16,
    marginRight: 10,
    marginTop: 2,
  },
  studyText: {
    fontSize: 15,
    color: Colors.dark,
    flex: 1,
    lineHeight: 20,
  },
  nextStepsCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  nextStepsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 20,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  stepNumberText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 15,
    color: Colors.dark,
    flex: 1,
    lineHeight: 20,
  },
  curriculumCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  curriculumTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  curriculumDescription: {
    fontSize: 14,
    color: Colors.lightText,
    marginBottom: 20,
    lineHeight: 20,
  },
  improvementsList: {
    marginTop: 10,
  },
  curriculumItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 15,
    backgroundColor: Colors.lightGray + '50',
    borderRadius: 10,
  },
  curriculumIcon: {
    fontSize: 20,
    marginRight: 15,
    marginTop: 2,
  },
  curriculumContent: {
    flex: 1,
  },
  curriculumSection: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 5,
  },
  curriculumSuggestion: {
    fontSize: 14,
    color: Colors.dark,
    lineHeight: 20,
  },
  keywordsCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  keywordsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  keywordsDescription: {
    fontSize: 14,
    color: Colors.lightText,
    marginBottom: 20,
    lineHeight: 20,
  },
  keywordsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  keywordTag: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 8,
  },
  keywordText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  sectionsCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  sectionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 20,
  },
  sectionsList: {
    marginTop: 10,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  sectionIcon: {
    fontSize: 18,
    marginRight: 15,
    marginTop: 2,
  },
  sectionContent: {
    flex: 1,
  },
  sectionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 13,
    color: Colors.lightText,
    lineHeight: 18,
  },
  templateCard: {
    backgroundColor: Colors.white,
    margin: 15,
    padding: 25,
    borderRadius: 15,
    elevation: 2,
  },
  templateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  templateDescription: {
    fontSize: 14,
    color: Colors.lightText,
    marginBottom: 15,
  },
  templateSuggestion: {
    backgroundColor: Colors.primary + '10',
    padding: 15,
    borderRadius: 10,
  },
  templateType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  templateReason: {
    fontSize: 14,
    color: Colors.dark,
    lineHeight: 20,
  },
  shareButton: {
    padding: 8,
  },
  shareButtonText: {
    fontSize: 20,
    color: Colors.white,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 2,
  },
  secondaryAction: {
    backgroundColor: Colors.lightText,
  },
  primaryAction: {
    backgroundColor: Colors.primary,
  },
  actionButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  secondaryActionText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  primaryActionText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
});