import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppContext } from '../contexts/AppContext';

export default function NovaSituacaoScreen() {
  const { children } = useAppContext();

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
        <Text style={styles.headerTitle}>Nova Situação</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView style={styles.content}>
        {children.length === 0 ? (
          /* No Children State */
          <View style={styles.noChildrenState}>
            <Ionicons name="person-add-outline" size={64} color="#CED4DA" />
            <Text style={styles.noChildrenTitle}>Nenhuma criança registada</Text>
            <Text style={styles.noChildrenText}>
              Para registar uma situação emocional, precisa primeiro de criar um perfil para a sua criança.
            </Text>
            
            <TouchableOpacity 
              style={styles.createChildButton}
              onPress={() => router.push('/criar-perfil')}
            >
              <Ionicons name="person-add" size={20} color="#FFFFFF" />
              <Text style={styles.createChildButtonText}>Criar Perfil da Criança</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Select Child State */
          <View style={styles.selectChildContainer}>
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]}>
                <Text style={styles.stepNumber}>1</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.stepDot}>
                <Text style={styles.stepNumber}>2</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.stepDot}>
                <Text style={styles.stepNumber}>3</Text>
              </View>
            </View>

            <View style={styles.stepLabels}>
              <Text style={[styles.stepLabel, styles.stepLabelActive]}>Criança</Text>
              <Text style={styles.stepLabel}>Atitude</Text>
              <Text style={styles.stepLabel}>Sugestões</Text>
            </View>

            <Text style={styles.sectionTitle}>Selecione a criança</Text>
            <Text style={styles.sectionSubtitle}>
              Escolha para qual criança deseja registar uma situação emocional
            </Text>

            <View style={styles.childrenList}>
              {children.map((child) => (
                <TouchableOpacity
                  key={child.id}
                  style={styles.childItem}
                  onPress={() => {
                    const queryParams = new URLSearchParams({
                      childId: child.id,
                      childName: child.name,
                      childAge: child.age.toString()
                    });
                    router.push(`/selecionar-atitude?${queryParams.toString()}`);
                  }}
                >
                  <View style={styles.childItemContent}>
                    <View style={styles.childItemAvatar}>
                      <Ionicons name="person" size={24} color="#E91E63" />
                    </View>
                    <View style={styles.childItemInfo}>
                      <Text style={styles.childItemName}>{child.name}</Text>
                      <Text style={styles.childItemAge}>{child.age} anos</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#6C757D" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.helpCard}>
              <View style={styles.helpHeader}>
                <Ionicons name="help-circle" size={20} color="#17A2B8" />
                <Text style={styles.helpTitle}>Como funciona?</Text>
              </View>
              <Text style={styles.helpText}>
                1. <Text style={styles.helpBold}>Selecione a criança</Text> para quem deseja registar a situação{'\n'}
                2. <Text style={styles.helpBold}>Escolha a atitude</Text> emocional observada{'\n'}
                3. <Text style={styles.helpBold}>Receba sugestões</Text> personalizadas para a idade da criança
              </Text>
            </View>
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
  headerSpace: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  noChildrenState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  noChildrenTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212529',
    marginTop: 24,
    marginBottom: 8,
  },
  noChildrenText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  createChildButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E91E63',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createChildButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  selectChildContainer: {
    paddingTop: 32,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E9ECEF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: '#E91E63',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E9ECEF',
    marginHorizontal: 8,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  stepLabel: {
    fontSize: 12,
    color: '#6C757D',
    fontWeight: '500',
  },
  stepLabelActive: {
    color: '#E91E63',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 32,
    lineHeight: 24,
  },
  childrenList: {
    gap: 12,
  },
  childItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  childItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  childItemAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FCE4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  childItemInfo: {
    flex: 1,
  },
  childItemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  childItemAge: {
    fontSize: 14,
    color: '#6C757D',
  },
  helpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 20,
  },
  helpBold: {
    fontWeight: '600',
    color: '#212529',
  },
});