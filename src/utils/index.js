import AsyncStorage from '@react-native-async-storage/async-storage';

export const getUniqueId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const getCurrentTime = () => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};

export const formatDate = (dateString) => {
  try {
    if (!dateString) return 'Data não disponível';
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  } catch (error) {
    console.error('Erro ao formatar data:', error);
    return 'Data inválida';
  }
};

export const salvarCurriculo = async (data, userId) => {
  try {
    const cvs = await AsyncStorage.getItem(`curriculos_${userId}`);
    const curriculos = cvs ? JSON.parse(cvs) : [];

    const novoCurriculo = {
      id: getUniqueId(),
      nome: `${data.informacoes_pessoais.nome || ''} ${data.informacoes_pessoais.sobrenome || ''}`.trim(),
      data: data,
      dataCriacao: new Date().toISOString()
    };

    curriculos.push(novoCurriculo);
    await AsyncStorage.setItem(`curriculos_${userId}`, JSON.stringify(curriculos));

    return novoCurriculo.id;
  } catch (error) {
    console.error('Erro ao salvar currículo:', error);
    throw error;
  }
};

export const processMessage = (message, currentStep, cvData) => {
  const data = cvData || { informacoes_pessoais: {} };

  switch (currentStep) {
    case 'boas_vindas':
      if (['oi', 'olá', 'ola', 'começar', 'iniciar'].includes(message.toLowerCase())) {
        return {
          response: "Olá! Eu sou o CurriculoBot. Como posso te chamar?",
          nextStep: 'nome',
          options: [],
          cvData: data
        };
      }
      return {
        response: "Olá! Digite 'começar' quando estiver pronto para iniciar.",
        nextStep: 'boas_vindas',
        options: ['Começar'],
        cvData: data
      };

    case 'nome':
      data.informacoes_pessoais.nome = message.trim();
      return {
        response: `Prazer em conhecê-lo, ${message.trim()}! Este é um chatbot simplificado. Em breve teremos mais funcionalidades.`,
        nextStep: 'finalizar',
        options: ['Finalizar'],
        cvData: data,
        isFinished: true
      };

    default:
      return {
        response: "Obrigado por usar o CurriculoBot!",
        nextStep: 'concluido',
        options: ['Iniciar Novo'],
        cvData: data
      };
  }
};