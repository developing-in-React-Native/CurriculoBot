import { supabase } from '../services/supabaseClient';

// Função para gerar UUID v4 válido (substitui crypto.randomUUID para React Native)
const generateValidUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Função para gerar IDs simples para uso interno (não UUID)
const generateSimpleId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export class DatabaseService {
  // Método para verificar se o cliente está configurado corretamente
  static async testConnection() {
    try {
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) {
        console.error('Erro de conexão Supabase:', error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Erro ao testar conexão:', error);
      return false;
    }
  }

  // ===================
  // USUÁRIOS
  // ===================

  static async createUser(userData) {
    try {
      console.log('=== CRIANDO USUÁRIO NA TABELA USERS ===');
      console.log('Dados do usuário:', {
        id: userData.id,
        email: userData.email,
        nome: userData.nome
      });
      
      // PRIMEIRA TENTATIVA: Verificar se já existe
      console.log('Tentativa 1: Verificando se usuário já existe');
      const existing = await this.getUserById(userData.id);
      if (existing) {
        console.log('✓ Usuário já existe, retornando dados existentes');
        return existing;
      }
      
      // SEGUNDA TENTATIVA: Insert direto
      console.log('Tentativa 2: Insert direto na tabela');
      try {
        const { data, error } = await supabase
          .from('users')
          .insert([{
            id: userData.id,
            email: userData.email,
            nome: userData.nome,
            password_hash: userData.password_hash || '',
            data_cadastro: new Date().toISOString(),
            data_atualizacao: new Date().toISOString()
          }])
          .select()
          .single();

        if (!error) {
          console.log('✓ Usuário criado com sucesso via insert direto');
          return data;
        } else {
          console.log('Insert direto falhou:', error.message);
          throw error;
        }
      } catch (insertError) {
        console.log('Erro no insert direto:', insertError.message);
        
        // TERCEIRA TENTATIVA: Upsert
        console.log('Tentativa 3: Upsert');
        try {
          const { data: upsertData, error: upsertError } = await supabase
            .from('users')
            .upsert({
              id: userData.id,
              email: userData.email,
              nome: userData.nome,
              password_hash: '',
              data_cadastro: new Date().toISOString(),
              data_atualizacao: new Date().toISOString()
            }, {
              onConflict: 'id',
              ignoreDuplicates: false
            })
            .select()
            .single();

          if (!upsertError) {
            console.log('✓ Usuário criado com sucesso via upsert');
            return upsertData;
          } else {
            console.log('Upsert falhou:', upsertError.message);
            throw upsertError;
          }
        } catch (upsertError) {
          console.log('Erro no upsert:', upsertError.message);
          throw upsertError;
        }
      }
      
    } catch (error) {
      console.error('=== ERRO GERAL AO CRIAR USUÁRIO ===');
      console.error('Erro:', error);
      throw error; // Re-lançar o erro em vez de silenciar
    }
  }

  static async getUserById(userId) {
    try {
      if (!userId) {
        console.log('getUserById: userId não fornecido');
        return null;
      }

      console.log('Buscando usuário por ID:', userId);
      
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar usuário:', error);
        return null;
      }

      if (data) {
        console.log('Usuário encontrado:', data.nome);
      } else {
        console.log('Usuário não encontrado na tabela users');
      }
      
      return data;
    } catch (error) {
      console.error('Erro ao buscar usuário por ID:', error);
      return null;
    }
  }

  static async getUserByEmail(email) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar usuário por email:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Erro ao buscar usuário por email:', error);
      return null;
    }
  }

  static async updateUser(userId, userData) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          ...userData,
          data_atualizacao: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar usuário:', error);
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  }

  static async deleteUser(userId) {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao deletar usuário:', error);
      throw error;
    }
  }

  // ===================
  // CURRÍCULOS
  // ===================

  static async saveCurriculum(userId, curriculumData) {
    try {
      console.log('=== SALVANDO CURRÍCULO ===');
      console.log('UserId:', userId);
      console.log('Nome do currículo:', curriculumData.nome);
      
      if (!userId) {
        throw new Error('UserId é obrigatório para salvar currículo');
      }

      // Verificação de autenticação
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        console.error('Erro ao verificar autenticação:', authError);
        throw new Error('Erro de autenticação: ' + authError.message);
      }
      
      if (!authUser) {
        throw new Error('Usuário não autenticado');
      }
      
      if (authUser.id !== userId) {
        console.error('IDs não conferem:', { authUserId: authUser.id, providedUserId: userId });
        throw new Error('ID de usuário não confere com usuário autenticado');
      }
      
      console.log('✓ Usuário autenticado e IDs conferem');

      // GARANTIR QUE USUÁRIO EXISTE - OBRIGATÓRIO
      console.log('Verificando se usuário existe na tabela users...');
      let existingUser = await this.getUserById(userId);
      
      if (!existingUser) {
        console.log('⚠️ Usuário não existe na tabela users, CRIANDO OBRIGATORIAMENTE...');
        
        try {
          existingUser = await this.createUser({
            id: userId,
            email: authUser.email,
            nome: authUser.user_metadata?.nome || 
                  authUser.user_metadata?.name || 
                  authUser.user_metadata?.full_name ||
                  authUser.email.split('@')[0] || 
                  'Usuário',
            password_hash: ''
          });
          
          console.log('✓ Usuário criado com sucesso na tabela users');
        } catch (createUserError) {
          console.error('ERRO CRÍTICO: Não foi possível criar usuário na tabela users:', createUserError);
          throw new Error('Não foi possível criar usuário necessário para salvar currículo: ' + createUserError.message);
        }
      } else {
        console.log('✓ Usuário encontrado na tabela users:', existingUser.nome);
      }

      // Verificar novamente se o usuário existe
      const finalUserCheck = await this.getUserById(userId);
      if (!finalUserCheck) {
        throw new Error('ERRO CRÍTICO: Usuário ainda não existe na tabela users após tentativa de criação');
      }

      console.log('✓ Usuário confirmado na tabela users, prosseguindo com salvamento do currículo...');

      // Preparar dados do currículo
      const curriculumToSave = {
        user_id: userId,
        nome: curriculumData.nome || 'Novo Currículo',
        data_curriculo: curriculumData,
        data_criacao: new Date().toISOString(),
        data_atualizacao: new Date().toISOString()
      };
      
      console.log('Inserindo currículo na tabela curriculos...');
      
      // Insert do currículo - deixar o banco gerar o UUID automaticamente
      const { data, error } = await supabase
        .from('curriculos')
        .insert([curriculumToSave])
        .select()
        .single();

      if (error) {
        console.error('Erro ao inserir currículo:', error);
        throw error;
      }

      console.log('✓ Currículo salvo com sucesso:', data.id);
      
      // Tentar salvar log (não crítico)
      try {
        await this.logActivity(userId, 'curriculum_created', {
          curriculum_id: data.id,
          curriculum_name: curriculumData.nome
        });
        console.log('✓ Log de atividade salvo');
      } catch (logError) {
        console.log('⚠️ Erro ao salvar log (não crítico):', logError.message);
      }
      
      return data;
    } catch (error) {
      console.error('=== ERRO AO SALVAR CURRÍCULO ===');
      console.error('Erro:', error.message);
      throw error;
    }
  }

  static async updateCurriculum(curriculumId, curriculumData) {
    try {
      const { data, error } = await supabase
        .from('curriculos')
        .update({
          nome: curriculumData.nome,
          data_curriculo: curriculumData,
          data_atualizacao: new Date().toISOString()
        })
        .eq('id', curriculumId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar currículo:', error);
      throw error;
    }
  }

  static async getUserCurriculums(userId) {
    try {
      console.log('Buscando currículos para userId:', userId);
      
      if (!userId) {
        console.log('UserId não fornecido');
        return [];
      }
      
      const isConnected = await this.testConnection();
      if (!isConnected) {
        console.log('Conexão com Supabase falhou, retornando array vazio');
        return [];
      }

      const { data, error } = await supabase
        .from('curriculos')
        .select('*')
        .eq('user_id', userId)
        .order('data_criacao', { ascending: false });

      if (error) {
        console.error('Erro ao buscar currículos:', error);
        return [];
      }
      
      console.log('Currículos encontrados:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar currículos:', error);
      return [];
    }
  }

  static async getCurriculumById(curriculumId) {
    try {
      const { data, error } = await supabase
        .from('curriculos')
        .select('*')
        .eq('id', curriculumId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar currículo por ID:', error);
      throw error;
    }
  }

  static async deleteCurriculum(curriculumId) {
    try {
      const { error } = await supabase
        .from('curriculos')
        .delete()
        .eq('id', curriculumId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao deletar currículo:', error);
      throw error;
    }
  }

  // ===================
  // ESTADO DO CHATBOT
  // ===================

  static async saveChatbotState(userId, step, data) {
    try {
      console.log('Salvando estado do chatbot para userId:', userId);
      
      if (!userId) {
        console.log('UserId não fornecido para estado do chatbot');
        return null;
      }

      const { data: result, error } = await supabase
        .from('estado_chatbot')
        .upsert({
          user_id: userId,
          step_atual: step,
          dados_temporarios: data,
          data_atualizacao: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar estado do chatbot:', error);
        return null;
      }

      console.log('Estado do chatbot salvo com sucesso');
      return result;
    } catch (error) {
      console.error('Erro ao salvar estado do chatbot:', error);
      return null;
    }
  }

  static async getChatbotState(userId) {
    try {
      console.log('Buscando estado do chatbot para usuário:', userId);
      
      if (!userId) {
        console.log('UserId não fornecido');
        return null;
      }

      const { data, error } = await supabase
        .from('estado_chatbot')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar estado do chatbot:', error);
        return null;
      }

      if (data) {
        console.log('Estado encontrado:', !!data);
      } else {
        console.log('Nenhum estado salvo encontrado para o usuário');
      }
      
      return data;
    } catch (error) {
      console.error('Erro ao buscar estado do chatbot (catch):', error);
      return null;
    }
  }

  static async clearChatbotState(userId) {
    try {
      const { error } = await supabase
        .from('estado_chatbot')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Erro ao limpar estado do chatbot:', error);
      } else {
        console.log('Estado do chatbot limpo com sucesso');
      }
    } catch (error) {
      console.error('Erro ao limpar estado do chatbot:', error);
    }
  }

  // ===================
  // LOGS DE ATIVIDADES
  // ===================

  static async logActivity(userId, action, details = {}) {
    try {
      if (!userId) {
        console.log('UserId não fornecido para log');
        return;
      }

      console.log('Tentando salvar log:', action, 'para userId:', userId);

      const { error } = await supabase
        .from('logs_atividades')
        .insert([{
          user_id: userId,
          acao: action,
          detalhes: details,
          data_criacao: new Date().toISOString()
        }]);

      if (error) {
        console.error('Erro ao salvar log:', error);
      } else {
        console.log('Log salvo com sucesso:', action);
      }
    } catch (error) {
      console.error('Erro ao salvar log (catch):', error);
    }
  }

  static async getUserLogs(userId, limit = 50) {
    try {
      const isConnected = await this.testConnection();
      if (!isConnected) {
        console.log('Conexão com Supabase falhou para logs');
        return [];
      }

      const { data, error } = await supabase
        .from('logs_atividades')
        .select('*')
        .eq('user_id', userId)
        .order('data_criacao', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Erro ao buscar logs do usuário:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar logs do usuário:', error);
      return [];
    }
  }

  // ===================
  // ANÁLISES DE CARREIRA
  // ===================

  static async saveCareerAnalysis(userId, curriculumId, analysis) {
    try {
      const { data, error } = await supabase
        .from('analises_carreira')
        .insert([{
          user_id: userId,
          curriculo_id: curriculumId,
          analise: analysis,
          data_criacao: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao salvar análise:', error);
      throw error;
    }
  }

  static async getUserAnalyses(userId) {
    try {
      const isConnected = await this.testConnection();
      if (!isConnected) {
        console.log('Conexão com Supabase falhou para análises');
        return [];
      }

      const { data, error } = await supabase
        .from('analises_carreira')
        .select(`
          *,
          curriculos!inner(nome)
        `)
        .eq('user_id', userId)
        .order('data_criacao', { ascending: false });

      if (error) {
        console.error('Erro ao buscar análises do usuário:', error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar análises do usuário:', error);
      return [];
    }
  }

  // ===================
  // CONFIGURAÇÕES DO USUÁRIO
  // ===================

  static async getUserSettings(userId) {
    try {
      const { data, error } = await supabase
        .from('configuracoes_usuario')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar configurações:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
      return null;
    }
  }

  static async updateUserSettings(userId, settings) {
    try {
      const existing = await this.getUserSettings(userId);

      if (existing) {
        const { data, error } = await supabase
          .from('configuracoes_usuario')
          .update({
            ...settings,
            data_atualizacao: new Date().toISOString()
          })
          .eq('user_id', userId)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('configuracoes_usuario')
          .insert([{
            user_id: userId,
            ...settings,
            data_atualizacao: new Date().toISOString()
          }])
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    } catch (error) {
      console.error('Erro ao atualizar configurações:', error);
      throw error;
    }
  }

  // ===================
  // PERGUNTAS DE ENTREVISTA
  // ===================

  static async saveInterviewResult(userId, interviewResult) {
    try {
      console.log('Salvando resultado da entrevista para usuário:', userId);
      
      // Preparar dados com fallback para caso as colunas não existam
      const baseData = {
        user_id: userId,
        curriculo_id: interviewResult.curriculum_id,
        perguntas: { 
          questions: interviewResult.questions || [],
          total: (interviewResult.questions || []).length 
        },
        respostas: (interviewResult.answers || []).map(answer => ({
          question: answer.question?.question || answer.question,
          answer: answer.answer,
          score: answer.analysis?.score || 70,
          feedback: answer.analysis?.feedback || '',
          category: answer.question?.category || 'Geral',
          timestamp: answer.timestamp || new Date().toISOString()
        })),
        pontuacao: {
          individual_scores: (interviewResult.answers || []).map(a => a.analysis?.score || 70),
          average_score: interviewResult.answers && interviewResult.answers.length > 0 ? 
            interviewResult.answers.reduce((sum, a) => sum + (a.analysis?.score || 70), 0) / interviewResult.answers.length : 70,
          total_questions: (interviewResult.questions || []).length,
          final_analysis: interviewResult.final_analysis || {},
          date: interviewResult.date || new Date().toISOString(),
          interview_type: interviewResult.interview_type || 'multiple',
          difficulty_level: interviewResult.difficulty_level || 'MÉDIO',
          job_area: interviewResult.job_area || ''
        },
        data_criacao: new Date().toISOString()
      };

      // Tentar com as novas colunas primeiro
      try {
        const dataWithNewColumns = {
          ...baseData,
          area_vaga: interviewResult.job_area || '',
          tipo_entrevista: interviewResult.interview_type || 'multiple',
          difficulty_level: interviewResult.difficulty_level || 'MÉDIO'
        };

        const { data, error } = await supabase
          .from('perguntas_entrevista')
          .insert([dataWithNewColumns])
          .select()
          .single();

        if (error) {
          if (error.message && error.message.includes('column')) {
            console.log('Colunas novas não existem, salvando com esquema antigo...');
            return await this.saveInterviewResultLegacy(baseData);
          }
          throw error;
        }
        
        console.log('Resultado da entrevista salvo com sucesso (novo esquema)');
        return data;
        
      } catch (columnError) {
        console.log('Erro com novas colunas, tentando esquema legado:', columnError.message);
        return await this.saveInterviewResultLegacy(baseData);
      }
      
    } catch (error) {
      console.error('Erro ao salvar resultado da entrevista:', error);
      throw error;
    }
  }

  // Método auxiliar para esquema legado
  static async saveInterviewResultLegacy(baseData) {
    try {
      const { data, error } = await supabase
        .from('perguntas_entrevista')
        .insert([baseData])
        .select()
        .single();

      if (error) throw error;
      
      console.log('Resultado da entrevista salvo com sucesso (esquema legado)');
      return data;
    } catch (error) {
      console.error('Erro ao salvar com esquema legado:', error);
      throw error;
    }
  }

  static async getUserInterviewSessions(userId) {
    try {
      const { data, error } = await supabase
        .from('perguntas_entrevista')
        .select(`
          *,
          curriculos!inner(nome)
        `)
        .eq('user_id', userId)
        .order('data_criacao', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar sessões de entrevista:', error);
      return [];
    }
  }

  // ===================
  // PESQUISAS DE VAGAS
  // ===================

  static async saveJobSearch(userId, searchParams, results) {
    try {
      const { data, error } = await supabase
        .from('pesquisas_vagas')
        .insert([{
          user_id: userId,
          termo_pesquisa: searchParams.termo || '',
          resultados: results,
          data_criacao: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao salvar pesquisa de vagas:', error);
      throw error;
    }
  }

  static async getUserJobSearches(userId) {
    try {
      const { data, error } = await supabase
        .from('pesquisas_vagas')
        .select('*')
        .eq('user_id', userId)
        .order('data_criacao', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar pesquisas de vagas:', error);
      return [];
    }
  }

  // ===================
  // FUNÇÕES UTILITÁRIAS
  // ===================

  static async getUserStats(userId) {
    try {
      const [curriculos, analises, logs, entrevistas] = await Promise.all([
        this.getUserCurriculums(userId),
        this.getUserAnalyses(userId),
        this.getUserLogs(userId, 10),
        this.getUserInterviewSessions(userId)
      ]);

      return {
        totalCurriculos: curriculos.length,
        totalAnalises: analises.length,
        totalEntrevistas: entrevistas.length,
        ultimaAtividade: logs[0]?.data_criacao || null,
        curriculos: curriculos.slice(0, 3),
        analises: analises.slice(0, 3),
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas do usuário:', error);
      return {
        totalCurriculos: 0,
        totalAnalises: 0,
        totalEntrevistas: 0,
        ultimaAtividade: null,
        curriculos: [],
        analises: [],
      };
    }
  }

  static async exportUserData(userId) {
    try {
      const [user, curriculos, analises, configuracoes, logs] = await Promise.all([
        this.getUserById(userId),
        this.getUserCurriculums(userId),
        this.getUserAnalyses(userId),
        this.getUserSettings(userId),
        this.getUserLogs(userId, 100)
      ]);

      return {
        user,
        curriculos,
        analises,
        configuracoes,
        logs,
        exportDate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Erro ao exportar dados do usuário:', error);
      throw error;
    }
  }
}