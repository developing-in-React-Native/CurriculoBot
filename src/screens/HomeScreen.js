import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const HomeScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarCurriculos();
  }, []);

  const carregarCurriculos = async () => {
    try {
      const cvs = await AsyncStorage.getItem(`curriculos_${user.id}`);
      setCurriculos(cvs ? JSON.parse(cvs) : []);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: logout }
      ]
    );
  };

  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={{
        backgroundColor: Colors.primary,
        padding: 20,
        paddingTop: 30,
        position: 'relative',
      }}>
        <Text style={{
          fontSize: 32,
          fontWeight: 'bold',
          color: Colors.white,
          marginBottom: 10,
        }}>
          CurriculoBot
        </Text>
        <Text style={{
          fontSize: 16,
          color: Colors.white,
          opacity: 0.9,
          marginBottom: 5,
        }}>
          Seu assistente para criação de currículos
        </Text>

        <TouchableOpacity
          style={{
            position: 'absolute',
            top: 30,
            right: 20,
            backgroundColor: 'rgba(255,255,255,0.2)',
            padding: 8,
            borderRadius: 5,
          }}
          onPress={handleLogout}
        >
          <Text style={{ color: Colors.white, fontSize: 12 }}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={{
        flex: 1,
        backgroundColor: Colors.light,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 20,
      }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={{
            fontSize: 20,
            fontWeight: 'bold',
            color: Colors.dark,
            marginBottom: 20,
          }}>
            Olá, {user?.nome || 'visitante'}!
          </Text>

          <View style={globalStyles.card}>
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: Colors.dark,
              marginBottom: 10,
            }}>
              Novo Currículo
            </Text>
            <Text style={{
              color: Colors.lightText,
              lineHeight: 22,
              marginBottom: 15,
            }}>
              Crie um currículo do zero através de uma conversa intuitiva com nosso assistente.
            </Text>
            <TouchableOpacity
              style={globalStyles.primaryButton}
              onPress={() => navigation.navigate('Chatbot')}
            >
              <Text style={globalStyles.primaryButtonText}>Começar Agora</Text>
            </TouchableOpacity>
          </View>

          <View style={globalStyles.card}>
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: Colors.dark,
              marginBottom: 10,
            }}>
              Meus Currículos
            </Text>
            <Text style={{
              color: Colors.lightText,
              lineHeight: 22,
              marginBottom: 15,
            }}>
              {curriculos.length > 0 
                ? `Você tem ${curriculos.length} currículo(s) salvos.`
                : 'Você ainda não tem currículos salvos.'
              }
            </Text>
            <TouchableOpacity
              style={globalStyles.secondaryButton}
              onPress={() => navigation.navigate('MeusCurriculos')}
            >
              <Text style={globalStyles.secondaryButtonText}>Ver Currículos</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
};