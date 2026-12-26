import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AIContext = createContext();

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
};

export const AIProvider = ({ children }) => {
  const [aiConfig, setAiConfig] = useState({
    temperature: 0.7,
    maxTokens: 2048,
    creativityMode: false,
    professionalMode: true,
    advancedMode: false,
    customPrompt: ''
  });

  useEffect(() => {
    loadAIConfig();
  }, []);

  const loadAIConfig = async () => {
    try {
      const savedConfig = await AsyncStorage.getItem('aiConfig');
      if (savedConfig) {
        setAiConfig(JSON.parse(savedConfig));
      }
    } catch (error) {
      console.error('Erro ao carregar configurações da IA:', error);
    }
  };

  const updateAIConfig = async (newConfig) => {
    try {
      const updatedConfig = { ...aiConfig, ...newConfig };
      setAiConfig(updatedConfig);
      await AsyncStorage.setItem('aiConfig', JSON.stringify(updatedConfig));
    } catch (error) {
      console.error('Erro ao salvar configurações da IA:', error);
    }
  };

  const resetAIConfig = async () => {
    const defaultConfig = {
      temperature: 0.7,
      maxTokens: 2048,
      creativityMode: false,
      professionalMode: true,
      advancedMode: false,
      customPrompt: ''
    };
    
    try {
      setAiConfig(defaultConfig);
      await AsyncStorage.setItem('aiConfig', JSON.stringify(defaultConfig));
    } catch (error) {
      console.error('Erro ao resetar configurações da IA:', error);
    }
  };

  const value = {
    aiConfig,
    updateAIConfig,
    resetAIConfig
  };

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
};

export { AIContext };