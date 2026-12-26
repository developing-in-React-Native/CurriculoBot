import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar
} from 'react-native';
import { Colors } from '../constants';

const { width } = Dimensions.get('window');

const onboardingData = [
  {
    id: 1,
    title: 'Bem-vindo ao CurriculoBot! 🤖',
    description: 'Seu assistente pessoal com IA para criar currículos profissionais incríveis de forma rápida e inteligente.',
    icon: '🤖',
    color: Colors.primary,
  },
  {
    id: 2,
    title: 'Crie com Inteligência Artificial 🧠',
    description: 'Nossa IA te guia passo a passo para criar um currículo otimizado, analisando suas informações e sugerindo melhorias.',
    icon: '🧠',
    color: Colors.secondary,
  },
  {
    id: 3,
    title: 'Análise Profissional Avançada 📊',
    description: 'Receba análises detalhadas da sua carreira, feedback do seu currículo e insights valiosos para sua evolução profissional.',
    icon: '📊',
    color: Colors.success,
  },
  {
    id: 4,
    title: 'Prepare-se para Entrevistas 🎯',
    description: 'Pratique com perguntas personalizadas, receba feedback em tempo real e se prepare para conquistar a vaga dos seus sonhos.',
    icon: '🎯',
    color: Colors.warning,
  },
  {
    id: 5,
    title: 'Encontre Vagas Compatíveis 🔍',
    description: 'Busque automaticamente por vagas que combinam com seu perfil e receba recomendações personalizadas.',
    icon: '🔍',
    color: Colors.info,
  },
  {
    id: 6,
    title: 'Comece sua Jornada! 🚀',
    description: 'Tudo pronto! Agora você pode começar a criar seu currículo profissional e impulsionar sua carreira.',
    icon: '🚀',
    color: Colors.primary,
  },
];

export const OnboardingScreen = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const previousIndex = currentIndex - 1;
      setCurrentIndex(previousIndex);
      scrollViewRef.current?.scrollTo({
        x: previousIndex * width,
        animated: true,
      });
    }
  };

  const handleDotPress = (index) => {
    setCurrentIndex(index);
    scrollViewRef.current?.scrollTo({
      x: index * width,
      animated: true,
    });
  };

  const handleComplete = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (onComplete) {
        onComplete();
      }
    });
  };

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setCurrentIndex(index);
  };

  const currentItem = onboardingData[currentIndex];

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor={currentItem.color} />
      
      {/* Background with current color */}
      <View style={[styles.background, { backgroundColor: currentItem.color }]} />
      
      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleComplete}>
        <Text style={styles.skipText}>Pular</Text>
      </TouchableOpacity>

      {/* Content ScrollView */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContainer}
      >
        {onboardingData.map((item, index) => (
          <View key={item.id} style={styles.slide}>
            <View style={styles.content}>
              {/* Icon */}
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>{item.icon}</Text>
              </View>
              
              {/* Title */}
              <Text style={styles.title}>{item.title}</Text>
              
              {/* Description */}
              <Text style={styles.description}>{item.description}</Text>
              
              {/* Features for specific slides */}
              {index === 1 && (
                <View style={styles.featuresContainer}>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>✨</Text>
                    <Text style={styles.featureText}>Conversação natural com IA</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>📸</Text>
                    <Text style={styles.featureText}>Digitalize currículos existentes</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>🎨</Text>
                    <Text style={styles.featureText}>Templates profissionais</Text>
                  </View>
                </View>
              )}
              
              {index === 2 && (
                <View style={styles.featuresContainer}>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>📈</Text>
                    <Text style={styles.featureText}>Análise de carreira</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>📋</Text>
                    <Text style={styles.featureText}>Feedback de currículo</Text>
                  </View>
                  <View style={styles.feature}>
                    <Text style={styles.featureIcon}>💡</Text>
                    <Text style={styles.featureText}>Sugestões personalizadas</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Dots Indicator */}
        <View style={styles.dotsContainer}>
          {onboardingData.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dot,
                index === currentIndex ? styles.activeDot : styles.inactiveDot,
              ]}
              onPress={() => handleDotPress(index)}
            />
          ))}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.navigationContainer}>
          {/* Previous Button */}
          <TouchableOpacity
            style={[
              styles.navButton,
              styles.previousButton,
              currentIndex === 0 && styles.disabledButton,
            ]}
            onPress={handlePrevious}
            disabled={currentIndex === 0}
          >
            <Text style={[
              styles.navButtonText,
              currentIndex === 0 && styles.disabledButtonText,
            ]}>
              Anterior
            </Text>
          </TouchableOpacity>

          {/* Progress Text */}
          <Text style={styles.progressText}>
            {currentIndex + 1} de {onboardingData.length}
          </Text>

          {/* Next/Complete Button */}
          <TouchableOpacity
            style={[styles.navButton, styles.nextButton]}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>
              {currentIndex === onboardingData.length - 1 ? 'Começar!' : 'Próximo'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  skipText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContainer: {
    alignItems: 'center',
  },
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  icon: {
    fontSize: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 34,
  },
  description: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  featuresContainer: {
    width: '100%',
    marginTop: 20,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 30,
  },
  featureText: {
    fontSize: 14,
    color: Colors.white,
    fontWeight: '500',
    flex: 1,
  },
  bottomSection: {
    paddingBottom: 50,
    paddingHorizontal: 20,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: Colors.white,
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 80,
    alignItems: 'center',
  },
  previousButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  nextButton: {
    backgroundColor: Colors.white,
  },
  disabledButton: {
    opacity: 0.3,
  },
  navButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  nextButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledButtonText: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
});