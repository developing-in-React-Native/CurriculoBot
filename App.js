import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { AIProvider } from './src/contexts/AIContext';
import { AppNavigator } from './src/navigation/AppNavigator';

// Prevenir que a splash screen esconda automaticamente
SplashScreen.preventAutoHideAsync();

export default function App() {
  useEffect(() => {
    // Esconder a splash screen após 1 segundo
    const hideSplash = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        await SplashScreen.hideAsync();
      } catch (error) {
        console.warn('Erro ao esconder splash screen:', error);
      }
    };

    hideSplash();
  }, []);

  return (
    <ThemeProvider>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      <AuthProvider>
        <AIProvider>
          <AppNavigator />
        </AIProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}