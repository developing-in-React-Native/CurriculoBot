import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Erro', 'Por favor, digite um email válido.');
      return;
    }

    setLoading(true);
    
    try {
      const result = await login(email.trim(), password);
      
      if (!result.success) {
        Alert.alert('Erro no Login', result.message || 'Não foi possível fazer login. Verifique suas credenciais.');
      }
    } catch (error) {
      console.error('Erro no login:', error);
      Alert.alert('Erro', 'Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.primary }}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={{ padding: 30, paddingTop: 60 }}>
          <Text style={{
            fontSize: 36,
            fontWeight: 'bold',
            color: Colors.white,
            marginBottom: 12,
          }}>
            Login
          </Text>
          <Text style={{
            fontSize: 18,
            color: Colors.white,
            opacity: 0.9,
          }}>
            Entre na sua conta para continuar
          </Text>
        </View>

        <View style={{
          flex: 1,
          backgroundColor: Colors.white,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          padding: 30,
          paddingTop: 40,
        }}>
          <View style={{ marginBottom: 22 }}>
            <Text style={{
              fontSize: 15,
              fontWeight: '500',
              color: Colors.dark,
              marginBottom: 8,
              paddingLeft: 4,
            }}>
              Email
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Seu email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#9e9e9e"
              editable={!loading}
            />
          </View>

          <View style={{ marginBottom: 22 }}>
            <Text style={{
              fontSize: 15,
              fontWeight: '500',
              color: Colors.dark,
              marginBottom: 8,
              paddingLeft: 4,
            }}>
              Senha
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Sua senha"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#9e9e9e"
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[
              globalStyles.primaryButton, 
              { marginTop: 10 },
              loading && { opacity: 0.7 }
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ActivityIndicator size="small" color={Colors.white} />
                <Text style={[globalStyles.primaryButtonText, { marginLeft: 10 }]}>
                  Entrando...
                </Text>
              </View>
            ) : (
              <Text style={globalStyles.primaryButtonText}>Entrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{ alignItems: 'center', marginTop: 20 }}
            onPress={() => navigation.navigate('Register')}
            disabled={loading}
          >
            <Text style={{
              color: Colors.primary,
              fontSize: 16,
              fontWeight: '500',
            }}>
              Não tem uma conta? Cadastre-se
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};