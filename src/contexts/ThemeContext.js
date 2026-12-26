import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      isDarkMode: false,
      theme: {
        primary: '#00BCD4',
        secondary: '#3F51B5',
        dark: '#263238',
        light: '#ECEFF1',
        white: '#FFFFFF',
        black: '#000000',
        lightText: '#757575',
        danger: '#F44336',
        success: '#4CAF50',
        warning: '#FFC107',
        info: '#2196F3',
        lightGray: '#f5f5f5',
        mediumGray: '#e0e0e0',
        divider: 'rgba(0, 0, 0, 0.1)',
        background: '#FFFFFF',
        surface: '#FFFFFF',
        card: '#FFFFFF',
        text: '#000000',
        textSecondary: '#757575'
      },
      toggleTheme: () => {}
    };
  }
  return context;
};

const lightTheme = {
  primary: '#00BCD4',
  secondary: '#3F51B5',
  dark: '#263238',
  light: '#ECEFF1',
  white: '#FFFFFF',
  black: '#000000',
  lightText: '#757575',
  danger: '#F44336',
  success: '#4CAF50',
  warning: '#FFC107',
  info: '#2196F3',
  lightGray: '#f5f5f5',
  mediumGray: '#e0e0e0',
  divider: 'rgba(0, 0, 0, 0.1)',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#757575'
};

const darkTheme = {
  primary: '#00BCD4',
  secondary: '#3F51B5',
  dark: '#000000',
  light: '#263238',
  white: '#1E1E1E',
  black: '#FFFFFF',
  lightText: '#B0B0B0',
  danger: '#F44336',
  success: '#4CAF50',
  warning: '#FFC107',
  info: '#2196F3',
  lightGray: '#2C2C2C',
  mediumGray: '#404040',
  divider: 'rgba(255, 255, 255, 0.1)',
  background: '#121212',
  surface: '#1E1E1E',
  card: '#2C2C2C',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0'
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(lightTheme);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('app_theme');
      if (savedTheme === 'dark') {
        setIsDarkMode(true);
        setCurrentTheme(darkTheme);
      }
    } catch (error) {
      console.error('Erro ao carregar tema:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newIsDarkMode = !isDarkMode;
      setIsDarkMode(newIsDarkMode);
      setCurrentTheme(newIsDarkMode ? darkTheme : lightTheme);
      await AsyncStorage.setItem('app_theme', newIsDarkMode ? 'dark' : 'light');
    } catch (error) {
      console.error('Erro ao salvar tema:', error);
    }
  };

  const value = {
    isDarkMode,
    theme: currentTheme,
    toggleTheme,
    colors: currentTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};