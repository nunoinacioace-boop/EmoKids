import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Pressable, Platform, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppContext } from '../contexts/AppContext';

// Componente de botão web-nativo para garantir funcionamento
const WebButton = ({ onPress, style, children, accessibilityLabel }: any) => {
  // Flatten styles to prevent React Native Web CSS errors
  const flattenedStyle = StyleSheet.flatten(style);
  
  if (Platform.OS === 'web') {
    return (
      <div
        onClick={onPress}
        style={{
          ...flattenedStyle,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
        }}
        aria-label={accessibilityLabel}
      >
        {children}
      </div>
    );
  }
  
  return (
    <TouchableOpacity 
      style={flattenedStyle}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </TouchableOpacity>
  );
};

export default function PerfisScreen() {
  const { children, loading, removeChild, error } = useAppContext();

  const handleDeleteChild = (child: any) => {
    console.log('handleDeleteChild called for child:', child);
    
    // Platform-specific confirmation dialogs
    if (Platform.OS === 'web') {
      // Use native browser confirm dialog for web
      const confirmed = window.confirm(`Tem certeza que deseja remover o perfil de ${child.name}?`);
      
      if (confirmed) {
        console.log('User confirmed deletion via window.confirm');
        removeChild(child.id)
          .then(() => {
            console.log('Child deleted successfully');
            window.alert('Perfil eliminado com sucesso!');
          })
          .catch((error) => {
            console.error('Error deleting child:', error);
            window.alert('Erro: Não foi possível remover o perfil');
          });
      } else {
        console.log('User cancelled deletion');
      }
    } else {
      // Use React Native Alert for mobile platforms
      Alert.alert(
        'Confirmar Eliminação',
        `Tem certeza que deseja remover o perfil de ${child.name}?`,
        [
          {
            text: 'Cancelar',
            style: 'cancel',
            onPress: () => console.log('User cancelled deletion')
          },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: async () => {
              console.log('User confirmed deletion via Alert.alert');
              try {
                await removeChild(child.id);
                console.log('Child deleted successfully');
                Alert.alert('Sucesso', 'Perfil eliminado com sucesso!');
              } catch (error) {
                console.error('Error deleting child:', error);
                Alert.alert('Erro', 'Não foi possível remover o perfil. Tente novamente.');
              }
            }
          }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#212529" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfis das Crianças</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/criar-perfil')}
        >
          <Ionicons name="add" size={24} color="#E91E63" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Erro: {error}</Text>
          </View>
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Carregando...</Text>
          </View>
        ) : children.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#CED4DA" />
            <Text style={styles.emptyTitle}>Nenhum perfil criado</Text>
            <Text style={styles.emptyText}>
              Crie perfis para as suas crianças para personalizar as sugestões emocionais por idade.
            </Text>
            
            <TouchableOpacity 
              style={styles.createButton}
              onPress={() => router.push('/criar-perfil')}
            >
              <Ionicons name="person-add" size={20} color="#FFFFFF" />
              <Text style={styles.createButtonText}>Criar Primeiro Perfil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Children List */
          <View style={styles.childrenList}>
            {children.map((child) => (
              <View key={child.id} style={styles.childCard}>
                <View style={styles.childInfo}>
                  <View style={styles.childAvatar}>
                    <Ionicons name="person" size={24} color="#E91E63" />
                  </View>
                  <View style={styles.childDetails}>
                    <Text style={styles.childName}>{child.name}</Text>
                    <Text style={styles.childAge}>{child.age} anos</Text>
                    <Text style={styles.childDate}>
                      Criado em {new Date(child.created_at).toLocaleDateString('pt-PT')}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.childActions}>
                  <WebButton
                    style={{
                      ...styles.actionButton,
                      ...styles.editButton,
                    }}
                    onPress={() => {
                      console.log('Edit button clicked via WebButton!', child);
                      router.push(`/criar-perfil?id=${child.id}&name=${encodeURIComponent(child.name)}&age=${child.age}`);
                    }}
                    accessibilityLabel={`Editar perfil de ${child.name}`}
                  >
                    <Ionicons name="pencil" size={16} color="#2196F3" />
                  </WebButton>
                  <WebButton
                    style={{
                      ...styles.actionButton,
                      ...styles.deleteButton,
                    }}
                    onPress={() => {
                      console.log('Delete button clicked via WebButton!', child);
                      handleDeleteChild(child);
                    }}
                    accessibilityLabel={`Eliminar perfil de ${child.name}`}
                  >
                    <Ionicons name="trash" size={16} color="#DC3545" />
                  </WebButton>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Info Card */}
        {children.length > 0 && (
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle" size={24} color="#2196F3" />
              <Text style={styles.infoTitle}>Dica</Text>
            </View>
            <Text style={styles.infoText}>
              As sugestões são personalizadas com base na idade da criança. Mantenha os perfis atualizados para receber as melhores recomendações.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
  },
  addButton: {
    padding: 8,
    marginRight: -8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  errorContainer: {
    backgroundColor: '#F8D7DA',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  errorText: {
    color: '#721C24',
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6C757D',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212529',
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E91E63',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  childrenList: {
    paddingTop: 24,
    gap: 12,
  },
  childCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  childInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  childAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FCE4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  childDetails: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  childAge: {
    fontSize: 14,
    color: '#6C757D',
    marginBottom: 2,
  },
  childDate: {
    fontSize: 12,
    color: '#ADB5BD',
  },
  childActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 5,
  },
  editButton: {
    backgroundColor: '#E3F2FD',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 20,
  },
});