const GEMINI_API_KEY = 'REMOVIDO_USE_O_ENV';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

// Contador de tentativas para rate limiting
let requestCount = 0;
let lastRequestTime = 0;

export class GeminiService {
  static async generateContent(prompt, config = {}) {
    try {
      // Rate limiting básico
      const now = Date.now();
      if (now - lastRequestTime < 1000) { // Esperar pelo menos 1 segundo entre requests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      lastRequestTime = Date.now();
      
      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: config.temperature || 0.7,
          topK: config.topK || 40,
          topP: config.topP || 0.95,
          maxOutputTokens: config.maxTokens || 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      };

      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini API Error ${response.status}:`, errorText);
        
        if (response.status === 503) {
          throw new Error('GEMINI_503_SERVICE_UNAVAILABLE');
        }
        if (response.status === 429) {
          throw new Error('GEMINI_429_RATE_LIMIT');
        }
        
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Resposta inválida da API');
      }

      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Erro ao chamar Gemini API:', error);
      throw error;
    }
  }

  // FUNÇÃO MELHORADA COM RETRY E FALLBACK ROBUSTO
  static async generateContentWithRetry(prompt, config = {}, retries = 3) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await this.generateContent(prompt, config);
      } catch (error) {
        console.log(`Tentativa ${attempt + 1} falhou:`, error.message);
        
        if (error.message === 'GEMINI_503_SERVICE_UNAVAILABLE' && attempt < retries) {
          const delay = Math.pow(2, attempt) * 3000; // Aumentar delay
          console.log(`Aguardando ${delay}ms antes da próxima tentativa...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        if (error.message === 'GEMINI_429_RATE_LIMIT' && attempt < retries) {
          const delay = Math.pow(2, attempt) * 8000; // Delay ainda maior para rate limit
          console.log(`Rate limit atingido, aguardando ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        if (attempt === retries) {
          console.error('Todas as tentativas falharam, lançando erro final');
          throw new Error('GEMINI_API_UNAVAILABLE');
        }
      }
    }
  }

  // FUNÇÃO MELHORADA: Gerar perguntas de entrevista com fallback robusto
  static async generateInterviewQuestions(curriculumData, jobArea = '', interviewType = 'multiple', totalQuestions = 12, difficultyLevel = 'MÉDIO', previousQuestions = []) {
    const area = jobArea || this.detectProfessionalArea(
      curriculumData?.experiencias || [], 
      curriculumData?.formacoes_academicas || []
    );

    const prompt = `
    Gere ${totalQuestions} perguntas de entrevista REALISTAS e ESPECÍFICAS para a área de ${area}.
    NÍVEL DE DIFICULDADE: ${difficultyLevel}
    
    CURRÍCULO: ${JSON.stringify(curriculumData, null, 2)}
    ÁREA: ${area}
    TIPO: ${interviewType}
    NÍVEL: ${difficultyLevel}

    ${interviewType === 'multiple' ? 
      'Para MÚLTIPLA ESCOLHA: Gere perguntas com 4 opções (A, B, C, D) onde apenas UMA está correta.' :
      'Para DISCURSIVA: Gere perguntas abertas que permitam respostas detalhadas.'
    }

    NÍVEL ${difficultyLevel}:
    ${difficultyLevel === 'INICIANTE' ? '- Perguntas básicas sobre conceitos fundamentais\n- Situações simples do dia a dia\n- Conhecimentos básicos da área' :
      difficultyLevel === 'MÉDIO' ? '- Situações práticas e análise de cenários\n- Conhecimento intermediário\n- Resolução de problemas comuns' :
      difficultyLevel === 'AVANÇADO' ? '- Problemas complexos e tomada de decisão\n- Conhecimento especializado\n- Situações de liderança' :
      '- Estratégia empresarial de alto nível\n- Decisões críticas de negócio\n- Visão estratégica e liderança executiva'}

    Retorne um JSON válido no formato:
    [
      {
        "question": "Pergunta específica e realista para nível ${difficultyLevel}",
        "category": "Conhecimento Técnico|Soft Skills|Experiência|Comunicação|Motivação",
        "difficulty": "${difficultyLevel}",
        "context": "Contexto ou cenário da pergunta (opcional)",
        "tip": "Dica sutil para o candidato",
        ${interviewType === 'multiple' ? `
        "options": [
          "Opção A - resposta incorreta mas plausível", 
          "Opção B - resposta correta e detalhada",
          "Opção C - resposta incorreta mas tentadora",
          "Opção D - resposta claramente incorreta"
        ],
        "correct_answer": "Opção B - resposta correta e detalhada",
        "explanation": "Explicação de por que a opção B está correta"` : ''}
      }
    ]

    IMPORTANTE:
    - Perguntas devem ser ESPECÍFICAS para ${area} e nível ${difficultyLevel}
    - Baseie-se nas experiências reais do currículo
    - Inclua perguntas comportamentais realistas para o nível
    - Para múltipla escolha: respostas devem ser plausíveis
    - Distribua as categorias: 3 Técnicas, 3 Comportamentais, 3 Experiência, 3 Comunicação/Motivação
    `;

    try {
      const response = await this.generateContentWithRetry(prompt, { temperature: 0.8, maxTokens: 4000 });
      return this.parseInterviewQuestions(response, area, interviewType, difficultyLevel);
    } catch (error) {
      console.error('Erro ao gerar perguntas de entrevista, usando fallback:', error);
      return this.getMockInterviewQuestions(area, interviewType, difficultyLevel);
    }
  }

  // FUNÇÃO MELHORADA: Parse das perguntas com melhor tratamento
  static parseInterviewQuestions(response, area, interviewType, difficultyLevel = 'MÉDIO') {
    try {
      if (!response || typeof response !== 'string') {
        console.log('Resposta inválida, usando mock para', difficultyLevel);
        return this.getMockInterviewQuestions(area, interviewType, difficultyLevel);
      }

      const cleanResponse = response.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
      
      const jsonMatch = cleanResponse.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          const questions = JSON.parse(jsonMatch[0]);
          
          const validQuestions = questions.filter(q => 
            q.question && 
            q.category &&
            (interviewType !== 'multiple' || (q.options && q.options.length >= 4))
          ).map(q => ({
            ...q,
            difficulty: q.difficulty || difficultyLevel
          }));

          if (validQuestions.length >= 8) {
            return validQuestions.slice(0, 12);
          }
        } catch (parseError) {
          console.error('Erro ao fazer parse do JSON:', parseError);
        }
      }
      
      return this.extractQuestionsFromText(cleanResponse, area, interviewType, difficultyLevel);
      
    } catch (error) {
      console.error('Erro ao fazer parse das perguntas:', error);
      return this.getMockInterviewQuestions(area, interviewType, difficultyLevel);
    }
  }

  // FUNÇÃO NOVA: Extrair perguntas do texto quando JSON falha
  static extractQuestionsFromText(text, area, interviewType, difficultyLevel) {
    try {
      const lines = text.split('\n').filter(line => line.trim());
      const questions = [];
      
      for (const line of lines) {
        if (line.includes('?') && line.length > 20 && line.length < 200) {
          const question = {
            question: line.trim(),
            category: this.categorizeQuestion(line),
            difficulty: difficultyLevel,
            context: '',
            tip: 'Seja específico e use exemplos concretos'
          };
          
          if (interviewType === 'multiple') {
            question.options = this.generateOptionsForQuestion(line, area, difficultyLevel);
            question.correct_answer = question.options[1];
            question.explanation = 'Resposta baseada em boas práticas da área';
          }
          
          questions.push(question);
          
          if (questions.length >= 12) break;
        }
      }
      
      return questions.length > 0 ? questions : this.getMockInterviewQuestions(area, interviewType, difficultyLevel);
    } catch (error) {
      console.error('Erro ao extrair perguntas do texto:', error);
      return this.getMockInterviewQuestions(area, interviewType, difficultyLevel);
    }
  }

  // FUNÇÃO NOVA: Categorizar pergunta automaticamente
  static categorizeQuestion(question) {
    const lowerQ = question.toLowerCase();
    
    if (lowerQ.includes('técnic') || lowerQ.includes('ferramenta') || lowerQ.includes('linguagem')) {
      return 'Conhecimento Técnico';
    }
    if (lowerQ.includes('equipe') || lowerQ.includes('liderança') || lowerQ.includes('conflito')) {
      return 'Soft Skills';
    }
    if (lowerQ.includes('experiência') || lowerQ.includes('projeto') || lowerQ.includes('trabalhou')) {
      return 'Experiência';
    }
    if (lowerQ.includes('motivação') || lowerQ.includes('objetivo') || lowerQ.includes('carreira')) {
      return 'Motivação';
    }
    return 'Comunicação';
  }

  // FUNÇÃO NOVA: Gerar opções para pergunta baseada no nível
  static generateOptionsForQuestion(question, area, difficultyLevel) {
    const templates = {
      'INICIANTE': {
        'Desenvolvimento de Software': [
          'Fazer sem planejamento',
          'Planejar, implementar e testar',
          'Copiar código da internet',
          'Pedir ajuda imediatamente'
        ],
        'Marketing': [
          'Seguir apenas intuição',
          'Pesquisar público-alvo e criar estratégia',
          'Copiar concorrentes',
          'Investir sem análise'
        ]
      },
      'MÉDIO': {
        'Desenvolvimento de Software': [
          'Implementar uma solução complexa sem planejamento',
          'Analisar os requisitos, planejar a arquitetura e implementar com testes',
          'Copiar código de projetos similares na internet',
          'Pedir para outro desenvolvedor resolver o problema'
        ],
        'Marketing': [
          'Focar apenas em métricas de vaidade',
          'Desenvolver estratégia baseada em dados e público-alvo',
          'Copiar campanhas de concorrentes',
          'Investir todo orçamento em uma única mídia'
        ]
      },
      'AVANÇADO': {
        'Desenvolvimento de Software': [
          'Escolher tecnologia pela popularidade',
          'Avaliar requisitos técnicos, escalabilidade e manutenibilidade',
          'Usar sempre a mesma stack',
          'Deixar a equipe decidir sem direcionamento'
        ],
        'Marketing': [
          'Manter estratégia atual sem mudanças',
          'Analisar dados, testar hipóteses e otimizar continuamente',
          'Seguir apenas tendências do mercado',
          'Focar apenas em vendas diretas'
        ]
      },
      'EXECUTIVO': {
        'Desenvolvimento de Software': [
          'Focar apenas em entregas rápidas',
          'Balancear inovação, qualidade e prazos estrategicamente',
          'Terceirizar todas as decisões técnicas',
          'Priorizar custo acima de tudo'
        ],
        'Marketing': [
          'Manter orçamento fixo sempre',
          'Alocar recursos baseado em ROI e objetivos estratégicos',
          'Investir apenas em canais tradicionais',
          'Seguir apenas dados históricos'
        ]
      }
    };
    
    const levelTemplates = templates[difficultyLevel] || templates['MÉDIO'];
    return levelTemplates[area] || levelTemplates['Desenvolvimento de Software'];
  }

  // FUNÇÃO MELHORADA: Perguntas mock mais realistas baseadas no nível
  static getMockInterviewQuestions(area, interviewType, difficultyLevel = 'MÉDIO') {
    const questionSets = {
      'Desenvolvimento de Software': {
        'INICIANTE': {
          multiple: [
            {
              question: "O que é HTML?",
              category: "Conhecimento Técnico",
              difficulty: "INICIANTE",
              context: "Conceito básico de desenvolvimento web",
              tip: "Pense na estrutura básica de páginas web",
              options: [
                "Uma linguagem de programação",
                "Uma linguagem de marcação para estruturar páginas web",
                "Um banco de dados",
                "Um sistema operacional"
              ],
              correct_answer: "Uma linguagem de marcação para estruturar páginas web",
              explanation: "HTML é a linguagem padrão para criar páginas web"
            },
            {
              question: "Por que você escolheu a área de tecnologia?",
              category: "Motivação",
              difficulty: "INICIANTE",
              context: "Pergunta motivacional básica",
              tip: "Seja honesto sobre sua paixão pela área",
              options: [
                "Apenas pelo salário alto",
                "Tenho interesse em resolver problemas e criar soluções",
                "Porque está na moda",
                "Por pressão da família"
              ],
              correct_answer: "Tenho interesse em resolver problemas e criar soluções",
              explanation: "Demonstra motivação genuína pela área"
            }
          ],
          discursive: [
            {
              question: "Conte-me sobre sua experiência com programação. Como começou?",
              category: "Experiência",
              difficulty: "INICIANTE",
              tip: "Fale sobre seus primeiros passos e aprendizados"
            },
            {
              question: "O que você faz quando não consegue resolver um problema no código?",
              category: "Soft Skills",
              difficulty: "INICIANTE",
              tip: "Demonstre sua abordagem para superar obstáculos"
            }
          ]
        },
        'MÉDIO': {
          multiple: [
            {
              question: "Como você abordaria um bug crítico em produção que está afetando usuários?",
              category: "Conhecimento Técnico",
              difficulty: "MÉDIO",
              context: "Cenário real de emergência em produção",
              tip: "Pense em priorização e processo estruturado",
              options: [
                "Fazer uma correção rápida direto em produção",
                "Investigar a causa, reproduzir em ambiente de teste, corrigir e deploar seguindo processo",
                "Reverter para versão anterior sem investigar",
                "Esperar até segunda-feira para resolver"
              ],
              correct_answer: "Investigar a causa, reproduzir em ambiente de teste, corrigir e deploar seguindo processo",
              explanation: "É importante seguir um processo estruturado mesmo em emergências"
            }
          ],
          discursive: [
            {
              question: "Conte-me sobre um projeto desafiador que você desenvolveu. Qual foi o problema e como você o resolveu?",
              category: "Experiência",
              difficulty: "MÉDIO",
              tip: "Use o método STAR: Situação, Tarefa, Ação, Resultado"
            }
          ]
        },
        'AVANÇADO': {
          multiple: [
            {
              question: "Como você escolheria a arquitetura para um sistema que precisa atender milhões de usuários simultâneos?",
              category: "Conhecimento Técnico",
              difficulty: "AVANÇADO",
              context: "Decisão arquitetural complexa",
              tip: "Considere escalabilidade, performance e manutenibilidade",
              options: [
                "Usar apenas um servidor mais potente",
                "Analisar padrões de uso, escolher arquitetura distribuída com load balancing e cache",
                "Copiar a arquitetura de uma empresa famosa",
                "Contratar mais desenvolvedores"
              ],
              correct_answer: "Analisar padrões de uso, escolher arquitetura distribuída com load balancing e cache",
              explanation: "Sistemas de alta escala requerem análise cuidadosa e arquitetura distribuída"
            }
          ],
          discursive: [
            {
              question: "Descreva como você lideraria uma migração de tecnologia crítica em um sistema legado usado por milhares de usuários.",
              category: "Experiência",
              difficulty: "AVANÇADO",
              tip: "Foque em planejamento, gestão de riscos e comunicação"
            }
          ]
        },
        'EXECUTIVO': {
          multiple: [
            {
              question: "Como você balancearia inovação tecnológica com estabilidade do produto em uma empresa em crescimento?",
              category: "Conhecimento Técnico",
              difficulty: "EXECUTIVO",
              context: "Decisão estratégica de alto nível",
              tip: "Pense em visão de negócio e gestão de riscos",
              options: [
                "Focar apenas em inovação",
                "Criar estratégia que balance experimentação controlada com manutenção da estabilidade",
                "Manter sempre a tecnologia atual",
                "Deixar cada equipe decidir individualmente"
              ],
              correct_answer: "Criar estratégia que balance experimentação controlada com manutenção da estabilidade",
              explanation: "Liderança executiva requer visão estratégica balanceada"
            }
          ],
          discursive: [
            {
              question: "Como você definiria a estratégia tecnológica de uma empresa para os próximos 5 anos, considerando transformação digital e competitividade?",
              category: "Experiência",
              difficulty: "EXECUTIVO",
              tip: "Demonstre visão estratégica e conhecimento de mercado"
            }
          ]
        }
      }
    };

    const areaQuestions = questionSets[area] || questionSets['Desenvolvimento de Software'];
    const levelQuestions = areaQuestions[difficultyLevel] || areaQuestions['MÉDIO'];
    const typeQuestions = levelQuestions[interviewType] || levelQuestions.multiple;
    
    const questions = [];
    while (questions.length < 12) {
      questions.push(...typeQuestions);
    }
    
    return questions.slice(0, 12);
  }

  // FUNÇÃO MELHORADA: Analisar resposta de entrevista com fallback robusto
  static async analyzeInterviewAnswer(question, answer, curriculumData, jobArea) {
    const prompt = `
    Analise esta resposta de entrevista de forma PROFISSIONAL e CONSTRUTIVA:

    PERGUNTA: ${typeof question === 'object' ? question.question : question}
    CATEGORIA: ${question.category || 'Geral'}
    NÍVEL: ${question.difficulty || 'MÉDIO'}
    ÁREA DA VAGA: ${jobArea}
    RESPOSTA DO CANDIDATO: ${answer}

    Retorne um JSON válido no formato:
    {
      "score": 85,
      "feedback": "Feedback específico e construtivo sobre a resposta",
      "strengths": ["Ponto forte 1", "Ponto forte 2"],
      "improvements": ["Área de melhoria 1", "Área de melhoria 2"],
      "suggestion": "Sugestão de como melhorar a resposta"
    }

    CRITÉRIOS DE AVALIAÇÃO:
    - Score de 0-100 (seja realista, não muito generoso)
    - Feedback específico e acionável
    - Considere a categoria da pergunta e nível de dificuldade
    - Compare com melhores práticas da área
    - Seja encorajador mas honesto
    `;

    try {
      const response = await this.generateContentWithRetry(prompt, { temperature: 0.3 });
      return this.parseAnalysisResponse(response, answer, question);
    } catch (error) {
      console.error('Erro ao analisar resposta, usando fallback:', error);
      return this.getMockAnalysis(answer, question);
    }
  }

  // FUNÇÃO NOVA: Parse da análise com fallback
  static parseAnalysisResponse(response, answer, question) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        
        if (analysis.score && analysis.feedback) {
          return {
            score: Math.max(0, Math.min(100, analysis.score)),
            feedback: analysis.feedback,
            strengths: analysis.strengths || [],
            improvements: analysis.improvements || [],
            suggestion: analysis.suggestion || ''
          };
        }
      }
      
      return this.getMockAnalysis(answer, question);
    } catch (error) {
      console.error('Erro ao fazer parse da análise:', error);
      return this.getMockAnalysis(answer, question);
    }
  }

  // FUNÇÃO MELHORADA: Análise mock baseada no nível da pergunta
  static getMockAnalysis(answer, question) {
    const wordCount = answer.split(' ').length;
    const hasExamples = answer.toLowerCase().includes('exemplo') || 
                       answer.toLowerCase().includes('vez que') ||
                       answer.toLowerCase().includes('quando') ||
                       answer.toLowerCase().includes('projeto');
    const hasStructure = answer.toLowerCase().includes('primeiro') ||
                        answer.toLowerCase().includes('segundo') ||
                        answer.toLowerCase().includes('então') ||
                        answer.toLowerCase().includes('por fim');
    
    const difficulty = question?.difficulty || 'MÉDIO';
    
    let baseScore = 60; // Score base
    
    // Ajustar score base conforme nível da pergunta
    if (difficulty === 'INICIANTE') baseScore = 70;
    if (difficulty === 'EXECUTIVO') baseScore = 50;
    
    let score = baseScore;
    if (wordCount > 30) score += 10;
    if (wordCount > 60) score += 5;
    if (hasExamples) score += 15;
    if (hasStructure) score += 10;
    if (wordCount > 100) score += 5;
    
    // Penalizar menos para níveis iniciantes
    if (difficulty === 'INICIANTE' && wordCount > 20) score += 5;
    if (difficulty === 'EXECUTIVO' && !hasExamples) score -= 10;
    
    const strengths = [];
    const improvements = [];
    
    if (hasExamples) strengths.push('Uso de exemplos concretos');
    if (hasStructure) strengths.push('Resposta bem estruturada');
    if (wordCount > 60) strengths.push('Resposta detalhada');
    
    if (wordCount < 30) improvements.push('Desenvolver mais a resposta');
    if (!hasExamples) improvements.push('Incluir exemplos específicos da sua experiência');
    if (!hasStructure && difficulty !== 'INICIANTE') improvements.push('Estruturar melhor a resposta');
    
    if (strengths.length === 0) strengths.push('Resposta clara e direta');
    if (improvements.length === 0) improvements.push('Continuar desenvolvendo habilidades de comunicação');
    
    const difficultyFeedback = {
      'INICIANTE': 'Para o nível iniciante, sua resposta demonstra conhecimento básico adequado.',
      'MÉDIO': 'Para o nível intermediário, sua resposta mostra experiência prática.',
      'AVANÇADO': 'Para o nível avançado, esperamos mais profundidade técnica e exemplos complexos.',
      'EXECUTIVO': 'Para o nível executivo, procuramos visão estratégica e liderança.'
    };
    
    return {
      score: Math.min(100, score),
      feedback: `${difficultyFeedback[difficulty] || ''} ${score >= 80 ? 'Excelente resposta!' : score >= 60 ? 'Boa resposta.' : 'Resposta que pode ser melhorada.'} ${hasExamples ? 'Bom uso de exemplos práticos.' : 'Considere adicionar exemplos específicos da sua experiência.'}`,
      strengths: strengths,
      improvements: improvements,
      suggestion: hasExamples ? 
        'Continue usando exemplos específicos e tente estruturar suas respostas com início, meio e fim.' :
        'Use o método STAR (Situação, Tarefa, Ação, Resultado) para estruturar suas respostas com exemplos.'
    };
  }

  // FUNÇÃO MELHORADA: Análise final da entrevista com fallback
  static async generateInterviewFinalAnalysis(allAnswers, curriculumData, jobArea) {
    const avgScore = allAnswers.reduce((sum, answer) => sum + (answer.analysis?.score || 70), 0) / allAnswers.length;
    
    const prompt = `
    Gere uma análise COMPLETA desta entrevista:

    DADOS DA ENTREVISTA:
    - Área da vaga: ${jobArea}
    - Total de perguntas: ${allAnswers.length}
    - Score médio: ${Math.round(avgScore)}
    - Scores individuais: ${allAnswers.map(a => a.analysis?.score || 70).join(', ')}

    Retorne um JSON válido com análise detalhada:
    {
      "overall_score": 85,
      "overall_feedback": "Análise geral da performance na entrevista",
      "strengths": [
        "Ponto forte específico 1",
        "Ponto forte específico 2",
        "Ponto forte específico 3"
      ],
      "improvement_areas": [
        "Área de melhoria específica 1",
        "Área de melhoria específica 2"
      ],
      "study_suggestions": [
        "Sugestão de estudo específica 1",
        "Sugestão de estudo específica 2"
      ],
      "next_steps": [
        "Próximo passo 1",
        "Próximo passo 2"
      ]
    }

    IMPORTANTE:
    - Seja específico e acionável
    - Base as sugestões na performance real (score médio: ${Math.round(avgScore)})
    - Seja encorajador mas realista
    `;

    try {
      const response = await this.generateContentWithRetry(prompt, { temperature: 0.4, maxTokens: 3000 });
      return this.parseFinalAnalysis(response, allAnswers);
    } catch (error) {
      console.error('Erro ao gerar análise final, usando fallback:', error);
      return this.getMockFinalAnalysis(allAnswers, jobArea);
    }
  }

  // FUNÇÃO NOVA: Parse da análise final
  static parseFinalAnalysis(response, allAnswers) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        
        if (analysis.overall_score && analysis.overall_feedback) {
          return analysis;
        }
      }
      
      return this.getMockFinalAnalysis(allAnswers);
    } catch (error) {
      console.error('Erro ao fazer parse da análise final:', error);
      return this.getMockFinalAnalysis(allAnswers);
    }
  }

  // FUNÇÃO NOVA: Análise final mock melhorada
  static getMockFinalAnalysis(allAnswers, jobArea = 'Tecnologia') {
    const avgScore = allAnswers.reduce((sum, answer) => sum + (answer.analysis?.score || 70), 0) / allAnswers.length;
    
    return {
      overall_score: Math.round(avgScore),
      overall_feedback: `Sua performance na entrevista foi ${avgScore >= 80 ? 'excelente' : avgScore >= 65 ? 'muito boa' : avgScore >= 50 ? 'adequada' : 'satisfatória'}. Você demonstrou conhecimento na área de ${jobArea} e respondeu às perguntas de forma ${avgScore >= 70 ? 'clara e estruturada' : 'adequada, mas pode melhorar a estruturação das respostas'}. Continue praticando para aprimorar ainda mais suas habilidades de entrevista.`,
      strengths: avgScore >= 70 ? [
        "Comunicação clara e objetiva",
        "Conhecimento técnico adequado para a área",
        "Uso de exemplos práticos nas respostas",
        "Boa compreensão dos conceitos fundamentais"
      ] : [
        "Conhecimento básico da área demonstrado",
        "Respostas diretas e honestas",
        "Boa disposição para aprender",
        "Participação ativa na entrevista"
      ],
      improvement_areas: avgScore >= 70 ? [
        "Desenvolver exemplos ainda mais específicos",
        "Aprofundar conhecimentos técnicos avançados",
        "Melhorar storytelling nas respostas comportamentais"
      ] : [
        "Desenvolver exemplos mais específicos nas respostas",
        "Aprofundar conhecimentos técnicos da área",
        "Melhorar estruturação das respostas comportamentais",
        "Praticar mais comunicação técnica",
        "Estudar cases de sucesso na área"
      ],
      study_suggestions: [
        "Praticar o método STAR para respostas comportamentais",
        `Estudar cases de sucesso na área de ${jobArea}`,
        "Desenvolver projetos práticos para demonstrar habilidades",
        "Praticar apresentações técnicas e comunicação",
        "Participar de comunidades da área para networking",
        "Fazer cursos online para aprofundar conhecimentos"
      ],
      next_steps: [
        "Revisar e otimizar o currículo baseado nos insights da entrevista",
        "Praticar mais entrevistas focando nas áreas de melhoria identificadas",
        "Buscar vagas compatíveis com o perfil atual",
        "Continuar estudando e se desenvolvendo na área escolhida",
        "Participar de eventos e meetups para expandir network"
      ]
    };
  }

  // Manter outras funções existentes (extractCurriculumFromImage, analyzeCareer, etc.)
  static async extractCurriculumFromImage(imageData) {
    try {
      let base64Image = imageData.base64;
      if (!base64Image && imageData.uri) {
        try {
          const response = await fetch(imageData.uri);
          const blob = await response.blob();
          base64Image = await this.blobToBase64(blob);
        } catch (fetchError) {
          console.error('Erro ao buscar imagem:', fetchError);
          throw new Error('Não foi possível processar a imagem');
        }
      }

      if (!base64Image) {
        throw new Error('Não foi possível obter dados da imagem');
      }

      const prompt = `
      Analise esta imagem de currículo e extraia todas as informações em formato JSON estruturado.

      Retorne APENAS um JSON válido no seguinte formato:
      {
        "informacoes_pessoais": {
          "nome": "Nome extraído",
          "sobrenome": "Sobrenome extraído", 
          "email": "email@exemplo.com",
          "telefone": "telefone extraído",
          "cidade": "cidade extraída"
        },
        "resumo_profissional": "resumo ou objetivo profissional extraído",
        "formacoes_academicas": [
          {
            "id": "1",
            "curso": "Nome do curso",
            "instituicao": "Nome da instituição",
            "ano": "Ano de conclusão",
            "status": "concluido",
            "descricao": "Descrição completa"
          }
        ],
        "experiencias": [
          {
            "id": "1",
            "cargo": "Cargo/Função",
            "empresa": "Nome da empresa",
            "periodo": "Período trabalhado",
            "descricao": "Descrição das responsabilidades",
            "responsabilidades": []
          }
        ],
        "cursos": [
          {
            "id": "1",
            "nome": "Nome do curso",
            "instituicao": "Instituição",
            "ano": "Ano"
          }
        ],
        "idiomas": [
          {
            "id": "1",
            "idioma": "Nome do idioma",
            "nivel": "Nível de proficiência"
          }
        ],
        "projetos": [
          {
            "id": "1",
            "nome": "Nome do projeto",
            "descricao": "Descrição do projeto"
          }
        ]
      }

      IMPORTANTE:
      - Extraia TODAS as informações visíveis na imagem
      - Se não conseguir ler algum campo, deixe vazio ""
      - Mantenha a estrutura JSON exata
      - Não adicione comentários ou texto extra
      - IDs devem ser strings únicas
      `;

      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: prompt
              },
              {
                inline_data: {
                  mime_type: "image/jpeg",
                  data: base64Image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          topK: 32,
          topP: 0.8,
          maxOutputTokens: 4096,
        }
      };

      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Resposta inválida da API');
      }

      const extractedText = data.candidates[0].content.parts[0].text;
      
      const jsonMatch = extractedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsedData = JSON.parse(jsonMatch[0]);
          return this.validateAndCleanExtractedData(parsedData);
        } catch (parseError) {
          console.error('Erro ao fazer parse do JSON extraído:', parseError);
          throw new Error('Não foi possível processar os dados extraídos da imagem');
        }
      }
      
      throw new Error('Não foi possível extrair dados estruturados da imagem');

    } catch (error) {
      console.error('Erro ao extrair currículo da imagem:', error);
      throw error;
    }
  }

  static validateAndCleanExtractedData(data) {
    const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);
    
    const cleanData = {
      informacoes_pessoais: {
        nome: (data.informacoes_pessoais?.nome || '').toString().trim(),
        sobrenome: (data.informacoes_pessoais?.sobrenome || '').toString().trim(),
        email: (data.informacoes_pessoais?.email || '').toString().trim(),
        telefone: (data.informacoes_pessoais?.telefone || '').toString().trim(),
        cidade: (data.informacoes_pessoais?.cidade || '').toString().trim()
      },
      resumo_profissional: (data.resumo_profissional || '').toString().trim(),
      formacoes_academicas: Array.isArray(data.formacoes_academicas) 
        ? data.formacoes_academicas.map(f => ({
            id: f.id || generateId(),
            curso: (f.curso || '').toString().trim(),
            instituicao: (f.instituicao || '').toString().trim(),
            ano: (f.ano || '').toString().trim(),
            status: (f.status || 'concluido').toString().trim(),
            descricao: (f.descricao || f.curso || '').toString().trim()
          }))
        : [],
      experiencias: Array.isArray(data.experiencias)
        ? data.experiencias.map(e => ({
            id: e.id || generateId(),
            cargo: (e.cargo || '').toString().trim(),
            empresa: (e.empresa || '').toString().trim(),
            periodo: (e.periodo || '').toString().trim(),
            descricao: (e.descricao || '').toString().trim(),
            responsabilidades: Array.isArray(e.responsabilidades) ? e.responsabilidades : []
          }))
        : [],
      cursos: Array.isArray(data.cursos)
        ? data.cursos.map(c => ({
            id: c.id || generateId(),
            nome: (c.nome || '').toString().trim(),
            instituicao: (c.instituicao || '').toString().trim(),
            ano: (c.ano || '').toString().trim()
          }))
        : [],
      idiomas: Array.isArray(data.idiomas)
        ? data.idiomas.map(i => ({
            id: i.id || generateId(),
            idioma: (i.idioma || '').toString().trim(),
            nivel: (i.nivel || 'Intermediário').toString().trim()
          }))
        : [],
      projetos: Array.isArray(data.projetos)
        ? data.projetos.map(p => ({
            id: p.id || generateId(),
            nome: (p.nome || '').toString().trim(),
            descricao: (p.descricao || '').toString().trim()
          }))
        : []
    };

    return cleanData;
  }

  static async blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result.split(',')[1];
          resolve(base64String);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      } catch (error) {
        reject(error);
      }
    });
  }

  static async analyzeCareer(curriculumData) {
    const prompt = `
    Faça uma análise completa de carreira baseada no currículo fornecido.
    
    Currículo: ${JSON.stringify(curriculumData)}
    
    Inclua:
    
    ## PONTOS FORTES
    - Liste os principais pontos fortes do perfil profissional
    
    ## ÁREAS DE MELHORIA
    - Identifique áreas que podem ser desenvolvidas
    
    ## OPORTUNIDADES DE CRESCIMENTO
    - Sugira caminhos de evolução na carreira
    
    ## RECOMENDAÇÕES ESPECÍFICAS
    - Dê conselhos práticos e acionáveis
    
    ## ANÁLISE DE COMPETÊNCIAS
    - Avalie as habilidades técnicas e comportamentais
    
    ## PRÓXIMOS PASSOS
    - Sugira ações concretas para os próximos 6-12 meses
    
    Seja detalhado, profissional e construtivo. Use formatação markdown para melhor organização.
    `;

    try {
      return await this.generateContentWithRetry(prompt);
    } catch (error) {
      console.error('Erro ao analisar carreira:', error);
      throw error;
    }
  }

  static async analyzeCurriculum(curriculumData) {
    const prompt = `
    Analise este currículo e forneça feedback detalhado sobre como melhorá-lo:

    CURRÍCULO:
    ${JSON.stringify(curriculumData, null, 2)}

    Forneça uma análise completa incluindo:
    
    ## ESTRUTURA E ORGANIZAÇÃO
    - Avalie a organização das informações
    - Comente sobre a clareza e fluxo
    
    ## CONTEÚDO E CLAREZA
    - Analise a qualidade das descrições
    - Verifique se as informações são claras e objetivas
    
    ## PONTOS FORTES
    - Destaque os aspectos mais positivos do currículo
    
    ## PONTOS A MELHORAR
    - Identifique áreas que precisam de atenção
    
    ## SUGESTÕES ESPECÍFICAS DE MELHORIA
    - Dê recomendações práticas e detalhadas
    
    ## NOTA GERAL
    - Atribua uma nota de 1 a 10 e justifique
    
    Responda em português brasileiro com feedback construtivo e específico.
    Use formatação markdown para melhor organização.
    `;

    try {
      return await this.generateContentWithRetry(prompt);
    } catch (error) {
      console.error('Erro ao analisar currículo:', error);
      throw error;
    }
  }

  static async searchJobs(curriculumData, location = 'Brasil') {
    try {
      const experiencias = curriculumData?.experiencias || [];
      const formacoes = curriculumData?.formacoes_academicas || [];
      const area = this.detectProfessionalArea(experiencias, formacoes);

      console.log('Buscando vagas com Gemini para área:', area);

      const prompt = `
      IMPORTANTE: Retorne APENAS vagas REAIS e atuais disponíveis no mercado brasileiro.
      
      Com base neste perfil profissional, busque 5 vagas REAIS de emprego:

      ÁREA DETECTADA: ${area}
      LOCALIZAÇÃO: ${location}
      
      PERFIL DO CANDIDATO:
      ${JSON.stringify({ experiencias, formacoes }, null, 2)}

      Retorne um JSON válido com vagas REAIS no formato:
      {
        "vagas": [
          {
            "titulo": "Título REAL da vaga",
            "empresa": "Nome REAL da empresa (ex: iFood, Nubank, Stone, Magazine Luiza)",
            "localizacao": "Cidade real, Estado",
            "salario": "Faixa salarial REALISTA para ${area} no Brasil",
            "modalidade": "Presencial/Remoto/Híbrido",
            "nivel": "Junior/Pleno/Senior baseado no perfil",
            "descricao": "Descrição REALISTA da vaga",
            "requisitos": ["Requisito técnico 1", "Requisito 2", "Requisito 3"],
            "tecnologias": ["Tecnologia 1", "Tecnologia 2", "Tecnologia 3"],
            "beneficios": ["Benefício real 1", "Benefício 2"],
            "link": "URL REAL do LinkedIn Jobs, Indeed ou Glassdoor",
            "compatibilidade": 85,
            "dataPublicacao": "2024-12-15",
            "tipo": "CLT/PJ"
          }
        ]
      }

      DIRETRIZES OBRIGATÓRIAS:
      - Use empresas REAIS como iFood, Nubank, Stone, Magazine Luiza, Mercado Livre, Spotify, etc.
      - Salários REALISTAS para o mercado brasileiro em ${area}
      - Links devem ser do LinkedIn Jobs, Indeed ou Glassdoor
      - Requisitos técnicos específicos e atuais para ${area}
      - Compatibilidade baseada no perfil real do candidato
      `;

      const response = await this.generateContentWithRetry(prompt, { 
        temperature: 0.3, 
        maxTokens: 4000 
      }, 2); // Apenas 2 tentativas para não demorar muito

      return this.parseJobSearchResponse(response, area);
    } catch (error) {
      console.error('Gemini indisponível para busca de vagas:', error);
      throw new Error('GEMINI_UNAVAILABLE');
    }
  }

  static detectProfessionalArea(experiencias, formacoes) {
    try {
      const experienciasArray = Array.isArray(experiencias) ? experiencias : [];
      const formacoesArray = Array.isArray(formacoes) ? formacoes : [];
      
      const experienciasTexto = experienciasArray
        .map(e => {
          const cargo = e?.cargo || '';
          const descricao = e?.descricao || '';
          return `${cargo} ${descricao}`;
        })
        .join(' ');
      
      const formacoesTexto = formacoesArray
        .map(f => f?.curso || f?.descricao || '')
        .join(' ');
      
      const textoCompleto = `${experienciasTexto} ${formacoesTexto}`.toLowerCase();
      
      if (!textoCompleto || textoCompleto.trim().length === 0) {
        return 'Geral';
      }
      
      if (textoCompleto.includes('desenvolv') || textoCompleto.includes('program') || textoCompleto.includes('software')) {
        return 'Desenvolvimento de Software';
      }
      if (textoCompleto.includes('marketing') || textoCompleto.includes('publicidade')) {
        return 'Marketing';
      }
      if (textoCompleto.includes('vendas') || textoCompleto.includes('comercial')) {
        return 'Vendas';
      }
      if (textoCompleto.includes('recursos humanos') || textoCompleto.includes('rh')) {
        return 'Recursos Humanos';
      }
      if (textoCompleto.includes('finan') || textoCompleto.includes('contab')) {
        return 'Financeiro';
      }
      if (textoCompleto.includes('design') || textoCompleto.includes('ui') || textoCompleto.includes('ux')) {
        return 'Design';
      }
      
      return 'Geral';
    } catch (error) {
      console.error('Erro ao detectar área profissional:', error);
      return 'Geral';
    }
  }

  static parseJobSearchResponse(response, area) {
    try {
      if (!response || typeof response !== 'string') {
        console.log('Resposta inválida, usando dados mock');
        return this.getMockJobsData(area);
      }

      const cleanResponse = response.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
      
      let jsonData = null;
      
      const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const cleanJson = jsonMatch[0]
            .replace(/\n\s*\n/g, '\n')
            .replace(/,\s*}/g, '}')
            .replace(/,\s*]/g, ']');
          
          jsonData = JSON.parse(cleanJson);
        } catch (e) {
          console.log('Falha na estratégia 1, tentando estratégia 2');
        }
      }
      
      if (!jsonData) {
        const arrayMatch = cleanResponse.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
          try {
            const vagas = JSON.parse(arrayMatch[0]);
            jsonData = { vagas: vagas };
          } catch (e) {
            console.log('Falha na estratégia 2, usando dados mock');
          }
        }
      }
      
      if (!jsonData) {
        jsonData = this.extractJobsFromText(cleanResponse, area);
      }
      
      if (jsonData && jsonData.vagas && Array.isArray(jsonData.vagas) && jsonData.vagas.length > 0) {
        jsonData.vagas = jsonData.vagas.map(vaga => ({
          titulo: vaga.titulo || 'Vaga não especificada',
          empresa: vaga.empresa || 'Empresa não informada',
          localizacao: vaga.localizacao || 'Brasil',
          salario: vaga.salario || 'A combinar',
          modalidade: vaga.modalidade || 'Presencial',
          nivel: vaga.nivel || 'Pleno',
          descricao: vaga.descricao || 'Descrição não disponível',
          requisitos: Array.isArray(vaga.requisitos) ? vaga.requisitos : [],
          tecnologias: Array.isArray(vaga.tecnologias) ? vaga.tecnologias : [],
          beneficios: Array.isArray(vaga.beneficios) ? vaga.beneficios : [],
          link: vaga.link || 'https://linkedin.com/jobs',
          compatibilidade: vaga.compatibilidade || 70,
          dataPublicacao: vaga.dataPublicacao || new Date().toISOString().split('T')[0],
          tipo: vaga.tipo || 'CLT'
        }));
        
        return jsonData;
      }
      
    } catch (parseError) {
      console.error('Erro ao fazer parse do JSON de vagas:', parseError);
    }
    
    console.log('Usando dados mock para área:', area);
    return this.getMockJobsData(area);
  }

  static extractJobsFromText(text, area) {
    try {
      if (!text || typeof text !== 'string') {
        return this.getMockJobsData(area);
      }

      const lines = text.split('\n').filter(line => line && line.trim());
      const vagas = [];
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.length > 10 && (
          line.includes('Desenvolv') || 
          line.includes('Analista') || 
          line.includes('Coordenador') ||
          line.includes('Gerente') ||
          line.includes('Especialista')
        )) {
          vagas.push({
            titulo: line,
            empresa: 'Empresa Parceira',
            localizacao: 'Brasil',
            salario: 'A combinar',
            modalidade: 'Presencial',
            nivel: 'Pleno',
            descricao: 'Vaga identificada automaticamente',
            requisitos: [],
            tecnologias: [],
            beneficios: [],
            link: 'https://linkedin.com/jobs',
            compatibilidade: 75,
            dataPublicacao: new Date().toISOString().split('T')[0],
            tipo: 'CLT'
          });
        }
      }
      
      return {
        vagas: vagas.slice(0, 5),
        estatisticas: {
          totalVagas: vagas.length,
          mediaCompatibilidade: 75,
          areasRecomendadas: [area]
        },
        dicas: [
          'Mantenha seu LinkedIn atualizado',
          'Prepare-se para entrevistas técnicas'
        ]
      };
    } catch (error) {
      console.error('Erro ao extrair vagas do texto:', error);
      return this.getMockJobsData(area);
    }
  }

  static getMockJobsData(area) {
    const jobsDatabase = {
      'Desenvolvimento de Software': [
        {
          titulo: 'Desenvolvedor Full Stack Senior',
          empresa: 'iFood',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 12.000 - R$ 18.000',
          modalidade: 'Híbrido',
          nivel: 'Senior',
          descricao: 'Desenvolvimento de aplicações web e mobile para plataforma de delivery. Trabalhar com tecnologias modernas em ambiente ágil.',
          requisitos: ['React.js', 'Node.js', 'TypeScript', '5+ anos experiência'],
          tecnologias: ['React', 'Node.js', 'TypeScript', 'AWS', 'MongoDB'],
          beneficios: ['Vale refeição', 'Plano de saúde', 'Home office'],
          link: 'https://www.linkedin.com/jobs/view/ifood-dev-fullstack',
          compatibilidade: 92,
          dataPublicacao: '2024-12-15',
          tipo: 'CLT'
        },
        {
          titulo: 'Desenvolvedor React Native',
          empresa: 'Nubank',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 15.000 - R$ 22.000',
          modalidade: 'Remoto',
          nivel: 'Pleno',
          descricao: 'Desenvolvimento de aplicativo mobile para milhões de usuários. Trabalhar em squad multidisciplinar.',
          requisitos: ['React Native', 'JavaScript', 'Redux', '3+ anos mobile'],
          tecnologias: ['React Native', 'Redux', 'GraphQL', 'Jest'],
          beneficios: ['Auxílio home office', 'Plano de saúde premium', 'Stock options'],
          link: 'https://www.linkedin.com/jobs/view/nubank-react-native',
          compatibilidade: 88,
          dataPublicacao: '2024-12-14',
          tipo: 'CLT'
        },
        {
          titulo: 'Engenheiro de Software',
          empresa: 'Google Brasil',
          localizacao: 'Belo Horizonte, MG',
          salario: 'R$ 18.000 - R$ 28.000',
          modalidade: 'Híbrido',
          nivel: 'Senior',
          descricao: 'Desenvolvimento de sistemas distribuídos e soluções escaláveis para produtos Google.',
          requisitos: ['Java', 'Python', 'Sistemas distribuídos', '6+ anos'],
          tecnologias: ['Java', 'Python', 'Kubernetes', 'GCP'],
          beneficios: ['Seguro saúde', 'Auxílio educação', 'Stock options'],
          link: 'https://www.linkedin.com/jobs/view/google-software-engineer',
          compatibilidade: 95,
          dataPublicacao: '2024-12-13',
          tipo: 'CLT'
        }
      ],
      'Marketing': [
        {
          titulo: 'Analista de Marketing Digital Senior',
          empresa: 'Magazine Luiza',
          localizacao: 'São Paulo, SP',
          salario: 'R$ 8.000 - R$ 12.000',
          modalidade: 'Híbrido',
          nivel: 'Senior',
          descricao: 'Gestão de campanhas digitais, análise de métricas e otimização de conversão.',
          requisitos: ['Google Ads', 'Facebook Ads', 'Analytics', '4+ anos experiência'],
          tecnologias: ['Google Ads', 'Facebook Ads', 'Google Analytics', 'Hotjar'],
          beneficios: ['Vale refeição', 'Plano de saúde', 'Desconto produtos'],
          link: 'https://www.linkedin.com/jobs/view/magalu-marketing-digital',
          compatibilidade: 85,
          dataPublicacao: '2024-12-13',
          tipo: 'CLT'
        }
      ]
    };

    const jobs = jobsDatabase[area] || jobsDatabase['Desenvolvimento de Software'];
    
    return {
      vagas: jobs,
      estatisticas: {
        totalVagas: jobs.length,
        mediaCompatibilidade: 88,
        areasRecomendadas: [area, 'Tecnologia', 'Inovação']
      },
      dicas: [
        'Mantenha seu LinkedIn atualizado',
        'Prepare-se para entrevistas técnicas',
        'Desenvolva projetos pessoais para demonstrar habilidades'
      ]
    };
  }

  static async generateJobRecommendations(curriculumData) {
    const prompt = `
    Com base no currículo, gere recomendações de vagas em formato estruturado:
    
    CURRÍCULO: ${JSON.stringify(curriculumData)}
    
    Retorne APENAS um array JSON válido com 3-4 vagas no formato:
    [
      {
        "titulo": "Nome da Vaga",
        "empresa": "Nome da Empresa",
        "localizacao": "Cidade, Estado",
        "salario": "R$ X.XXX - R$ X.XXX",
        "tecnologias": ["Tech1", "Tech2", "Tech3"],
        "descricao": "Breve descrição da vaga",
        "link": "https://linkedin.com/jobs/exemplo",
        "compatibilidade": 85
      }
    ]
    
    Seja realista com salários e empresas. Base as vagas na experiência real do currículo.
    `;

    try {
      const response = await this.generateContentWithRetry(prompt);
      
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[0]);
        } catch (parseError) {
          console.error('Erro ao fazer parse do JSON:', parseError);
          return this.getMockJobs(curriculumData);
        }
      }
      
      return this.getMockJobs(curriculumData);
    } catch (error) {
      console.error('Erro ao gerar recomendações de vagas:', error);
      return this.getMockJobs(curriculumData);
    }
  }

  static getMockJobs(curriculumData) {
    const jobs = [
      {
        titulo: 'Desenvolvedor Full Stack',
        empresa: 'TechSolutions Brasil',
        localizacao: 'São Paulo, SP (Remoto)',
        salario: 'R$ 8.000 - R$ 15.000',
        tecnologias: ['React', 'Node.js', 'JavaScript', 'MongoDB'],
        descricao: 'Desenvolvimento de aplicações web modernas e escaláveis',
        link: 'https://linkedin.com/jobs/fullstack-dev',
        compatibilidade: 92
      },
      {
        titulo: 'Analista de Sistemas Senior',
        empresa: 'Inovação Digital',
        localizacao: 'Rio de Janeiro, RJ',
        salario: 'R$ 10.000 - R$ 18.000',
        tecnologias: ['Java', 'Spring Boot', 'Oracle', 'AWS'],
        descricao: 'Análise e desenvolvimento de sistemas corporativos',
        link: 'https://linkedin.com/jobs/analista-sistemas',
        compatibilidade: 88
      },
      {
        titulo: 'Product Manager',
        empresa: 'StartupX',
        localizacao: 'Belo Horizonte, MG',
        salario: 'R$ 12.000 - R$ 22.000',
        tecnologias: ['Scrum', 'Analytics', 'Product Design', 'SQL'],
        descricao: 'Gestão de produtos digitais e estratégia de negócios',
        link: 'https://linkedin.com/jobs/product-manager',
        compatibilidade: 75
      }
    ];

    return jobs;
  }
}