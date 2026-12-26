import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet
} from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { BottomNavigation } from '../components/BottomNavigation';
import { Colors } from '../constants';

export const AboutScreen = ({ navigation }) => {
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
        <Text style={globalStyles.headerTitle}>Sobre o App</Text>
      </View>

      <View style={styles.containerWithFixedNav}>
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
          <View style={styles.logoContainer}>
            <Text style={styles.appName}>CurriculoBot</Text>
            <Text style={styles.version}>Versão 1.0.0</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sobre o CurriculoBot</Text>
            <Text style={styles.description}>
              O CurriculoBot é um assistente inteligente para criação e otimização de currículos. 
              Utilizando inteligência artificial avançada, oferecemos uma experiência personalizada 
              para ajudar você a destacar suas competências e conquistar as melhores oportunidades 
              no mercado de trabalho.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Funcionalidades</Text>
            <Text style={styles.feature}>• Criação de currículos via chatbot inteligente</Text>
            <Text style={styles.feature}>• Análise profunda de carreira com IA</Text>
            <Text style={styles.feature}>• Busca personalizada de vagas de emprego</Text>
            <Text style={styles.feature}>• Preparação para entrevistas de emprego</Text>
            <Text style={styles.feature}>• Dashboard com métricas e insights</Text>
            <Text style={styles.feature}>• Análise e otimização de currículos</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tecnologias</Text>
            <Text style={styles.tech}>• React Native & Expo</Text>
            <Text style={styles.tech}>• Google Gemini AI</Text>
            <Text style={styles.tech}>• Supabase Database</Text>
            <Text style={styles.tech}>• React Navigation</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Desenvolvedor</Text>
            <Text style={styles.description}>
              Desenvolvido com ❤️ para ajudar profissionais a alcançarem seus objetivos de carreira.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              © 2024 CurriculoBot. Todos os direitos reservados.
            </Text>
          </View>
        </ScrollView>

        <BottomNavigation navigation={navigation} currentRoute="About" />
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
    backgroundColor: Colors.white,
  },
  logoContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.primary,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 10,
  },
  version: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.lightText,
  },
  feature: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.lightText,
    marginBottom: 8,
  },
  tech: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.lightText,
    marginBottom: 8,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: Colors.lightText,
    textAlign: 'center',
  },
});