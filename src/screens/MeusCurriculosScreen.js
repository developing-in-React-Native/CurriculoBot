import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';
import { LoadingComponent } from '../components';
import { formatDate } from '../utils';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const MeusCurriculosScreen = ({ navigation }) => {
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadCurriculos = async () => {
    try {
      const cvs = await AsyncStorage.getItem(`curriculos_${user.id}`);
      setCurriculos(cvs ? JSON.parse(cvs) : []);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
      Alert.alert('Erro', 'Não foi possível carregar seus currículos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurriculos();

    const unsubscribe = navigation.addListener('focus', () => {
      loadCurriculos();
    });

    return unsubscribe;
  }, [navigation]);

  const handleDeleteCV = (id) => {
    Alert.alert(
      "Excluir Currículo",
      "Tem certeza que deseja excluir este currículo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              const cvs = await AsyncStorage.getItem(`curriculos_${user.id}`);
              const curriculosArray = cvs ? JSON.parse(cvs) : [];
              const updatedCurriculos = curriculosArray.filter(cv => cv.id !== id);
              await AsyncStorage.setItem(`curriculos_${user.id}`, JSON.stringify(updatedCurriculos));
              setCurriculos(updatedCurriculos);
            } catch (error) {
              console.error('Erro ao excluir currículo:', error);
              Alert.alert('Erro', 'Não foi possível excluir o currículo.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.header}>
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={globalStyles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={globalStyles.headerTitle}>Meus Currículos</Text>
        </View>
        <LoadingComponent message="Carregando currículos..." />
      </SafeAreaView>
    );
  }

  if (curriculos.length === 0) {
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
          <Text style={globalStyles.headerTitle}>Meus Currículos</Text>
        </View>
        
        <View style={globalStyles.loadingContainer}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: Colors.dark,
            marginBottom: 10,
          }}>
            Nenhum Currículo Encontrado
          </Text>
          <Text style={{
            textAlign: 'center',
            color: Colors.lightText,
            marginBottom: 20,
          }}>
            Você ainda não criou nenhum currículo. Comece agora mesmo!
          </Text>
          <TouchableOpacity
            style={globalStyles.primaryButton}
            onPress={() => navigation.navigate('Chatbot')}
          >
            <Text style={globalStyles.primaryButtonText}>Criar Currículo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={globalStyles.headerTitle}>Meus Currículos</Text>
      </View>

      <FlatList
        data={curriculos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: Colors.white,
            marginHorizontal: 15,
            marginVertical: 5,
            borderRadius: 10,
            padding: 15,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}>
              <Text style={{
                fontSize: 16,
                fontWeight: 'bold',
                color: Colors.dark,
                flex: 1,
              }}>
                {item.nome || 'Currículo sem nome'}
              </Text>
            </View>
            
            <Text style={{
              fontSize: 12,
              color: Colors.lightText,
              marginBottom: 10,
            }}>
              Criado em: {formatDate(item.dataCriacao)}
            </Text>

            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
              <TouchableOpacity
                style={{
                  backgroundColor: Colors.primary,
                  paddingVertical: 8,
                  paddingHorizontal: 15,
                  borderRadius: 5,
                  flex: 1,
                  marginRight: 5,
                  alignItems: 'center',
                }}
                onPress={() => Alert.alert('Visualizar', 'Funcionalidade em desenvolvimento')}
              >
                <Text style={{
                  color: Colors.white,
                  fontWeight: 'bold',
                  fontSize: 14,
                }}>
                  Visualizar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: Colors.danger,
                  paddingVertical: 8,
                  paddingHorizontal: 15,
                  borderRadius: 5,
                  flex: 1,
                  marginLeft: 5,
                  alignItems: 'center',
                }}
                onPress={() => handleDeleteCV(item.id)}
              >
                <Text style={{
                  color: Colors.white,
                  fontWeight: 'bold',
                  fontSize: 14,
                }}>
                  Excluir
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ padding: 10 }}
      />

      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: Colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.3,
          shadowRadius: 5,
        }}
        onPress={() => navigation.navigate('Chatbot')}
      >
        <Text style={{
          fontSize: 24,
          color: Colors.white,
        }}>
          +
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};