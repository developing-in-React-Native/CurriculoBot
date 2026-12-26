import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../services/supabaseClient';
import { DatabaseService } from '../utils/database';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' && session?.user) {
        await handleUserSignIn(session.user);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
      
      setLoading(false);
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Erro ao verificar sessão:', error);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        await handleUserSignIn(session.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Erro ao verificar usuário:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSignIn = async (authUser) => {
    try {
      await ensureUserExists(authUser);
      const userData = await loadUserData(authUser.id);
      setUser(userData || authUser);
    } catch (error) {
      console.error('Erro ao processar sign-in:', error);
      setUser(authUser);
    }
  };

  const ensureUserExists = async (authUser) => {
    try {
      const existingUser = await DatabaseService.getUserById(authUser.id);
      
      if (!existingUser) {
        const nome = authUser.user_metadata?.nome || 
                    authUser.user_metadata?.name || 
                    authUser.user_metadata?.full_name ||
                    authUser.email?.split('@')[0] || 
                    'Usuário';

        await DatabaseService.createUser({
          id: authUser.id,
          email: authUser.email,
          nome: nome,
          password_hash: ''
        });
      }
    } catch (error) {
      console.error('Erro ao garantir que usuário existe:', error);
      // Não fazer throw aqui para não quebrar o app
    }
  };

  const loadUserData = async (userId) => {
    try {
      return await DatabaseService.getUserById(userId);
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      return null;
    }
  };

  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro geral ao fazer login:', error);
      return { success: false, message: 'Erro ao fazer login' };
    }
  };

  const register = async (nome, email, password) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nome: nome,
            name: nome,
            full_name: nome
          }
        }
      });

      if (authError) {
        return { success: false, message: authError.message };
      }

      if (!authData.user) {
        return { success: false, message: 'Erro ao criar usuário' };
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
      
      try {
        await ensureUserExists(authData.user);
      } catch (error) {
        console.error('Erro ao criar usuário na tabela (não crítico):', error);
      }

      if (!authData.session) {
        return { 
          success: true, 
          message: 'Usuário criado! Verifique seu email para ativar a conta.',
          needsEmailConfirmation: true 
        };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro geral ao cadastrar:', error);
      return { success: false, message: 'Erro ao cadastrar: ' + error.message };
    }
  };

  const logout = async () => {
    try {
      if (user?.id) {
        try {
          await DatabaseService.logActivity(user.id, 'logout');
        } catch (logError) {
          console.log('Erro ao salvar log de logout (não crítico):', logError.message);
        }
      }
      
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Erro ao fazer logout:', error);
      }
      
      setUser(null);
      return true;
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      setUser(null);
      return false;
    }
  };

  const updateUser = async (userData) => {
    try {
      if (!user?.id) {
        return { success: false, message: 'Usuário não encontrado' };
      }

      const updatedUser = await DatabaseService.updateUser(user.id, userData);
      setUser(updatedUser);
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar dados do usuário:', error);
      return { success: false, message: 'Erro ao atualizar dados' };
    }
  };

  const clearUserData = async () => {
    try {
      if (!user?.id) {
        return { success: false, message: 'Usuário não encontrado' };
      }

      const curriculos = await DatabaseService.getUserCurriculums(user.id);
      
      for (const curriculum of curriculos) {
        await DatabaseService.deleteCurriculum(curriculum.id);
      }

      await DatabaseService.clearChatbotState(user.id);

      await DatabaseService.logActivity(user.id, 'data_cleared', {
        timestamp: new Date().toISOString(),
        curriculos_removed: curriculos.length
      });

      return { 
        success: true, 
        message: `${curriculos.length} currículos removidos com sucesso` 
      };
    } catch (error) {
      console.error('Erro ao limpar dados do usuário:', error);
      return { success: false, message: 'Erro ao limpar dados' };
    }
  };

  const getCurrentUser = () => {
    return user;
  };

  const isAuthenticated = () => {
    return !!user;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      logout, 
      updateUser,
      clearUserData,
      getCurrentUser,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};