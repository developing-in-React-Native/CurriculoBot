import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';
import { processMessage, salvarCurriculo, generateCurriculumPreview } from '../utils/index';
import { useAuth } from '../contexts/AuthContext';
import { DatabaseService } from '../utils/database';
import { GeminiService } from '../services/geminiService';

export const ChatbotScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [currentStep, setCurrentStep] = useState('escolher_metodo');
  const [cvData, setCvData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('moderno');
  const [processingImage, setProcessingImage] = useState(false);
  const [showMethodModal, setShowMethodModal] = useState(true);
  const [isRestoringState, setIsRestoringState] = useState(false);
  const scrollViewRef = useRef();
  const hasRestoredRef = useRef(false); // Adicionar ref para evitar múltiplas restaurações

  const templates = [
    {
      id: 'moderno',
      name: 'Moderno',
      description: 'Design limpo e profissional com cores suaves',
      emoji: '🚀',
      colors: ['#00BCD4', '#FFFFFF', '#263238']
    },
    {
      id: 'classico',
      name: 'Clássico',
      description: 'Formato tradicional e elegante em preto e branco',
      emoji: '📄',
      colors: ['#000000', '#FFFFFF', '#666666']
    },
    {
      id: 'criativo',
      name: 'Criativo',
      description: 'Visual diferenciado com cores vibrantes',
      emoji: '🎨',
      colors: ['#FF5722', '#E91E63', '#9C27B0']
    },
    {
      id: 'executivo',
      name: 'Executivo',
      description: 'Sofisticado para cargos de liderança',
      emoji: '💼',
      colors: ['#1565C0', '#37474F', '#FFFFFF']
    },
    {
      id: 'tech',
      name: 'Tech',
      description: 'Ideal para área de tecnologia',
      emoji: '⚡',
      colors: ['#4CAF50', '#FFC107', '#212121']
    }
  ];

  useEffect(() => {
    // Verificar se deve continuar de onde parou (apenas uma vez)
    const shouldContinue = route.params?.continueFromSaved;
    if (shouldContinue && !hasRestoredRef.current) {
      hasRestoredRef.current = true;
      restoreSavedState();
    }

    // Listener para salvar estado quando sair da tela
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      // Se está no estado inicial, não salvar
      if (currentStep === 'escolher_metodo' || currentStep === 'finalizado' || currentStep === 'concluido') {
        return;
      }

      // Se tem dados para salvar
      if (messages.length > 0 || cvData) {
        saveChatbotState();
      }
    });

    return unsubscribe;
  }, [navigation, route.params?.continueFromSaved]);

  const saveChatbotState = async () => {
    try {
      await DatabaseService.saveChatbotState(user.id, currentStep, {
        messages: messages,
        cvData: cvData,
        selectedTemplate: selectedTemplate,
        timestamp: new Date().toISOString()
      });
      console.log('Estado do chatbot salvo com sucesso');
    } catch (error) {
      console.error('Erro ao salvar estado do chatbot:', error);
    }
  };

  const restoreSavedState = async () => {
    console.log('Iniciando restauração do estado...');
    setIsRestoringState(true);
    
    try {
      const savedState = await DatabaseService.getChatbotState(user.id);
      console.log('Estado salvo encontrado:', !!savedState);
      
      if (savedState && savedState.dados_temporarios) {
        const data = savedState.dados_temporarios;
        console.log('Restaurando dados temporários...');
        
        // Restaurar estados
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        
        if (data.cvData) {
          setCvData(data.cvData);
        }
        
        if (savedState.step_atual) {
          setCurrentStep(savedState.step_atual);
        }
        
        if (data.selectedTemplate) {
          setSelectedTemplate(data.selectedTemplate);
        }
        
        // Esconder modal de método
        setShowMethodModal(false);

        // Mostrar mensagem de restauração após um delay para garantir que os estados foram atualizados
        setTimeout(() => {
          const restoreMessage = {
            id: Date.now().toString(),
            text: "✅ Continuando de onde você parou!\n\nSeus dados foram restaurados. Você pode continuar criando seu currículo.",
            sender: 'bot',
            timestamp: new Date(),
            options: []
          };
          setMessages(prev => [...(prev || []), restoreMessage]);
        }, 500);
        
        console.log('Estado restaurado com sucesso');
      } else {
        console.log('Nenhum estado salvo encontrado, iniciando novo processo');
        // Se não há estado salvo, iniciar processo normal
        setCurrentStep('escolher_metodo');
        setShowMethodModal(true);
      }
    } catch (error) {
      console.error('Erro ao restaurar estado:', error);
      Alert.alert(
        'Erro',
        'Não foi possível restaurar o progresso anterior. Vamos começar um novo currículo.',
        [
          {
            text: 'OK',
            onPress: () => {
              setCurrentStep('escolher_metodo');
              setShowMethodModal(true);
            }
          }
        ]
      );
    } finally {
      console.log('Finalizando restauração...');
      setIsRestoringState(false);
    }
  };

  const clearSavedState = async () => {
    try {
      await DatabaseService.clearChatbotState(user.id);
    } catch (error) {
      console.error('Erro ao limpar estado salvo:', error);
    }
  };

  const initializeChatMethod = () => {
    const welcomeMessage = {
      id: Date.now().toString(),
      text: "👋 Olá! Eu sou o CurriculoBot, seu assistente pessoal para criação de currículos profissionais.\n\nEstou aqui para te ajudar a criar um currículo incrível que vai destacar suas qualidades e experiências!\n\nDigite 'começar' quando estiver pronto para iniciar.",
      sender: 'bot',
      timestamp: new Date(),
      options: ['Começar', 'Iniciar']
    };
    setMessages([welcomeMessage]);
    setCurrentStep('boas_vindas');
    setShowMethodModal(false);
  };

  const requestCameraPermission = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de acesso à câmera para capturar seu currículo.');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Erro ao solicitar permissão da câmera:', error);
      return false;
    }
  };

  const requestMediaLibraryPermission = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria para selecionar seu currículo.');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Erro ao solicitar permissão da galeria:', error);
      return false;
    }
  };

  const processImageWithGemini = async (imageResult) => {
    setProcessingImage(true);
    try {
      const extractedData = await GeminiService.extractCurriculumFromImage(imageResult);
      
      const botMessage = {
        id: Date.now().toString(),
        text: `📸 Currículo processado com sucesso!\n\nIdentifiquei as seguintes informações:\n• Nome: ${extractedData.informacoes_pessoais?.nome || 'Extraindo...'}\n• Email: ${extractedData.informacoes_pessoais?.email || 'Extraindo...'}\n\nGostaria de revisar e complementar as informações ou está tudo correto?`,
        sender: 'bot',
        timestamp: new Date(),
        options: ['Está correto, finalizar', 'Quero revisar e complementar']
      };

      setMessages([botMessage]);
      setCvData(extractedData);
      setCurrentStep('revisar_dados_extraidos');
      
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      Alert.alert('Erro', 'Não foi possível processar a imagem do currículo. Tente novamente ou use o método de conversa.');
    } finally {
      setProcessingImage(false);
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
        base64: true
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        await processImageWithGemini(result.assets[0]);
      }
    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível tirar a foto. Tente novamente.');
    }
  };

  const pickImage = async () => {
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
        base64: true
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        await processImageWithGemini(result.assets[0]);
      }
    } catch (error) {
      console.error('Erro ao selecionar imagem:', error);
      Alert.alert('Erro', 'Não foi possível selecionar a imagem. Tente novamente.');
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = processMessage(inputText, currentStep, cvData);
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        text: response.response,
        sender: 'bot',
        timestamp: new Date(),
        options: response.options || []
      };

      setMessages(prev => [...prev, botMessage]);
      setCurrentStep(response.nextStep);
      setCvData(response.cvData);

      // Se finalizado, salvar no banco de dados e limpar estado
      if (response.isFinished) {
        await handleCurriculumFinished(response.cvData);
        await clearSavedState();
      }

    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "Desculpe, ocorreu um erro. Tente novamente.",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }

    setInputText('');
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleCurriculumFinished = async (curriculumData) => {
    try {
      const curriculumId = await salvarCurriculo(curriculumData, user.id);
      
      // Mostrar modal de template
      setShowTemplateModal(true);
      
      await DatabaseService.logActivity(user.id, 'curriculum_created', {
        curriculum_id: curriculumId
      });
      
    } catch (error) {
      console.error('Erro ao salvar currículo:', error);
      Alert.alert('Erro', 'Não foi possível salvar o currículo');
    }
  };

  const handleTemplateSelect = async (template) => {
    setSelectedTemplate(template.id);
    setShowTemplateModal(false);
    
    // Salvar template escolhido
    if (cvData) {
      const updatedCvData = { ...cvData, template: template.id };
      setCvData(updatedCvData);
    }
    
    // Limpar estado salvo pois finalizou
    await clearSavedState();
    
    // Perguntar sobre download
    Alert.alert(
      'Currículo Criado com Sucesso! 🎉',
      `Template "${template.name}" aplicado com sucesso!\n\nSeu currículo foi salvo e está disponível na seção "Meus Currículos". Você pode visualizá-lo, editá-lo e baixá-lo quando quiser!`,
      [
        { text: 'Ver Currículos', onPress: () => navigation.navigate('MeusCurriculosScreen') },
        { text: 'Criar Outro', onPress: () => resetChat() },
        { text: 'Ir para Home', onPress: () => navigation.navigate('Home') } // CORRIGIDO: era 'HomeScreen'
      ]
    );
  };

  const resetChat = () => {
    clearSavedState();
    setMessages([]);
    setCurrentStep('escolher_metodo');
    setCvData(null);
    setShowPreview(false);
    setShowMethodModal(true);
    hasRestoredRef.current = false; // Reset da flag de restauração
  };

  const handleOptionSelect = (option) => {
    setInputText(option);
    setTimeout(() => sendMessage(), 100);
  };

  if (isRestoringState) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Restaurando seu progresso...</Text>
          <Text style={styles.loadingSubtext}>Por favor, aguarde...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const MethodSelectionModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showMethodModal}
      onRequestClose={() => setShowMethodModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.methodModal}>
          <Text style={styles.modalTitle}>Como deseja criar seu currículo?</Text>
          <Text style={styles.modalSubtitle}>Escolha o método que preferir</Text>
          
          <TouchableOpacity
            style={styles.methodOption}
            onPress={initializeChatMethod}
          >
            <Text style={styles.methodEmoji}>💬</Text>
            <View style={styles.methodInfo}>
              <Text style={styles.methodName}>Conversa com IA</Text>
              <Text style={styles.methodDesc}>Criação guiada passo a passo</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodOption}
            onPress={takePhoto}
            disabled={processingImage}
          >
            <Text style={styles.methodEmoji}>📷</Text>
            <View style={styles.methodInfo}>
              <Text style={styles.methodName}>Fotografar Currículo</Text>
              <Text style={styles.methodDesc}>Tire uma foto do seu currículo atual</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.methodOption}
            onPress={pickImage}
            disabled={processingImage}
          >
            <Text style={styles.methodEmoji}>🖼️</Text>
            <View style={styles.methodInfo}>
              <Text style={styles.methodName}>Importar da Galeria</Text>
              <Text style={styles.methodDesc}>Selecione uma imagem da galeria</Text>
            </View>
          </TouchableOpacity>

          {processingImage && (
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.processingText}>🤖 Processando imagem...</Text>
              <Text style={styles.processingSubtext}>
                Nossa IA está extraindo as informações do seu currículo
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  const TemplateModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showTemplateModal}
      onRequestClose={() => setShowTemplateModal(false)}
    >
      <SafeAreaView style={styles.templateModalContainer}>
        <View style={styles.templateModalHeader}>
          <Text style={styles.templateModalTitle}>Escolha o Template</Text>
          <Text style={styles.templateModalSubtitle}>Selecione o design do seu currículo</Text>
        </View>
        
        <ScrollView style={styles.templatesList} showsVerticalScrollIndicator={false}>
          {templates.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={[
                styles.templateOption,
                selectedTemplate === template.id && styles.selectedTemplate
              ]}
              onPress={() => handleTemplateSelect(template)}
            >
              <View style={styles.templateHeader}>
                <Text style={styles.templateEmoji}>{template.emoji}</Text>
                <View style={styles.templateInfo}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <Text style={styles.templateDesc}>{template.description}</Text>
                </View>
              </View>
              
              <View style={styles.colorPreview}>
                {template.colors.map((color, index) => (
                  <View
                    key={index}
                    style={[styles.colorDot, { backgroundColor: color }]}
                  />
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const PreviewModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showPreview}
      onRequestClose={() => setShowPreview(false)}
    >
      <SafeAreaView style={styles.previewModalContainer}>
        <View style={styles.previewHeader}>
          <Text style={styles.previewTitle}>📋 Preview do Currículo</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowPreview(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.previewContent}>
          <Text style={styles.previewText}>
            {cvData ? generateCurriculumPreview(cvData) : 'Carregando preview...'}
          </Text>
        </ScrollView>
        
        <View style={styles.previewActions}>
          <TouchableOpacity
            style={styles.editPreviewButton}
            onPress={() => setShowPreview(false)}
          >
            <Text style={styles.editPreviewButtonText}>✏️ Continuar Editando</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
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
        <Text style={globalStyles.headerTitle}>Criar Currículo</Text>
        {cvData && (
          <TouchableOpacity
            style={styles.previewButton}
            onPress={() => setShowPreview(true)}
          >
            <Text style={styles.previewButtonText}>👁️</Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View key={message.id} style={styles.messageWrapper}>
              <View
                style={[
                  styles.messageBubble,
                  message.sender === 'user' ? styles.userMessage : styles.botMessage
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.sender === 'user' ? styles.userMessageText : styles.botMessageText
                  ]}
                >
                  {message.text}
                </Text>
              </View>
              
              {message.options && message.options.length > 0 && (
                <View style={styles.optionsContainer}>
                  {message.options.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.optionButton}
                      onPress={() => handleOptionSelect(option)}
                    >
                      <Text style={styles.optionText}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))}
          
          {loading && (
            <View style={styles.typingIndicator}>
              <Text style={styles.typingText}>CurriculoBot está digitando...</Text>
            </View>
          )}
        </ScrollView>

        {!showMethodModal && (
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Digite sua mensagem..."
              placeholderTextColor={Colors.lightText}
              multiline
              maxLength={500}
              editable={!loading}
            />
            <TouchableOpacity
              style={[styles.sendButton, loading && styles.sendButtonDisabled]}
              onPress={sendMessage}
              disabled={loading || !inputText.trim()}
            >
              <Text style={styles.sendButtonText}>→</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>

      <MethodSelectionModal />
      <PreviewModal />
      <TemplateModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  previewButton: {
    padding: 8,
  },
  previewButtonText: {
    fontSize: 20,
    color: Colors.white,
  },
  messagesContainer: {
    flex: 1,
    padding: 20,
  },
  messageWrapper: {
    marginBottom: 15,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 15,
    borderRadius: 18,
    marginBottom: 5,
  },
  userMessage: {
    backgroundColor: Colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 5,
  },
  botMessage: {
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 5,
    elevation: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: Colors.white,
  },
  botMessageText: {
    color: Colors.dark,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  optionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 8,
    elevation: 2,
  },
  optionText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  typingIndicator: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.white,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 15,
    elevation: 1,
  },
  typingText: {
    color: Colors.lightText,
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: Colors.white,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.dark,
    backgroundColor: Colors.lightGray,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendButtonDisabled: {
    backgroundColor: Colors.lightText,
  },
  sendButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  methodModal: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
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
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    marginBottom: 15,
    backgroundColor: Colors.white,
  },
  methodEmoji: {
    fontSize: 32,
    marginRight: 15,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  methodDesc: {
    fontSize: 12,
    color: Colors.lightText,
  },
  processingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  processingText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
    marginTop: 15,
  },
  processingSubtext: {
    fontSize: 12,
    color: Colors.lightText,
    textAlign: 'center',
  },
  previewModalContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    backgroundColor: Colors.primary,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    color: Colors.white,
    fontWeight: 'bold',
  },
  previewContent: {
    flex: 1,
    padding: 20,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.dark,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  previewActions: {
    padding: 20,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  editPreviewButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editPreviewButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  templateModalContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  templateModalHeader: {
    backgroundColor: Colors.primary,
    padding: 20,
    alignItems: 'center',
  },
  templateModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 8,
  },
  templateModalSubtitle: {
    fontSize: 14,
    color: Colors.white,
    opacity: 0.9,
  },
  templatesList: {
    flex: 1,
    padding: 20,
  },
  templateOption: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    marginBottom: 15,
    padding: 15,
    backgroundColor: Colors.white,
    elevation: 2,
  },
  selectedTemplate: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  templateEmoji: {
    fontSize: 32,
    marginRight: 15,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 4,
  },
  templateDesc: {
    fontSize: 12,
    color: Colors.lightText,
  },
  colorPreview: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.lightText,
    fontSize: 16,
  },
  loadingSubtext: {
    marginTop: 5,
    color: Colors.lightText,
    fontSize: 14,
  },
});