import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { DatabaseService } from '../utils/database';
import { formatDate } from '../utils';
import { BottomNavigation } from '../components/BottomNavigation';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const MeusCurriculosScreen = ({ navigation }) => {
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const { user } = useAuth();

  const loadCurriculos = async () => {
    try {
      setLoading(true);
      const userCurriculums = await DatabaseService.getUserCurriculums(user.id);
      setCurriculos(userCurriculums);
    } catch (error) {
      console.error('Erro ao carregar currículos:', error);
      Alert.alert('Erro', 'Não foi possível carregar seus currículos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurriculos();

    const unsubscribe = navigation.addListener('focus', () => {
      loadCurriculos();
    });

    return unsubscribe;
  }, [navigation]);

  const handleDeleteCV = (curriculum) => {
    Alert.alert(
      "Excluir Currículo",
      `Tem certeza que deseja excluir o currículo "${curriculum.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await DatabaseService.deleteCurriculum(curriculum.id);
              await loadCurriculos(); // Recarregar lista
              Alert.alert('Sucesso', 'Currículo excluído com sucesso!');
            } catch (error) {
              console.error('Erro ao excluir currículo:', error);
              Alert.alert('Erro', 'Não foi possível excluir o currículo.');
            }
          }
        }
      ]
    );
  };

  const handleViewCurriculum = (curriculum) => {
    setSelectedCurriculum(curriculum);
    setShowPreviewModal(true);
  };

  const generateCurriculumPreview = (curriculum) => {
    const data = curriculum.data_curriculo;
    const info = data?.informacoes_pessoais || {};
    
    return `📋 ${curriculum.nome}

👤 INFORMAÇÕES PESSOAIS
Nome: ${info.nome || ''} ${info.sobrenome || ''}
Email: ${info.email || ''}
Telefone: ${info.telefone || ''}
Cidade: ${info.cidade || ''}

📝 RESUMO PROFISSIONAL
${data?.resumo_profissional || 'Não informado'}

🎓 FORMAÇÃO ACADÊMICA
${data?.formacoes_academicas?.map(f => `• ${f.curso || f.descricao}`).join('\n') || 'Nenhuma formação adicionada'}

💼 EXPERIÊNCIA PROFISSIONAL
${data?.experiencias?.map(e => `• ${e.cargo || 'Cargo'} - ${e.empresa || 'Empresa'}\n  ${e.descricao || ''}`).join('\n\n') || 'Nenhuma experiência adicionada'}

${data?.cursos?.length ? `📚 CURSOS\n${data.cursos.map(c => `• ${c.nome}`).join('\n')}` : ''}

${data?.idiomas?.length ? `🌐 IDIOMAS\n${data.idiomas.map(i => `• ${i.idioma} - ${i.nivel}`).join('\n')}` : ''}

${data?.projetos?.length ? `🚀 PROJETOS\n${data.projetos.map(p => `• ${p.nome}`).join('\n')}` : ''}
    `;
  };

  const PreviewModal = () => (
    <Modal
      animationType="slide"
      transparent={false}
      visible={showPreviewModal}
      onRequestClose={() => setShowPreviewModal(false)}
    >
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.header}>
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => setShowPreviewModal(false)}
          >
            <Text style={globalStyles.backButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={globalStyles.headerTitle}>Visualizar Currículo</Text>
        </View>

        <ScrollView style={styles.previewContainer}>
          <Text style={styles.previewText}>
            {selectedCurriculum ? generateCurriculumPreview(selectedCurriculum) : ''}
          </Text>
        </ScrollView>

        <View style={styles.previewActions}>
          <TouchableOpacity
            style={[globalStyles.secondaryButton, { marginBottom: 10 }]}
            onPress={() => setShowPreviewModal(false)}
          >
            <Text style={globalStyles.secondaryButtonText}>Fechar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={globalStyles.primaryButton}
            onPress={() => {
              setShowPreviewModal(false);
              Alert.alert('Info', 'Funcionalidade de download em desenvolvimento');
            }}
          >
            <Text style={globalStyles.primaryButtonText}>📄 Baixar PDF</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={globalStyles.header}>
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => navigation.openDrawer()}
          >
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
          </TouchableOpacity>
          <Text style={globalStyles.headerTitle}>Meus Currículos</Text>
        </View>
        <View style={globalStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Carregando currículos...</Text>
        </View>
        <BottomNavigation navigation={navigation} currentRoute="MeusCurriculos" />
      </SafeAreaView>
    );
  }

  if (curriculos.length === 0) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
        <View style={globalStyles.header}>
          <TouchableOpacity
            style={globalStyles.backButton}
            onPress={() => navigation.openDrawer()}
          >
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
            <View style={styles.hamburgerLine} />
          </TouchableOpacity>
          <Text style={globalStyles.headerTitle}>Meus Currículos</Text>
        </View>
        
        <View style={styles.containerWithFixedNav}>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📄</Text>
            <Text style={styles.emptyTitle}>Nenhum Currículo Encontrado</Text>
            <Text style={styles.emptyText}>
              Você ainda não criou nenhum currículo. Comece agora mesmo criando seu primeiro currículo profissional!
            </Text>
            <TouchableOpacity
              style={globalStyles.primaryButton}
              onPress={() => navigation.navigate('ChatbotScreen')}
            >
              <Text style={globalStyles.primaryButtonText}>🤖 Criar Primeiro Currículo</Text>
            </TouchableOpacity>
          </View>
          <BottomNavigation navigation={navigation} currentRoute="MeusCurriculos" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />

      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.openDrawer()}
        >
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Meus Currículos ({curriculos.length})</Text>
      </View>

      <View style={styles.containerWithFixedNav}>
        <FlatList
          data={curriculos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.curriculumCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                  <Text style={styles.curriculumName}>
                    {item.nome || 'Currículo sem nome'}
                  </Text>
                  <Text style={styles.curriculumDate}>
                    Criado em: {new Date(item.data_criacao).toLocaleDateString('pt-BR')}
                  </Text>
                  <Text style={styles.curriculumDate}>
                    Atualizado: {new Date(item.data_atualizacao || item.data_criacao).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              </View>

              {/* Informações rápidas */}
              <View style={styles.quickInfo}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoIcon}>🎓</Text>
                  <Text style={styles.infoText}>
                    {item.data_curriculo?.formacoes_academicas?.length || 0} formações
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoIcon}>💼</Text>
                  <Text style={styles.infoText}>
                    {item.data_curriculo?.experiencias?.length || 0} experiências
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoIcon}>🏆</Text>
                  <Text style={styles.infoText}>
                    {(item.data_curriculo?.cursos?.length || 0) + (item.data_curriculo?.projetos?.length || 0)} extras
                  </Text>
                </View>
              </View>

              {/* Ações */}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => handleViewCurriculum(item)}
                >
                  <Text style={styles.viewButtonText}>👁️ Visualizar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => Alert.alert('Info', 'Funcionalidade de edição em desenvolvimento')}
                >
                  <Text style={styles.editButtonText}>✏️ Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteCV(item)}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={[styles.listContainer, { paddingBottom: 100 }]}
          showsVerticalScrollIndicator={false}
        />

        {/* Botão flutuante para criar novo currículo */}
        <TouchableOpacity
          style={styles.fabButton}
          onPress={() => navigation.navigate('ChatbotScreen')}
        >
          <Text style={styles.fabButtonText}>+</Text>
        </TouchableOpacity>

        <BottomNavigation navigation={navigation} currentRoute="MeusCurriculos" />
      </View>

      <PreviewModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerWithFixedNav: {
    flex: 1,
  },
  hamburgerLine: {
    width: 20,
    height: 3,
    backgroundColor: Colors.white,
    marginBottom: 3,
    borderRadius: 2,
  },
  loadingText: {
    marginTop: 10,
    color: Colors.lightText,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 15,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.lightText,
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 24,
  },
  listContainer: {
    padding: 20,
  },
  curriculumCard: {
    backgroundColor: Colors.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    marginBottom: 15,
  },
  cardInfo: {
    flex: 1,
  },
  curriculumName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark,
    marginBottom: 8,
  },
  curriculumDate: {
    fontSize: 12,
    color: Colors.lightText,
    marginBottom: 3,
  },
  quickInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    padding: 15,
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoIcon: {
    fontSize: 20,
    marginBottom: 5,
  },
  infoText: {
    fontSize: 12,
    color: Colors.dark,
    textAlign: 'center',
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginRight: 5,
    alignItems: 'center',
  },
  viewButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  editButton: {
    backgroundColor: Colors.success,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  editButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: Colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginLeft: 5,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  fabButton: {
    position: 'absolute',
    bottom: 100,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fabButtonText: {
    fontSize: 28,
    color: Colors.white,
    fontWeight: 'bold',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: Colors.lightGray,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.dark,
    padding: 20,
    fontFamily: 'monospace',
    backgroundColor: Colors.white,
    margin: 20,
    borderRadius: 10,
  },
  previewActions: {
    padding: 20,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
});