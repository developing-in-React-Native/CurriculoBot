import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  Dimensions,
  Animated
} from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { GeminiService } from '../services/geminiService';
import { DatabaseService } from '../utils/database';

const { width } = Dimensions.get('window');

export const InterviewPrepScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState('setup');
  const [curriculos, setCurriculos] = useState([]);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  const [interviewType, setInterviewType] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState('MÉDIO');
  const [jobArea, setJobArea] = useState('');
  const [customJobArea, setCustomJobArea] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [progress] = useState(new Animated.Value(0));
  const [previousQuestions, setPreviousQuestions] = useState([]);

  const jobAreas = [
    { id: 'tecnologia', name: 'Tecnologia', icon: '💻' },
    { id: 'marketing', name: 'Marketing', icon: '📢' },
    { id: 'vendas', name: 'Vendas', icon: '💰' },
    { id: 'rh', name: 'Recursos Humanos', icon: '👥' },
    { id: 'financeiro', name: 'Financeiro', icon: '📊' },
    { id: 'design', name: 'Design', icon: '🎨' },
    { id: 'educacao', name: 'Educação', icon: '📚' },
    { id: 'saude', name: 'Saúde', icon: '🏥' },
    { id: 'juridico', name: 'Jurídico', icon: '⚖️' },
    { id: 'engenharia', name: 'Engenharia', icon: '🔧' },
    { id: 'administracao', name: 'Administração', icon: '📋' },
    { id: 'outro', name: 'Outro', icon: '🎯' }
  ];

  const difficultyLevels = [
    {
      id: 'INICIANTE',
      name: 'Iniciante',
      icon: '🌱',
      description: 'Ideal para quem está começando na carreira',
      color: Colors.success,
      details: 'Perguntas básicas sobre conceitos fundamentais'
    },
    {
      id: 'MÉDIO',
      name: 'Médio',
      icon: '🎯',
      description: 'Para profissionais com experiência intermediária',
      color: Colors.primary,
      details: 'Situações práticas e análise de cenários'
    },
    {
      id: 'AVANÇADO',
      name: 'Avançado',
      icon: '🚀',
      description: 'Para profissionais experientes e especialistas',
      color: Colors.warning,
      details: 'Problemas complexos e liderança'
    },
    {
      id: 'EXECUTIVO',
      name: 'Executivo',
      icon: '👑',
      description: 'Para cargos de alta liderança e C-level',
      color: Colors.danger,
      details: 'Estratégia empresarial e decisões críticas'
    }
  ];

  useEffect(() => {
    loadCurriculums();
    loadPreviousQuestions();
  }, []);

  useEffect(() => {
    if (currentStep === 'interview' && questions.length > 0) {
      updateProgress();
    }
  }, [currentQuestionIndex, questions.length]);

  const loadPreviousQuestions = async () => {
    try {
      const interviewSessions = await DatabaseService.getUserInterviewSessions(user.id);
      const usedQuestions = [];

      interviewSessions.forEach(session => {
        if (session.perguntas && session.perguntas.questions) {
          usedQuestions.push(...session.perguntas.questions);
        }
      });

      setPreviousQuestions(usedQuestions);
    } catch (error) {
      console.error('Erro ao carregar histórico de perguntas:', error);
    }
  };

  const updateProgress = () => {
    const progressValue = (currentQuestionIndex + 1) / questions.length;
    Animated.timing(progress, {
      toValue: progressValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const loadCurriculums = async () => {
    try {
      const userCurriculums = await DatabaseService.getUserCurriculums(user.id);
      setCurriculos(userCurriculums);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
    }
  };

  const handleStartInterview = async () => {
    if (!selectedCurriculum || !interviewType || !jobArea || !difficultyLevel) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      const areaToUse = jobArea === 'outro' ? customJobArea : jobArea;

      console.log(`Gerando entrevista: Área=${areaToUse}, Tipo=${interviewType}, Nível=${difficultyLevel}`);

      let generatedQuestions;
      try {
        generatedQuestions = await GeminiService.generateInterviewQuestions(
          selectedCurriculum.data_curriculo,
          areaToUse,
          interviewType,
          12,
          difficultyLevel,
          previousQuestions
        );
      } catch (geminiError) {
        console.log('Erro na API Gemini, usando fallback:', geminiError.message);

        generatedQuestions = GeminiService.getMockInterviewQuestions(areaToUse, interviewType, difficultyLevel);

        Alert.alert(
          'Modo Offline',
          'Não foi possível conectar com nossa IA no momento. Você receberá perguntas de nossa base de dados para praticar. A funcionalidade completa estará disponível quando a conexão for restabelecida.',
          [{ text: 'Continuar', style: 'default' }]
        );
      }

      if (!generatedQuestions || generatedQuestions.length === 0) {
        throw new Error('Nenhuma pergunta foi gerada');
      }

      setQuestions(generatedQuestions);
      setCurrentStep('interview');
      setQuestionStartTime(Date.now()); // Usar timestamp numérico
      setCurrentQuestionIndex(0);

      console.log(`Entrevista iniciada com ${generatedQuestions.length} perguntas de nível ${difficultyLevel}`);

      await DatabaseService.logActivity(user.id, 'interview_started', {
        curriculum_id: selectedCurriculum.id,
        job_area: areaToUse,
        interview_type: interviewType,
        difficulty_level: difficultyLevel,
        total_questions: generatedQuestions.length,
        session_id: generatedQuestions[0]?.session_id || `session_${Date.now()}`,
        is_fallback: !generatedQuestions[0]?.question?.includes?.('API')
      });

    } catch (error) {
      console.error('Erro ao gerar perguntas:', error);
      Alert.alert(
        'Erro Inesperado',
        'Ocorreu um erro ao preparar a entrevista. Tente novamente em alguns minutos.',
        [
          { text: 'Tentar Novamente', onPress: () => handleStartInterview() },
          { text: 'Voltar', style: 'cancel' }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (answer) => {
    const questionEndTime = Date.now(); // Usar timestamp numérico
    const timeSpent = questionEndTime - questionStartTime;

    setLoading(true);
    try {
      let analysis;

      try {
        analysis = await GeminiService.analyzeInterviewAnswer(
          questions[currentQuestionIndex],
          answer,
          selectedCurriculum.data_curriculo,
          jobArea === 'outro' ? customJobArea : jobArea
        );
      } catch (geminiError) {
        console.log('Erro na análise da IA, usando análise local:', geminiError.message);
        analysis = GeminiService.getMockAnalysis(answer, questions[currentQuestionIndex]);
      }

      const answerData = {
        question: questions[currentQuestionIndex],
        answer: answer,
        analysis: analysis,
        timeSpent: timeSpent,
        timestamp: new Date(questionEndTime).toISOString(), // CORRIGIDO: converter para string ISO
        category: questions[currentQuestionIndex].category || 'Geral',
        difficulty: questions[currentQuestionIndex].difficulty || difficultyLevel
      };

      const newAnswers = [...answers, answerData];
      setAnswers(newAnswers);
      setCurrentAnswer('');
      setSelectedOption('');

      if (currentQuestionIndex + 1 < questions.length) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setQuestionStartTime(Date.now()); // Usar timestamp numérico
      } else {
        await finishInterview(newAnswers);
      }
    } catch (error) {
      console.error('Erro ao processar resposta:', error);
      Alert.alert('Erro', 'Não foi possível processar sua resposta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const finishInterview = async (allAnswers) => {
    setLoading(true);
    try {
      let finalAnalysis;

      try {
        finalAnalysis = await GeminiService.generateInterviewFinalAnalysis(
          allAnswers,
          selectedCurriculum.data_curriculo,
          jobArea === 'outro' ? customJobArea : jobArea
        );
      } catch (geminiError) {
        console.log('Erro na análise final da IA, usando análise local:', geminiError.message);
        finalAnalysis = GeminiService.getMockFinalAnalysis(allAnswers, jobArea === 'outro' ? customJobArea : jobArea);
      }

      // CORRIGIDO: Preparar resultado serializable
      const interviewResult = {
        user_id: user.id,
        curriculum_id: selectedCurriculum.id,
        job_area: jobArea === 'outro' ? customJobArea : jobArea,
        interview_type: interviewType,
        difficulty_level: difficultyLevel,
        questions: questions,
        answers: allAnswers.map(answer => ({
          ...answer,
          timestamp: typeof answer.timestamp === 'string' ? answer.timestamp : new Date(answer.timestamp).toISOString()
        })),
        final_analysis: finalAnalysis,
        date: new Date().toISOString(),
        session_id: questions[0]?.session_id || `session_${Date.now()}`
      };

      try {
        await DatabaseService.saveInterviewResult(user.id, interviewResult);
        console.log('Resultado da entrevista salvo com sucesso');
      } catch (saveError) {
        console.error('Erro ao salvar resultado, mas continuando:', saveError);
      }

      const newQuestions = questions.map(q => q.question || q);
      setPreviousQuestions(prev => [...prev, ...newQuestions]);

      navigation.navigate('InterviewResultScreen', {
        interviewResult: interviewResult
      });

      setCurrentStep('completed');
    } catch (error) {
      console.error('Erro ao finalizar entrevista:', error);
      Alert.alert('Erro', 'Não foi possível finalizar a entrevista, mas você pode tentar novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetInterview = () => {
    Alert.alert(
      'Reiniciar Simulação',
      'Deseja manter o histórico de perguntas já usadas ou começar completamente do zero?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Manter Histórico',
          onPress: () => performReset(false)
        },
        {
          text: 'Zerar Tudo',
          style: 'destructive',
          onPress: () => performReset(true)
        }
      ]
    );
  };

  const performReset = (clearHistory = false) => {
    setCurrentStep('setup');
    setSelectedCurriculum(null);
    setInterviewType('');
    setDifficultyLevel('MÉDIO');
    setJobArea('');
    setCustomJobArea('');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    setSelectedOption('');
    progress.setValue(0);

    if (clearHistory) {
      setPreviousQuestions([]);
    }
  };

  const renderSetupStep = () => (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📄 Selecione seu Currículo</Text>
        <Text style={styles.sectionDescription}>
          Escolha o currículo que será base para a entrevista
        </Text>

        {curriculos.length === 0 ? (
          <View style={styles.noCurriculumContainer}>
            <Text style={styles.noCurriculumText}>
              Você precisa criar um currículo primeiro
            </Text>
            <TouchableOpacity
              style={styles.createCurriculumButton}
              onPress={() => navigation.navigate('ChatbotScreen')}
            >
              <Text style={styles.createCurriculumButtonText}>Criar Currículo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.curriculumList}>
            {curriculos.map((curriculum) => (
              <TouchableOpacity
                key={curriculum.id}
                style={[
                  styles.curriculumItem,
                  selectedCurriculum?.id === curriculum.id && styles.selectedCurriculumItem
                ]}
                onPress={() => setSelectedCurriculum(curriculum)}
              >
                <View style={styles.curriculumHeader}>
                  <Text style={styles.curriculumName}>{curriculum.nome}</Text>
                  <View style={styles.curriculumBadge}>
                    <Text style={styles.curriculumBadgeText}>
                      {curriculum.data_curriculo?.experiencias?.length || 0} exp
                    </Text>
                  </View>
                </View>
                <Text style={styles.curriculumDate}>
                  Criado em {new Date(curriculum.data_criacao).toLocaleDateString('pt-BR')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Nível de Dificuldade</Text>
        <Text style={styles.sectionDescription}>
          Escolha o nível de complexidade das perguntas da entrevista
        </Text>

        <TouchableOpacity
          style={styles.difficultySelector}
          onPress={() => setShowDifficultyModal(true)}
        >
          <View style={styles.difficultyDisplay}>
            <Text style={styles.difficultyIcon}>
              {difficultyLevels.find(level => level.id === difficultyLevel)?.icon || '🎯'}
            </Text>
            <View style={styles.difficultyInfo}>
              <Text style={styles.difficultyName}>
                {difficultyLevels.find(level => level.id === difficultyLevel)?.name || 'Médio'}
              </Text>
              <Text style={styles.difficultyDesc}>
                {difficultyLevels.find(level => level.id === difficultyLevel)?.description || ''}
              </Text>
            </View>
          </View>
          <Text style={styles.selectorIcon}>▼</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Tipo de Entrevista</Text>
        <Text style={styles.sectionDescription}>
          Escolha como deseja responder as perguntas
        </Text>

        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              interviewType === 'multiple' && styles.selectedTypeButton
            ]}
            onPress={() => setInterviewType('multiple')}
          >
            <Text style={styles.typeIcon}>✅</Text>
            <View style={styles.typeContent}>
              <Text style={styles.typeTitle}>Múltipla Escolha</Text>
              <Text style={styles.typeDescription}>
                Respostas objetivas com opções pré-definidas
              </Text>
              <Text style={styles.typeAdvantage}>
                ✓ Mais rápido • ✓ Feedback imediato
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              interviewType === 'discursive' && styles.selectedTypeButton
            ]}
            onPress={() => setInterviewType('discursive')}
          >
            <Text style={styles.typeIcon}>✍️</Text>
            <View style={styles.typeContent}>
              <Text style={styles.typeTitle}>Discursiva</Text>
              <Text style={styles.typeDescription}>
                Respostas abertas escritas por você
              </Text>
              <Text style={styles.typeAdvantage}>
                ✓ Mais realista • ✓ Análise detalhada
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💼 Área Profissional</Text>
        <Text style={styles.sectionDescription}>
          Selecione a área da vaga que deseja simular
        </Text>

        <TouchableOpacity
          style={styles.areaSelector}
          onPress={() => setShowAreaModal(true)}
        >
          <Text style={styles.areaSelectorText}>
            {jobArea ? jobAreas.find(area => area.id === jobArea)?.name || customJobArea : 'Selecionar Área'}
          </Text>
          <Text style={styles.areaSelectorIcon}>▼</Text>
        </TouchableOpacity>

        {jobArea === 'outro' && (
          <TextInput
            style={styles.customAreaInput}
            placeholder="Digite a área profissional"
            value={customJobArea}
            onChangeText={setCustomJobArea}
            maxLength={50}
          />
        )}
      </View>

      {previousQuestions.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>📚 Histórico de Simulações</Text>
          <Text style={styles.historyText}>
            Você já respondeu {previousQuestions.length} perguntas diferentes.
            Novas simulações terão perguntas inéditas para garantir seu aprendizado contínuo.
          </Text>
          <TouchableOpacity
            style={styles.clearHistoryButton}
            onPress={() => {
              Alert.alert(
                'Limpar Histórico',
                'Isso permitirá que perguntas já usadas apareçam novamente. Confirma?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Limpar', onPress: () => setPreviousQuestions([]) }
                ]
              );
            }}
          >
            <Text style={styles.clearHistoryText}>🗑️ Limpar Histórico</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.startButton,
          (!selectedCurriculum || !interviewType || !jobArea || !difficultyLevel || (jobArea === 'outro' && !customJobArea)) && styles.startButtonDisabled
        ]}
        onPress={handleStartInterview}
        disabled={!selectedCurriculum || !interviewType || !jobArea || !difficultyLevel || (jobArea === 'outro' && !customJobArea) || loading}
      >
        {loading ? (
          <View style={styles.loadingButton}>
            <ActivityIndicator color={Colors.white} size="small" />
            <Text style={styles.loadingButtonText}>Preparando entrevista {difficultyLevel.toLowerCase()}...</Text>
          </View>
        ) : (
          <Text style={styles.startButtonText}>
            🚀 Iniciar Entrevista {difficultyLevel}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );

  const renderInterviewStep = () => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return null;

    return (
      <View style={styles.interviewContainer}>
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Simulação de Entrevista</Text>
            <View style={styles.progressInfo}>
              <Text style={styles.progressCounter}>
                {currentQuestionIndex + 1} / {questions.length}
              </Text>
              <View style={[
                styles.difficultyBadge,
                { backgroundColor: difficultyLevels.find(l => l.id === difficultyLevel)?.color || Colors.primary }
              ]}>
                <Text style={styles.difficultyBadgeText}>{difficultyLevel}</Text>
              </View>
            </View>
          </View>
          <View style={styles.progressBarContainer}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%']
                  })
                }
              ]}
            />
          </View>
          <View style={styles.progressDetails}>
            <Text style={styles.progressCategory}>
              Categoria: {currentQuestion.category || 'Geral'}
            </Text>
            <Text style={styles.progressDifficulty}>
              Dificuldade: {currentQuestion.difficulty || difficultyLevel}
            </Text>
          </View>
        </View>

        <View style={styles.questionContainer}>
          <View style={styles.questionHeader}>
            <Text style={styles.questionCategory}>
              {currentQuestion.category || 'PERGUNTA GERAL'}
            </Text>
            <View style={[
              styles.questionDifficulty,
              { backgroundColor: difficultyLevels.find(l => l.id === (currentQuestion.difficulty || difficultyLevel))?.color + '20' }
            ]}>
              <Text style={[
                styles.difficultyText,
                { color: difficultyLevels.find(l => l.id === (currentQuestion.difficulty || difficultyLevel))?.color }
              ]}>
                {currentQuestion.difficulty || difficultyLevel}
              </Text>
            </View>
          </View>

          <Text style={styles.questionText}>
            {currentQuestion.question || currentQuestion}
          </Text>

          {currentQuestion.context && (
            <View style={styles.contextContainer}>
              <Text style={styles.contextIcon}>💡</Text>
              <Text style={styles.contextText}>{currentQuestion.context}</Text>
            </View>
          )}

          {currentQuestion.tip && (
            <View style={styles.tipContainer}>
              <Text style={styles.tipIcon}>🎯</Text>
              <Text style={styles.tipText}>
                <Text style={styles.tipLabel}>Dica: </Text>
                {currentQuestion.tip}
              </Text>
            </View>
          )}
        </View>

        <ScrollView style={styles.answerContainer} showsVerticalScrollIndicator={false}>
          {interviewType === 'multiple' ? (
            <View style={styles.optionsContainer}>
              <Text style={styles.optionsTitle}>Escolha a melhor resposta:</Text>
              {(currentQuestion.options || []).map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionButton,
                    selectedOption === option && styles.selectedOption
                  ]}
                  onPress={() => setSelectedOption(option)}
                  disabled={loading}
                >
                  <View style={styles.optionContent}>
                    <View style={[
                      styles.optionLetter,
                      selectedOption === option && styles.selectedOptionLetter
                    ]}>
                      <Text style={[
                        styles.optionLetterText,
                        selectedOption === option && styles.selectedOptionLetterText
                      ]}>
                        {String.fromCharCode(65 + index)}
                      </Text>
                    </View>
                    <Text style={[
                      styles.optionText,
                      selectedOption === option && styles.selectedOptionText
                    ]}>
                      {option}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  (!selectedOption || loading) && styles.confirmButtonDisabled
                ]}
                onPress={() => handleAnswer(selectedOption)}
                disabled={!selectedOption || loading}
              >
                {loading ? (
                  <View style={styles.loadingConfirm}>
                    <ActivityIndicator color={Colors.white} size="small" />
                    <Text style={styles.loadingConfirmText}>Analisando...</Text>
                  </View>
                ) : (
                  <Text style={styles.confirmButtonText}>
                    {currentQuestionIndex + 1 === questions.length ? '✅ Finalizar Entrevista' : '➡️ Próxima Pergunta'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.discursiveContainer}>
              <Text style={styles.discursiveTitle}>Escreva sua resposta:</Text>
              <TextInput
                style={styles.discursiveInput}
                placeholder="Digite sua resposta detalhada aqui..."
                value={currentAnswer}
                onChangeText={setCurrentAnswer}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                maxLength={1500}
              />
              <View style={styles.inputFooter}>
                <Text style={styles.characterCount}>
                  {currentAnswer.length}/1500 caracteres
                </Text>
                <View style={styles.inputTips}>
                  <Text style={styles.inputTip}>💡 Seja específico e dê exemplos</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.submitAnswerButton,
                  (!currentAnswer.trim() || loading) && styles.submitAnswerButtonDisabled
                ]}
                onPress={() => handleAnswer(currentAnswer)}
                disabled={!currentAnswer.trim() || loading}
              >
                {loading ? (
                  <View style={styles.loadingSubmit}>
                    <ActivityIndicator color={Colors.white} size="small" />
                    <Text style={styles.loadingSubmitText}>Analisando resposta...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitAnswerButtonText}>
                    {currentQuestionIndex + 1 === questions.length ? '🏁 Finalizar Entrevista' : '➡️ Próxima Pergunta'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  const DifficultySelectionModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showDifficultyModal}
      onRequestClose={() => setShowDifficultyModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Escolha o Nível de Dificuldade</Text>
          <Text style={styles.modalSubtitle}>
            Selecione o nível mais adequado para seu perfil profissional
          </Text>

          <ScrollView style={styles.difficultyList} showsVerticalScrollIndicator={false}>
            {difficultyLevels.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.difficultyItem,
                  difficultyLevel === level.id && styles.selectedDifficulty
                ]}
                onPress={() => {
                  setDifficultyLevel(level.id);
                  setShowDifficultyModal(false);
                }}
              >
                <View style={styles.difficultyItemHeader}>
                  <Text style={styles.difficultyItemIcon}>{level.icon}</Text>
                  <View style={styles.difficultyItemInfo}>
                    <Text style={[
                      styles.difficultyItemName,
                      difficultyLevel === level.id && styles.selectedDifficultyName
                    ]}>
                      {level.name}
                    </Text>
                    <Text style={styles.difficultyItemDescription}>
                      {level.description}
                    </Text>
                  </View>
                  {difficultyLevel === level.id && (
                    <Text style={styles.selectedIcon}>✓</Text>
                  )}
                </View>
                <Text style={styles.difficultyItemDetails}>
                  {level.details}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.closeModalButton}
            onPress={() => setShowDifficultyModal(false)}
          >
            <Text style={styles.closeModalButtonText}>Fechar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const AreaSelectionModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showAreaModal}
      onRequestClose={() => setShowAreaModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Selecione a Área</Text>

          <ScrollView style={styles.areaList} showsVerticalScrollIndicator={false}>
            {jobAreas.map((area) => (
              <TouchableOpacity
                key={area.id}
                style={[
                  styles.areaItem,
                  jobArea === area.id && styles.selectedArea
                ]}
                onPress={() => {
                  setJobArea(area.id);
                  setShowAreaModal(false);
                  if (area.id === 'outro') {
                    setCustomJobArea('');
                  }
                }}
              >
                <Text style={styles.areaIcon}>{area.icon}</Text>
                <Text style={[
                  styles.areaName,
                  jobArea === area.id && styles.selectedAreaName
                ]}>
                  {area.name}
                </Text>
                {jobArea === area.id && (
                  <Text style={styles.selectedIcon}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.closeModalButton}
            onPress={() => setShowAreaModal(false)}
          >
            <Text style={styles.closeModalButtonText}>Fechar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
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
        <Text style={globalStyles.headerTitle}>Simulação de Entrevista</Text>
        {currentStep === 'interview' && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetInterview}
          >
            <Text style={styles.resetButtonText}>🔄</Text>
          </TouchableOpacity>
        )}
      </View>

      {currentStep === 'setup' && renderSetupStep()}
      {currentStep === 'interview' && renderInterviewStep()}

      <DifficultySelectionModal />
      <AreaSelectionModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  section: {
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 15,
    color: Colors.lightText,
    marginBottom: 20,
    lineHeight: 22,
  },
  noCurriculumContainer: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
  },
  noCurriculumText: {
    fontSize: 16,
    color: Colors.lightText,
    textAlign: 'center',
    marginBottom: 20,
  },
  createCurriculumButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createCurriculumButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  curriculumList: {
    gap: 12,
  },
  curriculumItem: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 20,
    backgroundColor: Colors.white,
  },
  selectedCurriculumItem: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  curriculumHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  curriculumName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    flex: 1,
  },
  curriculumBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  curriculumBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: 'bold',
  },
  curriculumDate: {
    fontSize: 13,
    color: Colors.lightText,
  },
  difficultySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 18,
    backgroundColor: Colors.white,
  },
  difficultyDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  difficultyIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  difficultyInfo: {
    flex: 1,
  },
  difficultyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  difficultyDesc: {
    fontSize: 13,
    color: Colors.lightText,
  },
  selectorIcon: {
    fontSize: 16,
    color: Colors.lightText,
  },
  typeContainer: {
    gap: 15,
  },
  typeButton: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  selectedTypeButton: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
  },
  typeIcon: {
    fontSize: 28,
    marginRight: 15,
  },
  typeContent: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  typeDescription: {
    fontSize: 14,
    color: Colors.lightText,
    marginBottom: 8,
    lineHeight: 20,
  },
  typeAdvantage: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '500',
  },
  areaSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 18,
    backgroundColor: Colors.white,
  },
  areaSelectorText: {
    fontSize: 16,
    color: Colors.dark,
    fontWeight: '500',
  },
  areaSelectorIcon: {
    fontSize: 16,
    color: Colors.lightText,
  },
  customAreaInput: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginTop: 15,
    backgroundColor: Colors.white,
  },
  historySection: {
    backgroundColor: Colors.info + '10',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 10,
  },
  historyText: {
    fontSize: 14,
    color: Colors.lightText,
    lineHeight: 20,
    marginBottom: 15,
  },
  clearHistoryButton: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.lightText,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearHistoryText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  startButton: {
    backgroundColor: Colors.primary,
    margin: 15,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  startButtonDisabled: {
    backgroundColor: Colors.lightText,
  },
  startButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingButtonText: {
    color: Colors.white,
    fontSize: 16,
    marginLeft: 10,
  },
  interviewContainer: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  progressContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
  },
  progressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressCounter: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 4,
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  progressDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressCategory: {
    fontSize: 12,
    color: Colors.lightText,
  },
  progressDifficulty: {
    fontSize: 12,
    color: Colors.lightText,
    fontWeight: 'bold',
  },
  questionContainer: {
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
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  questionCategory: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: 'bold',
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  questionDifficulty: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: 20,
    color: Colors.dark,
    lineHeight: 28,
    marginBottom: 15,
    fontWeight: '500',
  },
  contextContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.info + '10',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  contextIcon: {
    fontSize: 16,
    marginRight: 10,
    marginTop: 2,
  },
  contextText: {
    fontSize: 14,
    color: Colors.info,
    flex: 1,
    lineHeight: 20,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.success + '10',
    padding: 15,
    borderRadius: 10,
  },
  tipIcon: {
    fontSize: 16,
    marginRight: 10,
    marginTop: 2,
  },
  tipText: {
    fontSize: 14,
    color: Colors.success,
    flex: 1,
    lineHeight: 20,
  },
  tipLabel: {
    fontWeight: 'bold',
  },
  answerContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  optionsContainer: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    elevation: 2,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 20,
  },
  optionButton: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    backgroundColor: Colors.white,
  },
  selectedOption: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  optionLetter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  selectedOptionLetter: {
    backgroundColor: Colors.primary,
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
  },
  selectedOptionLetterText: {
    color: Colors.white,
  },
  optionText: {
    fontSize: 16,
    color: Colors.dark,
    flex: 1,
    lineHeight: 22,
  },
  selectedOptionText: {
    color: Colors.primary,
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  confirmButtonDisabled: {
    backgroundColor: Colors.lightText,
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingConfirm: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingConfirmText: {
    color: Colors.white,
    fontSize: 16,
    marginLeft: 10,
  },
  discursiveContainer: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 25,
    elevation: 2,
  },
  discursiveTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  discursiveInput: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    minHeight: 150,
    color: Colors.dark,
    backgroundColor: Colors.lightGray + '50',
    textAlignVertical: 'top',
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  characterCount: {
    fontSize: 12,
    color: Colors.lightText,
  },
  inputTips: {
    flexDirection: 'row',
  },
  inputTip: {
    fontSize: 12,
    color: Colors.success,
  },
  submitAnswerButton: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitAnswerButtonDisabled: {
    backgroundColor: Colors.lightText,
  },
  submitAnswerButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingSubmit: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingSubmitText: {
    color: Colors.white,
    fontSize: 16,
    marginLeft: 10,
  },
  resetButton: {
    padding: 8,
  },
  resetButtonText: {
    fontSize: 20,
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 25,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.lightText,
    textAlign: 'center',
    marginBottom: 25,
  },
  difficultyList: {
    maxHeight: 400,
  },
  difficultyItem: {
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    backgroundColor: Colors.white,
  },
  selectedDifficulty: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '05',
  },
  difficultyItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  difficultyItemIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  difficultyItemInfo: {
    flex: 1,
  },
  difficultyItemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  selectedDifficultyName: {
    color: Colors.primary,
  },
  difficultyItemDescription: {
    fontSize: 13,
    color: Colors.lightText,
  },
  difficultyItemDetails: {
    fontSize: 12,
    color: Colors.lightText,
    fontStyle: 'italic',
    paddingLeft: 39,
  },
  areaList: {
    maxHeight: 400,
  },
  areaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: Colors.lightGray + '50',
  },
  selectedArea: {
    backgroundColor: Colors.primary + '10',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  areaIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  areaName: {
    fontSize: 16,
    color: Colors.dark,
    flex: 1,
  },
  selectedAreaName: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  selectedIcon: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  closeModalButton: {
    backgroundColor: Colors.lightText,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  closeModalButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
});