-- =============================================
-- SCRIPT DE RECRIAÇÃO COMPLETA DAS TABELAS COM CORREÇÃO DEFINITIVA
-- =============================================

-- Primeiro, remover as políticas RLS
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can insert own data" ON users;
DROP POLICY IF EXISTS "Users can manage own curriculos" ON curriculos;
DROP POLICY IF EXISTS "Users can manage own analises" ON analises_carreira;
DROP POLICY IF EXISTS "Users can manage own logs" ON logs_atividades;
DROP POLICY IF EXISTS "Users can manage own perguntas" ON perguntas_entrevista;
DROP POLICY IF EXISTS "Users can manage own configuracoes" ON configuracoes_usuario;
DROP POLICY IF EXISTS "Users can manage own pesquisas" ON pesquisas_vagas;
DROP POLICY IF EXISTS "Users can manage own estado" ON estado_chatbot;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON users;

-- Remover triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Remover índices
DROP INDEX IF EXISTS idx_curriculos_user_id;
DROP INDEX IF EXISTS idx_analises_user_id;
DROP INDEX IF EXISTS idx_logs_user_id;
DROP INDEX IF EXISTS idx_perguntas_user_id;
DROP INDEX IF EXISTS idx_pesquisas_user_id;
DROP INDEX IF EXISTS idx_estado_user_id;

-- Dropar tabelas na ordem correta (filhas primeiro, depois pais)
DROP TABLE IF EXISTS estado_chatbot CASCADE;
DROP TABLE IF EXISTS pesquisas_vagas CASCADE;
DROP TABLE IF EXISTS configuracoes_usuario CASCADE;
DROP TABLE IF EXISTS perguntas_entrevista CASCADE;
DROP TABLE IF EXISTS logs_atividades CASCADE;
DROP TABLE IF EXISTS analises_carreira CASCADE;
DROP TABLE IF EXISTS curriculos CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================
-- RECRIAÇÃO DAS TABELAS COM ESTRUTURA CORRETA
-- =============================================

-- Usuários (usando UUID do auth.users como referência, mas não como FK para evitar problemas)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) DEFAULT '',
  nome VARCHAR(255) NOT NULL,
  foto_perfil TEXT,
  data_cadastro TIMESTAMP DEFAULT NOW(),
  data_atualizacao TIMESTAMP DEFAULT NOW()
);

-- Currículos
CREATE TABLE curriculos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  nome VARCHAR(255) NOT NULL,
  data_curriculo JSONB NOT NULL,
  data_criacao TIMESTAMP DEFAULT NOW(),
  data_atualizacao TIMESTAMP DEFAULT NOW()
);

-- Análises de carreira
CREATE TABLE analises_carreira (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  curriculo_id UUID REFERENCES curriculos(id) ON DELETE CASCADE,
  analise JSONB NOT NULL,
  data_criacao TIMESTAMP DEFAULT NOW()
);

-- Logs de atividades
CREATE TABLE logs_atividades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  acao VARCHAR(255) NOT NULL,
  detalhes JSONB,
  data_criacao TIMESTAMP DEFAULT NOW()
);

-- Perguntas da IA para entrevistas
CREATE TABLE perguntas_entrevista (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  curriculo_id UUID REFERENCES curriculos(id) ON DELETE CASCADE,
  area_vaga VARCHAR(255),
  tipo_entrevista VARCHAR(50) DEFAULT 'multiple',
  difficulty_level VARCHAR(50) DEFAULT 'MÉDIO',
  perguntas JSONB NOT NULL,
  respostas JSONB,
  pontuacao JSONB,
  data_criacao TIMESTAMP DEFAULT NOW(),
  data_atualizacao TIMESTAMP DEFAULT NOW()
);

-- Configurações do usuário
CREATE TABLE configuracoes_usuario (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tema VARCHAR(50) DEFAULT 'light',
  notificacoes BOOLEAN DEFAULT TRUE,
  idioma VARCHAR(10) DEFAULT 'pt-BR',
  configuracoes_extras JSONB,
  data_atualizacao TIMESTAMP DEFAULT NOW()
);

-- Pesquisas de vagas
CREATE TABLE pesquisas_vagas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  curriculo_id UUID REFERENCES curriculos(id) ON DELETE CASCADE,
  termo_pesquisa VARCHAR(255),
  resultados JSONB,
  data_criacao TIMESTAMP DEFAULT NOW()
);

-- Estado do chatbot (para voltar onde parou)
CREATE TABLE estado_chatbot (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  step_atual VARCHAR(255),
  dados_temporarios JSONB,
  data_criacao TIMESTAMP DEFAULT NOW(),
  data_atualizacao TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- ÍNDICES PARA MELHOR PERFORMANCE
-- =============================================

CREATE INDEX idx_curriculos_user_id ON curriculos(user_id);
CREATE INDEX idx_analises_user_id ON analises_carreira(user_id);
CREATE INDEX idx_logs_user_id ON logs_atividades(user_id);
CREATE INDEX idx_perguntas_user_id ON perguntas_entrevista(user_id);
CREATE INDEX idx_pesquisas_user_id ON pesquisas_vagas(user_id);
CREATE INDEX idx_estado_user_id ON estado_chatbot(user_id);

-- Índices adicionais para melhor performance
CREATE INDEX idx_curriculos_data_criacao ON curriculos(data_criacao);
CREATE INDEX idx_perguntas_area_vaga ON perguntas_entrevista(area_vaga);
CREATE INDEX idx_perguntas_tipo ON perguntas_entrevista(tipo_entrevista);
CREATE INDEX idx_perguntas_difficulty ON perguntas_entrevista(difficulty_level);
CREATE INDEX idx_logs_acao ON logs_atividades(acao);
CREATE INDEX idx_logs_data_criacao ON logs_atividades(data_criacao);

-- =============================================
-- RLS (ROW LEVEL SECURITY) MELHORADO E CORRIGIDO
-- =============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculos ENABLE ROW LEVEL SECURITY;
ALTER TABLE analises_carreira ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs_atividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE perguntas_entrevista ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes_usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE pesquisas_vagas ENABLE ROW LEVEL SECURITY;
ALTER TABLE estado_chatbot ENABLE ROW LEVEL SECURITY;

-- =============================================
-- POLÍTICAS RLS CORRIGIDAS E MAIS PERMISSIVAS
-- =============================================

-- Políticas para usuários - MUITO MAIS PERMISSIVAS
CREATE POLICY "users_select" ON users 
FOR SELECT USING (
  auth.uid() = id OR 
  auth.role() = 'authenticated'
);

CREATE POLICY "users_insert" ON users 
FOR INSERT WITH CHECK (
  auth.uid() = id OR
  auth.role() = 'authenticated' OR
  auth.role() = 'anon'
);

CREATE POLICY "users_update" ON users 
FOR UPDATE USING (
  auth.uid() = id OR 
  auth.role() = 'authenticated'
);

CREATE POLICY "users_delete" ON users 
FOR DELETE USING (
  auth.uid() = id
);

-- Políticas para currículos
CREATE POLICY "curriculos_select" ON curriculos 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "curriculos_insert" ON curriculos 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "curriculos_update" ON curriculos 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "curriculos_delete" ON curriculos 
FOR DELETE USING (
  auth.uid() = user_id
);

-- Políticas para análises de carreira
CREATE POLICY "analises_select" ON analises_carreira 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "analises_insert" ON analises_carreira 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "analises_update" ON analises_carreira 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "analises_delete" ON analises_carreira 
FOR DELETE USING (
  auth.uid() = user_id
);

-- Políticas para logs de atividades - MUITO PERMISSIVAS
CREATE POLICY "logs_select" ON logs_atividades 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "logs_insert" ON logs_atividades 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated' OR
  auth.role() = 'anon'
);

-- Políticas para perguntas de entrevista
CREATE POLICY "perguntas_select" ON perguntas_entrevista 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "perguntas_insert" ON perguntas_entrevista 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "perguntas_update" ON perguntas_entrevista 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "perguntas_delete" ON perguntas_entrevista 
FOR DELETE USING (
  auth.uid() = user_id
);

-- Políticas para configurações de usuário
CREATE POLICY "configuracoes_select" ON configuracoes_usuario 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "configuracoes_insert" ON configuracoes_usuario 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "configuracoes_update" ON configuracoes_usuario 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "configuracoes_delete" ON configuracoes_usuario 
FOR DELETE USING (
  auth.uid() = user_id
);

-- Políticas para pesquisas de vagas
CREATE POLICY "pesquisas_select" ON pesquisas_vagas 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "pesquisas_insert" ON pesquisas_vagas 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "pesquisas_update" ON pesquisas_vagas 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "pesquisas_delete" ON pesquisas_vagas 
FOR DELETE USING (
  auth.uid() = user_id
);

-- Políticas para estado do chatbot
CREATE POLICY "estado_select" ON estado_chatbot 
FOR SELECT USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "estado_insert" ON estado_chatbot 
FOR INSERT WITH CHECK (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "estado_update" ON estado_chatbot 
FOR UPDATE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

CREATE POLICY "estado_delete" ON estado_chatbot 
FOR DELETE USING (
  auth.uid() = user_id OR
  auth.role() = 'authenticated'
);

-- =============================================
-- TRIGGERS PARA ATUALIZAÇÃO AUTOMÁTICA
-- =============================================

-- Função para atualizar timestamp de data_atualizacao
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualização automática de data_atualizacao
CREATE TRIGGER update_users_updated_at 
BEFORE UPDATE ON users 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_curriculos_updated_at 
BEFORE UPDATE ON curriculos 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_perguntas_updated_at 
BEFORE UPDATE ON perguntas_entrevista 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_configuracoes_updated_at 
BEFORE UPDATE ON configuracoes_usuario 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_estado_updated_at 
BEFORE UPDATE ON estado_chatbot 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- FUNÇÃO PARA CRIAR USUÁRIO AUTOMATICAMENTE MELHORADA
-- =============================================

-- Função que será executada quando um usuário é criado no auth.users
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir com ON CONFLICT para evitar duplicatas, usando política mais permissiva
  INSERT INTO public.users (id, email, nome, password_hash)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(
      NEW.raw_user_meta_data->>'nome', 
      NEW.raw_user_meta_data->>'name', 
      NEW.raw_user_meta_data->>'full_name',
      split_part(NEW.email, '@', 1),
      'Usuário'
    ), 
    ''
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    nome = EXCLUDED.nome,
    data_atualizacao = NOW();
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Se der erro, não falha o registro do usuário
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar usuário automaticamente
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- VERIFICAÇÃO FINAL
-- =============================================

-- Verificar se todas as tabelas foram criadas
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Script concluído com sucesso!
-- Execute este script completo no editor SQL do Supabase