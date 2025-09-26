import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function HistoricoScreen() {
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
        <Text style={styles.headerTitle}>Histórico</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView style={styles.content}>
        {/* Empty State */}
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={64} color="#CED4DA" />
          <Text style={styles.emptyTitle}>Nenhuma situação registada</Text>
          <Text style={styles.emptyText}>
            Comece a registar situações emocionais das suas crianças para ver análises e padrões aqui.
          </Text>
          
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => router.push('/nova-situacao')}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Registar Primeira Situação</Text>
          </TouchableOpacity>
        </View>

        {/* Future Features Preview */}
        <View style={styles.futureFeatures}>
          <Text style={styles.futureTitle}>Em breve você poderá ver:</Text>
          
          <View style={styles.featureList}>
            <View style={styles.featureCard}>
              <Ionicons name="analytics" size={24} color="#2196F3" />
              <Text style={styles.featureCardTitle}>Análises de Padrões</Text>
              <Text style={styles.featureCardText}>
                Tendências das atitudes mais comuns
              </Text>
            </View>
            
            <View style={styles.featureCard}>
              <Ionicons name="star" size={24} color="#FFC107" />
              <Text style={styles.featureCardTitle}>Abordagens Eficazes</Text>
              <Text style={styles.featureCardText}>
                Sugestões que funcionaram melhor
              </Text>
            </View>
            
            <View style={styles.featureCard}>
              <Ionicons name="calendar" size={24} color="#28A745" />
              <Text style={styles.featureCardTitle}>Histórico Temporal</Text>
              <Text style={styles.featureCardText}>
                Evolução emocional ao longo do tempo
              </Text>
            </View>
          </View>
        </View>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E91E63',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  futureFeatures: {
    paddingTop: 32,
  },
  futureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 16,
    textAlign: 'center',
  },
  featureList: {
    gap: 12,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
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
  featureCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginTop: 8,
    marginBottom: 4,
  },
  featureCardText: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 20,
  },
});