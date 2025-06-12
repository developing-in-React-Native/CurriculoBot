import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ChatMessage, ChatOptions } from '../components';
import { useAuth } from '../contexts/AuthContext';
import { getCurrentTime, getUniqueId, processMessage, salvarCurriculo } from '../utils';
import { globalStyles } from '../styles/globalStyles';
import { Colors, initialCVData } from '../constants';

export const ChatbotScreen = ({ navigation }) => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [options, setOptions] = useState(['Começar']);
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState('boas_vindas');
  const [cvData, setCvData] = useState(initialCVData);
  const { user } = useAuth();
  const flatListRef = useRef();

  useEffect(() => {
    const welcomeMessage = {
      id: getUniqueId(),
      text: "Olá! Sou o CurriculoBot, seu assistente para criar um currículo profissional. Digite 'começar' quando estiver pronto!",
      isUser: false,
      time: getCurrentTime()
    };
    setMessages([welcomeMessage]);
  }, []);

  const addBotMessage = (text) => {
    setIsTyping(true);

    setTimeout(() => {
      const newMessage = {
        id: getUniqueId(),
        text,
        isUser: false,
        time: getCurrentTime()
      };

      setMessages(prevMessages => [...prevMessages, newMessage]);
      setIsTyping(false);

      if (flatListRef.current) {
        setTimeout(() => flatListRef.current.scrollToEnd({ animated: true }), 100);
      }
    }, 700);
  };

  const handleSendMessage = () => {
    if (currentMessage.trim() === '') return;

    const userMessage = {
      id: getUniqueId(),
      text: currentMessage,
      isUser: true,
      time: getCurrentTime()
    };

    setMessages(prevMessages => [...prevMessages, userMessage]);

    const { response, nextStep, options: newOptions, cvData: newCvData, isFinished } =
      processMessage(currentMessage, currentStep, cvData);

    setCvData(newCvData);
    setCurrentStep(nextStep);
    setOptions(newOptions || []);
    setCurrentMessage('');

    addBotMessage(response);

    if (isFinished) {
      salvarCurriculo(newCvData, user.id)
        .then(id => {
          console.log('Currículo salvo com ID:', id);
        })
        .catch(error => {
          console.error('Erro ao salvar currículo:', error);
        });
    }
  };

  const handleOptionSelect = (option) => {
    setCurrentMessage(option);
    setTimeout(handleSendMessage, 100);
  };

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
        <Text style={globalStyles.headerTitle}>CurriculoBot</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatMessage
              message={item.text}
              isUser={item.isUser}
              time={item.time}
            />
          )}
          contentContainerStyle={{ padding: 15, paddingBottom: 20 }}
          onContentSizeChange={() => {
            if (flatListRef.current) {
              flatListRef.current.scrollToEnd({ animated: true });
            }
          }}
          ListFooterComponent={
            isTyping ? (
              <View style={{
                padding: 10,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderRadius: 16,
                alignSelf: 'flex-start',
                marginHorizontal: 15,
                marginBottom: 10,
                flexDirection: 'row',
                alignItems: 'center',
              }}>
                <Text style={{ color: Colors.primary, fontSize: 14, marginLeft: 8 }}>
                  Bot está digitando...
                </Text>
              </View>
            ) : null
          }
        />

        {options && options.length > 0 && (
          <ChatOptions options={options} onSelect={handleOptionSelect} />
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        style={{ width: '100%' }}
      >
        <View style={{
          flexDirection: 'row',
          padding: 12,
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: '#e5e5e5',
          alignItems: 'center',
        }}>
          <TextInput
            style={{
              flex: 1,
              backgroundColor: '#f5f5f5',
              borderRadius: 20,
              paddingHorizontal: 18,
              paddingVertical: 14,
              marginRight: 10,
              fontSize: 16,
              minHeight: 50,
              borderWidth: 1,
              borderColor: '#e0e0e0',
            }}
            placeholder="Digite sua mensagem..."
            value={currentMessage}
            onChangeText={setCurrentMessage}
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
            multiline={true}
          />
          <TouchableOpacity
            style={{
              backgroundColor: Colors.primary,
              borderRadius: 25,
              width: 70,
              height: 50,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: currentMessage.trim() === '' ? 0.5 : 1,
            }}
            onPress={handleSendMessage}
            disabled={currentMessage.trim() === ''}
          >
            <Text style={{
              color: Colors.white,
              fontWeight: 'bold',
              fontSize: 15,
            }}>
              Enviar
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};