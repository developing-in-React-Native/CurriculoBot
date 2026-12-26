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

export const RegisterScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const validateInputs = () => {
    if (!nome || !email || !password || !confirmPassword) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return false;
    }

    if (nome.length < 2) {
      Alert.alert('Erro', 'O nome deve ter pelo menos 2 caracteres.');
      return false;
    }

    if (!email.includes('@') || !email.includes('.')) {
      Alert.alert('Erro', 'Por favor, digite um email válido.');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres.');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateInputs()) {
      return;
    }

    setLoading(true);
    
    try {
      const result = await register(nome.trim(), email.trim().toLowerCase(), password);
      
      if (result.success) {
        if (result.needsEmailConfirmation) {
          Alert.alert(
            'Cadastro Realizado!', 
            'Verifique seu email para ativar sua conta.',
            [
              { 
                text: 'OK', 
                onPress: () => navigation.navigate('Login') 
              }
            ]
          );
        } else {
          Alert.alert(
            'Sucesso!', 
            'Conta criada com sucesso!',
            [
              { 
                text: 'OK', 
                onPress: () => {
                  // O usuário já será redirecionado automaticamente pelo AuthContext
                }
              }
            ]
          );
        }
      } else {
        let errorMessage = result.message || 'Não foi possível criar a conta.';
        
        // Personalizar mensagens de erro comuns
        if (errorMessage.includes('already registered')) {
          errorMessage = 'Este email já está cadastrado. Tente fazer login.';
        } else if (errorMessage.includes('Password should be')) {
          errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
        } else if (errorMessage.includes('Invalid email')) {
          errorMessage = 'Email inválido. Verifique e tente novamente.';
        }
        
        Alert.alert('Erro no Cadastro', errorMessage);
      }
    } catch (error) {
      console.error('Erro no registro:', error);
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
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={globalStyles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={{
            fontSize: 36,
            fontWeight: 'bold',
            color: Colors.white,
            marginBottom: 12,
          }}>
            Cadastro
          </Text>
          <Text style={{
            fontSize: 18,
            color: Colors.white,
            opacity: 0.9,
          }}>
            Crie sua conta para continuar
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
          <TextInput
            style={globalStyles.input}
            placeholder="Nome completo"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            autoCorrect={false}
            placeholderTextColor="#9e9e9e"
            editable={!loading}
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor="#9e9e9e"
            editable={!loading}
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Senha (mínimo 6 caracteres)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor="#9e9e9e"
            editable={!loading}
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Confirmar senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor="#9e9e9e"
            editable={!loading}
          />

          <TouchableOpacity
            style={[
              globalStyles.primaryButton, 
              { marginTop: 10 },
              loading && { opacity: 0.7 }
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ActivityIndicator size="small" color={Colors.white} />
                <Text style={[globalStyles.primaryButtonText, { marginLeft: 10 }]}>
                  Criando conta...
                </Text>
              </View>
            ) : (
              <Text style={globalStyles.primaryButtonText}>Cadastrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{ alignItems: 'center', marginTop: 20 }}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={{
              color: Colors.primary,
              fontSize: 16,
              fontWeight: '500',
            }}>
              Já tem uma conta? Faça login
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};