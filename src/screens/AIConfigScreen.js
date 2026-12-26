import React, { useState, useContext } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  TextInput
} from 'react-native';
import Slider from '@react-native-community/slider';
import { globalStyles } from '../styles/globalStyles';
import { BottomNavigation } from '../components/BottomNavigation';
import { Colors } from '../constants';
import { AIContext } from '../contexts/AIContext';

export const AIConfigScreen = ({ navigation }) => {
  const { aiConfig, updateAIConfig } = useContext(AIContext);
  
  const [temperature, setTemperature] = useState(aiConfig?.temperature || 0.7);
  const [maxTokens, setMaxTokens] = useState(aiConfig?.maxTokens || 2048);
  const [creativityMode, setCreativityMode] = useState(aiConfig?.creativityMode || false);
  const [professionalMode, setProfessionalMode] = useState(aiConfig?.professionalMode || true);
  const [advancedMode, setAdvancedMode] = useState(aiConfig?.advancedMode || false);
  const [customPrompt, setCustomPrompt] = useState(aiConfig?.customPrompt || '');

  const saveConfig = () => {
    const newConfig = {
      temperature,
      maxTokens,
      creativityMode,
      professionalMode,
      advancedMode,
      customPrompt
    };
    
    updateAIConfig(newConfig);
    Alert.alert('Sucesso', 'Configurações da IA salvas com sucesso!');
  };

  const resetToDefault = () => {
    Alert.alert(
      'Restaurar Padrões',
      'Tem certeza que deseja restaurar as configurações padrão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: () => {
            setTemperature(0.7);
            setMaxTokens(2048);
            setCreativityMode(false);
            setProfessionalMode(true);
            setAdvancedMode(false);
            setCustomPrompt('');
          }
        }
      ]
    );
  };

  const getTemperatureDescription = (temp) => {
    if (temp < 0.3) return 'Muito Conservadora - Respostas muito previsíveis';
    if (temp < 0.5) return 'Conservadora - Respostas consistentes';
    if (temp < 0.8) return 'Equilibrada - Boa mistura de criatividade';
    if (temp < 1.0) return 'Criativa - Respostas mais variadas';
    return 'Muito Criativa - Máxima variação';
  };

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.openDrawer()}
        >
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Configurações da IA</Text>
      </View>

      <View style={styles.containerWithFixedNav}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* Configurações Gerais */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🤖 Configurações Gerais</Text>
            
            <View style={styles.configItem}>
              <View style={styles.configHeader}>
                <Text style={styles.configLabel}>Modo Profissional</Text>
                <Switch
                  value={professionalMode}
                  onValueChange={setProfessionalMode}
                  trackColor={{ false: Colors.lightGray, true: Colors.primary }}
                />
              </View>
              <Text style={styles.configDesc}>
                Otimiza as respostas para contexto profissional e corporativo
              </Text>
            </View>

            <View style={styles.configItem}>
              <View style={styles.configHeader}>
                <Text style={styles.configLabel}>Modo Criativo</Text>
                <Switch
                  value={creativityMode}
                  onValueChange={setCreativityMode}
                  trackColor={{ false: Colors.lightGray, true: Colors.primary }}
                />
              </View>
              <Text style={styles.configDesc}>
                Permite respostas mais criativas e inovadoras
              </Text>
            </View>

            <View style={styles.configItem}>
              <View style={styles.configHeader}>
                <Text style={styles.configLabel}>Modo Avançado</Text>
                <Switch
                  value={advancedMode}
                  onValueChange={setAdvancedMode}
                  trackColor={{ false: Colors.lightGray, true: Colors.primary }}
                />
              </View>
              <Text style={styles.configDesc}>
                Ativa funcionalidades avançadas e análises mais detalhadas
              </Text>
            </View>
          </View>

          {/* Configurações de Performance */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚡ Performance e Qualidade</Text>
            
            <View style={styles.configItem}>
              <Text style={styles.configLabel}>Temperatura: {temperature.toFixed(2)}</Text>
              <Text style={styles.temperatureDesc}>{getTemperatureDescription(temperature)}</Text>
              <Slider
                style={styles.slider}
                minimumValue={0.1}
                maximumValue={1.0}
                value={temperature}
                onValueChange={setTemperature}
                step={0.1}
                minimumTrackTintColor={Colors.primary}
                maximumTrackTintColor={Colors.lightGray}
                thumbTintColor={Colors.primary}
              />
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderLabel}>Conservadora</Text>
                <Text style={styles.sliderLabel}>Criativa</Text>
              </View>
            </View>

            <View style={styles.configItem}>
              <Text style={styles.configLabel}>Máximo de Tokens</Text>
              <TextInput
                style={styles.tokenInput}
                value={maxTokens.toString()}
                onChangeText={(value) => setMaxTokens(parseInt(value) || 2048)}
                keyboardType="numeric"
                placeholder="2048"
              />
              <Text style={styles.configDesc}>
                Controla o tamanho máximo das respostas da IA
              </Text>
            </View>
          </View>

          {/* Configurações Avançadas */}
          {advancedMode && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🔧 Configurações Avançadas</Text>
              
              <View style={styles.configItem}>
                <Text style={styles.configLabel}>Prompt Personalizado</Text>
                <TextInput
                  style={styles.promptInput}
                  value={customPrompt}
                  onChangeText={setCustomPrompt}
                  placeholder="Digite instruções personalizadas para a IA..."
                  multiline
                  textAlignVertical="top"
                />
                <Text style={styles.configDesc}>
                  Instruções específicas que serão adicionadas a cada conversa
                </Text>
              </View>
            </View>
          )}

          {/* Informações de Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 Status da IA</Text>
            
            <View style={styles.statusCard}>
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Modelo Atual</Text>
                <Text style={styles.statusValue}>Gemini Pro</Text>
              </View>
              
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Versão</Text>
                <Text style={styles.statusValue}>2.0 Flash</Text>
              </View>
              
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Status</Text>
                <View style={styles.statusIndicator}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusValue}>Online</Text>
                </View>
              </View>
              
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Tokens Usados Hoje</Text>
                <Text style={styles.statusValue}>1,247 / 50,000</Text>
              </View>
            </View>
          </View>

          {/* Botões de Ação */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[globalStyles.secondaryButton, { marginBottom: 10 }]}
              onPress={resetToDefault}
            >
              <Text style={globalStyles.secondaryButtonText}>🔄 Restaurar Padrões</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={globalStyles.primaryButton}
              onPress={saveConfig}
            >
              <Text style={globalStyles.primaryButtonText}>💾 Salvar Configurações</Text>
            </TouchableOpacity>
          </View>

          {/* Dicas */}
          <View style={styles.tipsSection}>
            <Text style={styles.sectionTitle}>💡 Dicas de Configuração</Text>
            
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>🎯 Para Análises Profissionais</Text>
              <Text style={styles.tipText}>
                Use temperatura baixa (0.3-0.5) com modo profissional ativado
              </Text>
            </View>
            
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>🚀 Para Criatividade</Text>
              <Text style={styles.tipText}>
                Use temperatura alta (0.7-0.9) com modo criativo ativado
              </Text>
            </View>
            
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>⚡ Para Performance</Text>
              <Text style={styles.tipText}>
                Reduza os tokens máximos se quiser respostas mais rápidas
              </Text>
            </View>
          </View>
        </ScrollView>

        <BottomNavigation navigation={navigation} currentRoute="AIConfig" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerWithFixedNav: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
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
    backgroundColor: Colors.lightGray,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
  },
  configItem: {
    marginBottom: 20,
  },
  configHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  configLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark,
  },
  configDesc: {
    fontSize: 13,
    color: Colors.lightText,
    lineHeight: 18,
  },
  temperatureDesc: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginBottom: 10,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  sliderLabel: {
    fontSize: 12,
    color: Colors.lightText,
  },
  tokenInput: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.dark,
    backgroundColor: Colors.lightGray,
    marginTop: 8,
    marginBottom: 8,
  },
  promptInput: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.dark,
    backgroundColor: Colors.lightGray,
    marginTop: 8,
    marginBottom: 8,
    height: 100,
  },
  statusCard: {
    backgroundColor: Colors.lightGray,
    padding: 15,
    borderRadius: 10,
  },
  statusItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: Colors.lightText,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
    marginRight: 6,
  },
  buttonsContainer: {
    padding: 20,
  },
  tipsSection: {
    backgroundColor: Colors.white,
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
  },
  tipCard: {
    backgroundColor: Colors.lightGray,
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 5,
  },
  tipText: {
    fontSize: 13,
    color: Colors.lightText,
    lineHeight: 18,
  },
  placeholder: {
    width: 40,
  },
});