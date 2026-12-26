import { DatabaseService } from './database';

// Função para gerar IDs simples para uso interno (não UUID)
export const getUniqueId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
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
    console.log('=== SALVANDO CURRÍCULO ===');
    console.log('Dados recebidos:', {
      userId,
      nomeCompleto: `${data.informacoes_pessoais?.nome || ''} ${data.informacoes_pessoais?.sobrenome || ''}`.trim(),
      temInformacoesPessoais: !!data.informacoes_pessoais,
      temResumo: !!data.resumo_profissional,
      numFormacoes: data.formacoes_academicas?.length || 0,
      numExperiencias: data.experiencias?.length || 0
    });

    if (!userId) {
      throw new Error('UserId é obrigatório para salvar currículo');
    }

    if (!data.informacoes_pessoais?.nome) {
      throw new Error('Nome é obrigatório para salvar currículo');
    }

    const curriculumName = `${data.informacoes_pessoais.nome || ''} ${data.informacoes_pessoais.sobrenome || ''}`.trim() || 'Novo Currículo';
    
    console.log('Nome do currículo gerado:', curriculumName);
    
    const curriculum = await DatabaseService.saveCurriculum(userId, {
      nome: curriculumName,
      ...data
    });
    
    console.log('✓ Currículo salvo com ID:', curriculum.id);
    return curriculum.id;
  } catch (error) {
    console.error('=== ERRO NO SALVAR CURRÍCULO ===');
    console.error('Erro:', error.message);
    throw error;
  }
};

// Função para validar email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Função para validar telefone brasileiro
export const isValidPhone = (phone) => {
  const phoneRegex = /^(\(?[0-9]{2}\)?\s?)?[0-9]{4,5}-?[0-9]{4}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Função para formatar telefone
export const formatPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  } else if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

// Função principal para processar mensagens do chatbot
export const processMessage = (message, currentStep, cvData) => {
  const data = cvData || { 
    informacoes_pessoais: {},
    resumo_profissional: "",
    formacoes_academicas: [],
    cursos: [],
    projetos: [],
    experiencias: [],
    idiomas: [],
    template: 'moderno',
    downloadPreference: 'salvar'
  };

  const userMessage = message.trim();

  switch (currentStep) {
    case 'boas_vindas':
      if (['oi', 'olá', 'ola', 'começar', 'iniciar', 'sim', 'start', 'hello'].some(word => 
        userMessage.toLowerCase().includes(word))) {
        return {
          response: "🎉 Perfeito! Vamos criar seu currículo profissional passo a passo.\n\nPara começar, preciso saber algumas informações básicas sobre você.\n\nQual é o seu nome completo?",
          nextStep: 'nome',
          options: [],
          cvData: data
        };
      }
      return {
        response: "👋 Olá! Eu sou o CurriculoBot, seu assistente pessoal para criação de currículos profissionais.\n\nEstou aqui para te ajudar a criar um currículo incrível que vai destacar suas qualidades e experiências!\n\nDigite 'começar' quando estiver pronto para iniciar.",
        nextStep: 'boas_vindas',
        options: ['Começar', 'Iniciar'],
        cvData: data
      };

    case 'nome':
      if (userMessage.length < 2) {
        return {
          response: "Por favor, digite seu nome completo. Exemplo: 'João Silva' ou 'Maria Santos'",
          nextStep: 'nome',
          options: [],
          cvData: data
        };
      }
      
      // Separar nome e sobrenome
      const nomeCompleto = userMessage.split(' ');
      data.informacoes_pessoais.nome = nomeCompleto[0];
      data.informacoes_pessoais.sobrenome = nomeCompleto.slice(1).join(' ');
      
      console.log('Nome processado:', data.informacoes_pessoais.nome, data.informacoes_pessoais.sobrenome);
      
      return {
        response: `Prazer em conhecê-lo(a), ${data.informacoes_pessoais.nome}! 😊\n\nAgora preciso do seu email de contato profissional. Este será o principal meio de contato dos recrutadores.\n\nQual é seu email?`,
        nextStep: 'email',
        options: [],
        cvData: data
      };

    case 'email':
      if (!isValidEmail(userMessage)) {
        return {
          response: "Por favor, digite um email válido. Exemplo: 'joao.silva@email.com'",
          nextStep: 'email',
          options: [],
          cvData: data
        };
      }
      
      data.informacoes_pessoais.email = userMessage.toLowerCase();
      return {
        response: "📧 Email registrado com sucesso!\n\nAgora preciso do seu telefone para contato. Pode incluir WhatsApp se for o caso.\n\nQual é o seu telefone?",
        nextStep: 'telefone',
        options: [],
        cvData: data
      };

    case 'telefone':
      data.informacoes_pessoais.telefone = formatPhone(userMessage);
      return {
        response: "📱 Telefone registrado!\n\nEm qual cidade você mora atualmente? Isso é importante para vagas locais e informações sobre trabalho remoto.\n\nExemplo: 'São Paulo, SP' ou 'Rio de Janeiro, RJ'",
        nextStep: 'cidade',
        options: [],
        cvData: data
      };

    case 'cidade':
      data.informacoes_pessoais.cidade = userMessage;
      return {
        response: `📍 Perfeito! Agora vamos para uma parte muito importante: seu resumo profissional.\n\nEste é o primeiro texto que os recrutadores vão ler. Deve ser um resumo de 2-3 linhas sobre:\n• Sua área de atuação\n• Principais experiências\n• Objetivo profissional\n\nExemplo: "Desenvolvedor Front-end com 3 anos de experiência em React e JavaScript. Trabalhei em projetos de e-commerce e sistemas web. Busco oportunidades em empresas inovadoras."\n\nEscreva seu resumo profissional:`,
        nextStep: 'resumo',
        options: [],
        cvData: data
      };

    case 'resumo':
      if (userMessage.length < 50) {
        return {
          response: "Seu resumo está um pouco curto. Tente ser mais específico sobre sua experiência e objetivos. Conte-me mais sobre você:",
          nextStep: 'resumo',
          options: [],
          cvData: data
        };
      }
      
      data.resumo_profissional = userMessage;
      return {
        response: "✨ Excelente resumo! Agora vamos adicionar sua formação acadêmica.\n\nMe conte sobre sua principal formação. Inclua:\n• Nome do curso\n• Instituição\n• Ano de conclusão (ou previsão)\n\nExemplo: 'Bacharelado em Ciência da Computação - Universidade de São Paulo - 2020'",
        nextStep: 'formacao',
        options: [],
        cvData: data
      };

    case 'formacao':
      const formacaoTexto = userMessage;
      const formacaoObj = {
        id: getUniqueId(),
        curso: formacaoTexto,
        instituicao: '',
        ano: '',
        status: 'concluido',
        descricao: formacaoTexto
      };
      
      // Tentar extrair informações da string
      const anoMatch = formacaoTexto.match(/\d{4}/);
      if (anoMatch) {
        formacaoObj.ano = anoMatch[0];
      }
      
      data.formacoes_academicas.push(formacaoObj);
      
      return {
        response: "🎓 Formação adicionada com sucesso!\n\nVocê tem mais alguma formação para adicionar? (Cursos superiores, técnicos, pós-graduação, etc.)",
        nextStep: 'mais_formacao',
        options: ['Sim, tenho mais formações', 'Não, vamos para experiências'],
        cvData: data
      };

    case 'mais_formacao':
      if (userMessage.toLowerCase().includes('sim') || userMessage.toLowerCase().includes('tenho')) {
        return {
          response: "Qual é a próxima formação? (Siga o mesmo formato anterior)",
          nextStep: 'formacao',
          options: [],
          cvData: data
        };
      }
      return {
        response: "💼 Agora vamos para suas experiências profissionais!\n\nEsta é uma das partes mais importantes. Vamos começar com sua experiência mais recente ou atual.\n\nDescreva seguindo este formato:\n• Cargo/Função\n• Empresa\n• Período (Ex: Jan 2020 - Atual)\n• Principais responsabilidades\n\nExemplo: 'Desenvolvedor Full-Stack - Tech Solutions - Jan 2021 a Atual - Desenvolvimento de aplicações web, manutenção de sistemas, trabalho em equipe ágil'",
        nextStep: 'experiencia',
        options: [],
        cvData: data
      };

    case 'experiencia':
      const experienciaObj = {
        id: getUniqueId(),
        cargo: '',
        empresa: '',
        periodo: '',
        descricao: userMessage,
        responsabilidades: []
      };
      
      // Tentar extrair informações básicas
      const linhas = userMessage.split(/[-–—]/);
      if (linhas.length >= 2) {
        experienciaObj.cargo = linhas[0].trim();
        experienciaObj.empresa = linhas[1].trim();
        if (linhas.length >= 3) {
          experienciaObj.periodo = linhas[2].trim();
        }
      }
      
      data.experiencias.push(experienciaObj);
      
      return {
        response: "👔 Experiência adicionada!\n\nTem mais experiências profissionais para adicionar?",
        nextStep: 'mais_experiencia',
        options: ['Sim, tenho mais experiências', 'Não, vamos finalizar'],
        cvData: data
      };

    case 'mais_experiencia':
      if (userMessage.toLowerCase().includes('sim') || userMessage.toLowerCase().includes('tenho')) {
        return {
          response: "Descreva sua próxima experiência profissional:",
          nextStep: 'experiencia',
          options: [],
          cvData: data
        };
      }
      
      console.log('Finalizando processo, dados do currículo:', {
        nome: data.informacoes_pessoais.nome,
        sobrenome: data.informacoes_pessoais.sobrenome,
        email: data.informacoes_pessoais.email,
        formacoes: data.formacoes_academicas.length,
        experiencias: data.experiencias.length
      });
      
      return {
        response: `🎉 Parabéns! Seu currículo está quase pronto!\n\nResumo do que criamos:\n👤 Nome: ${data.informacoes_pessoais.nome} ${data.informacoes_pessoais.sobrenome}\n📧 Email: ${data.informacoes_pessoais.email}\n📱 Telefone: ${data.informacoes_pessoais.telefone}\n📍 Cidade: ${data.informacoes_pessoais.cidade}\n🎓 Formações: ${data.formacoes_academicas.length}\n💼 Experiências: ${data.experiencias.length}\n\nAgora vamos escolher o template visual do seu currículo:`,
        nextStep: 'escolher_template',
        options: ['Template Moderno', 'Template Clássico', 'Template Criativo'],
        cvData: data
      };

    case 'escolher_template':
      let templateEscolhido = 'moderno';
      let templateNome = 'Moderno';
      
      if (userMessage.toLowerCase().includes('clássico') || userMessage.toLowerCase().includes('classico')) {
        templateEscolhido = 'classico';
        templateNome = 'Clássico';
      } else if (userMessage.toLowerCase().includes('criativo')) {
        templateEscolhido = 'criativo';
        templateNome = 'Criativo';
      }
      
      data.template = templateEscolhido;
      
      return {
        response: `🎨 Template "${templateNome}" selecionado com sucesso!\n\nEste template é perfeito para destacar seu perfil profissional.\n\nAgora, como você gostaria de receber seu currículo?`,
        nextStep: 'escolher_download',
        options: ['📄 Download PDF', '📝 Download DOC', '💾 Salvar apenas no app'],
        cvData: data
      };

    case 'escolher_download':
      let downloadType = 'salvar';
      let downloadMessage = '';
      
      if (userMessage.toLowerCase().includes('pdf')) {
        downloadType = 'pdf';
        downloadMessage = 'Preparando download em PDF... Seu currículo será baixado em instantes! 📄';
      } else if (userMessage.toLowerCase().includes('doc')) {
        downloadType = 'doc';
        downloadMessage = 'Preparando download em DOC... Seu currículo será baixado em instantes! 📝';
      } else {
        downloadMessage = 'Currículo salvo com sucesso no aplicativo! Você pode baixá-lo a qualquer momento na seção "Meus Currículos". 💾';
      }
      
      data.downloadPreference = downloadType;
      
      console.log('Dados finais antes de marcar como concluído:', {
        informacoes_pessoais: data.informacoes_pessoais,
        resumo_profissional: data.resumo_profissional,
        formacoes_academicas: data.formacoes_academicas.length,
        experiencias: data.experiencias.length,
        template: data.template,
        downloadPreference: data.downloadPreference
      });
      
      return {
        response: `✅ ${downloadMessage}\n\n🎊 Parabéns! Seu currículo profissional foi criado com sucesso!\n\nVocê pode:\n• Visualizar e editar na seção "Meus Currículos"\n• Fazer análises com IA\n• Buscar vagas compatíveis\n• Preparar-se para entrevistas\n\nObrigado por usar o CurriculoBot! 🤖`,
        nextStep: 'finalizado',
        options: ['Ver meus currículos', 'Criar outro currículo', 'Ir para Dashboard'],
        cvData: data,
        isFinished: true
      };

    case 'finalizado':
      return {
        response: "Obrigado por usar o CurriculoBot! 🎉\n\nSeu currículo foi salvo com sucesso. Você pode acessá-lo a qualquer momento através do menu.\n\nDeseja fazer mais alguma coisa?",
        nextStep: 'concluido',
        options: ['Criar novo currículo', 'Ver meus currículos', 'Fazer análise de carreira'],
        cvData: data
      };

    default:
      return {
        response: "Obrigado por usar o CurriculoBot! Seu currículo foi salvo com sucesso. 🎉\n\nVocê pode encontrá-lo na seção 'Meus Currículos' do aplicativo.",
        nextStep: 'concluido',
        options: ['Criar novo currículo', 'Ver currículos', 'Análise de carreira'],
        cvData: data
      };
  }
};

// Função para processar opções avançadas do currículo
export const processAdvancedOptions = (message, currentStep, cvData) => {
  const data = cvData || {};
  
  switch (currentStep) {
    case 'adicionar_cursos':
      if (!data.cursos) data.cursos = [];
      data.cursos.push({
        id: getUniqueId(),
        nome: message.trim(),
        instituicao: '',
        ano: '',
        carga_horaria: ''
      });
      return {
        response: "Curso adicionado! Tem mais algum curso para adicionar?",
        nextStep: 'mais_cursos',
        options: ['Sim', 'Não'],
        cvData: data
      };
      
    case 'adicionar_idiomas':
      if (!data.idiomas) data.idiomas = [];
      data.idiomas.push({
        id: getUniqueId(),
        idioma: message.trim(),
        nivel: 'Intermediário'
      });
      return {
        response: "Idioma adicionado! Tem mais algum idioma para adicionar?",
        nextStep: 'mais_idiomas',
        options: ['Sim', 'Não'],
        cvData: data
      };
      
    case 'adicionar_projetos':
      if (!data.projetos) data.projetos = [];
      data.projetos.push({
        id: getUniqueId(),
        nome: message.trim(),
        descricao: message.trim(),
        tecnologias: [],
        link: ''
      });
      return {
        response: "Projeto adicionado! Tem mais algum projeto para adicionar?",
        nextStep: 'mais_projetos',
        options: ['Sim', 'Não'],
        cvData: data
      };
      
    default:
      return {
        response: "Opção não reconhecida. Tente novamente.",
        nextStep: currentStep,
        options: [],
        cvData: data
      };
  }
};

// Função para gerar preview do currículo
export const generateCurriculumPreview = (cvData) => {
  const data = cvData || {};
  const info = data.informacoes_pessoais || {};
  
  return `
📋 PREVIEW DO CURRÍCULO

👤 INFORMAÇÕES PESSOAIS
Nome: ${info.nome || ''} ${info.sobrenome || ''}
Email: ${info.email || ''}
Telefone: ${info.telefone || ''}
Cidade: ${info.cidade || ''}

📝 RESUMO PROFISSIONAL
${data.resumo_profissional || 'Não informado'}

🎓 FORMAÇÃO ACADÊMICA
${data.formacoes_academicas?.map(f => `• ${f.curso || f.descricao}`).join('\n') || 'Nenhuma formação adicionada'}

💼 EXPERIÊNCIA PROFISSIONAL
${data.experiencias?.map(e => `• ${e.cargo || 'Cargo'} - ${e.empresa || 'Empresa'}\n  ${e.descricao || ''}`).join('\n\n') || 'Nenhuma experiência adicionada'}

${data.cursos?.length ? `📚 CURSOS\n${data.cursos.map(c => `• ${c.nome}`).join('\n')}` : ''}

${data.idiomas?.length ? `🌐 IDIOMAS\n${data.idiomas.map(i => `• ${i.idioma} - ${i.nivel}`).join('\n')}` : ''}

${data.projetos?.length ? `🚀 PROJETOS\n${data.projetos.map(p => `• ${p.nome}`).join('\n')}` : ''}
  `;
};

// Função para validar se o currículo está completo
export const validateCurriculum = (cvData) => {
  const errors = [];
  const data = cvData || {};
  const info = data.informacoes_pessoais || {};
  
  if (!info.nome) errors.push('Nome é obrigatório');
  if (!info.email) errors.push('Email é obrigatório');
  if (!info.telefone) errors.push('Telefone é obrigatório');
  if (!data.resumo_profissional) errors.push('Resumo profissional é obrigatório');
  if (!data.formacoes_academicas?.length) errors.push('Pelo menos uma formação é obrigatória');
  if (!data.experiencias?.length) errors.push('Pelo menos uma experiência é obrigatória');
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
};

// Função para calcular score do currículo
export const calculateCurriculumScore = (cvData) => {
  const data = cvData || {};
  let score = 0;
  
  // Informações básicas (30 pontos)
  const info = data.informacoes_pessoais || {};
  if (info.nome) score += 5;
  if (info.email) score += 5;
  if (info.telefone) score += 5;
  if (info.cidade) score += 5;
  if (data.resumo_profissional && data.resumo_profissional.length > 50) score += 10;
  
  // Formação (20 pontos)
  if (data.formacoes_academicas?.length >= 1) score += 15;
  if (data.formacoes_academicas?.length >= 2) score += 5;
  
  // Experiências (30 pontos)
  if (data.experiencias?.length >= 1) score += 15;
  if (data.experiencias?.length >= 2) score += 10;
  if (data.experiencias?.length >= 3) score += 5;
  
  // Extras (20 pontos)
  if (data.cursos?.length) score += 5;
  if (data.idiomas?.length) score += 5;
  if (data.projetos?.length) score += 5;
  if (data.resumo_profissional && data.resumo_profissional.length > 100) score += 5;
  
  return Math.min(score, 100);
};