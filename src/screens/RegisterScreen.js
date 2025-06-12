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

  const handleRegister = async () => {
    if (!nome || !email || !password || !confirmPassword) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    setLoading(true);
    const result = await register(nome, email, password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Erro', result.message || 'Erro ao fazer cadastro.');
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
            placeholderTextColor="#9e9e9e"
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#9e9e9e"
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="#9e9e9e"
          />

          <TextInput
            style={globalStyles.input}
            placeholder="Confirmar senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholderTextColor="#9e9e9e"
          />

          <TouchableOpacity
            style={[globalStyles.primaryButton, { marginTop: 10 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={globalStyles.primaryButtonText}>Cadastrar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{ alignItems: 'center', marginTop: 20 }}
            onPress={() => navigation.goBack()}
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