import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppContext } from '../contexts/AppContext';
import { useApi, SituationRecord, EmotionalAttitude } from '../hooks/useApi';

interface Analytics {
  total_situations: number;
  most_common_attitudes: [string, number][];
  most_effective_suggestions: Array<{
    suggestion_id: string;
    average_rating: number;
    usage_count: number;
  }>;
  recent_patterns: any[];
}

export default function HistoricoScreen() {
  const { children, situations, refreshSituations } = useAppContext();
  const api = useApi();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [attitudes, setAttitudes] = useState<EmotionalAttitude[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);

  useEffect(() => {
    loadAttitudes();
    if (situations.length > 0) {
      refreshSituations();
    }
  }, []);

  useEffect(() => {
    if (selectedChild && children.length > 0) {
      loadAnalytics(selectedChild);
    }
  }, [selectedChild]);

  const loadAttitudes = async () => {
    try {
      const fetchedAttitudes = await api.getAttitudes();
      setAttitudes(fetchedAttitudes);
    } catch (error) {
      console.error('Error loading attitudes:', error);
    }
  };

  const loadAnalytics = async (childId: string) => {
    try {
      setLoading(true);
      const fetchedAnalytics = await api.getChildAnalytics(childId);
      setAnalytics(fetchedAnalytics);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as análises');
    } finally {
      setLoading(false);
    }
  };

  const getAttitudeName = (attitudeId: string): string => {
    const attitude = attitudes.find(att => att.id === attitudeId);
    return attitude ? attitude.name : attitudeId;
  };

  const getChildName = (childId: string): string => {
    const child = children.find(c => c.id === childId);
    return child ? child.name : 'Criança';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={12}
          color="#FFC107"
        />
      );
    }
    return stars;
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
        <Text style={styles.headerTitle}>Histórico</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView style={styles.content}>
        {situations.length === 0 ? (
          /* Empty State */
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
        ) : (
          /* Content with data */
          <>
            {/* Child Filter */}
            {children.length > 0 && (
              <View style={styles.filterContainer}>
                <Text style={styles.filterTitle}>Análises por criança:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.childFilter}>
                  <TouchableOpacity
                    style={[
                      styles.filterChip,
                      !selectedChild && styles.filterChipActive
                    ]}
                    onPress={() => setSelectedChild(null)}
                  >
                    <Text style={[
                      styles.filterChipText,
                      !selectedChild && styles.filterChipTextActive
                    ]}>
                      Todas
                    </Text>
                  </TouchableOpacity>
                  {children.map((child) => (
                    <TouchableOpacity
                      key={child.id}
                      style={[
                        styles.filterChip,
                        selectedChild === child.id && styles.filterChipActive
                      ]}
                      onPress={() => setSelectedChild(child.id)}
                    >
                      <Text style={[
                        styles.filterChipText,
                        selectedChild === child.id && styles.filterChipTextActive
                      ]}>
                        {child.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Analytics */}
            {selectedChild && analytics && (
              <View style={styles.analyticsContainer}>
                <Text style={styles.analyticsTitle}>
                  Análises para {getChildName(selectedChild)}
                </Text>

                {/* Summary Stats */}
                <View style={styles.summaryStats}>
                  <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{analytics.total_situations}</Text>
                    <Text style={styles.statLabel}>Situações</Text>
                  </View>
                  <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{analytics.most_common_attitudes.length}</Text>
                    <Text style={styles.statLabel}>Atitudes</Text>
                  </View>
                </View>

                {/* Most Common Attitudes */}
                {analytics.most_common_attitudes.length > 0 && (
                  <View style={styles.insightCard}>
                    <View style={styles.insightHeader}>
                      <Ionicons name="analytics" size={20} color="#2196F3" />
                      <Text style={styles.insightTitle}>Atitudes Mais Comuns</Text>
                    </View>
                    <View style={styles.insightContent}>
                      {analytics.most_common_attitudes.slice(0, 3).map(([attitudeId, count], index) => (
                        <View key={attitudeId} style={styles.insightItem}>
                          <Text style={styles.insightItemText}>
                            {index + 1}. {getAttitudeName(attitudeId)}
                          </Text>
                          <Text style={styles.insightItemCount}>{count}x</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Most Effective Suggestions */}
                {analytics.most_effective_suggestions.length > 0 && (
                  <View style={styles.insightCard}>
                    <View style={styles.insightHeader}>
                      <Ionicons name="star" size={20} color="#FFC107" />
                      <Text style={styles.insightTitle}>Sugestões Mais Eficazes</Text>
                    </View>
                    <View style={styles.insightContent}>
                      {analytics.most_effective_suggestions.slice(0, 3).map((suggestion, index) => (
                        <View key={suggestion.suggestion_id} style={styles.insightItem}>
                          <View style={styles.ratingContainer}>
                            {renderStars(Math.round(suggestion.average_rating))}
                          </View>
                          <Text style={styles.insightItemCount}>
                            {suggestion.average_rating.toFixed(1)} ({suggestion.usage_count}x)
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Recent Situations */}
            <View style={styles.recentContainer}>
              <Text style={styles.recentTitle}>Situações Recentes</Text>
              
              <View style={styles.situationsList}>
                {situations.slice(0, 10).map((situation) => (
                  <View key={situation.id} style={styles.situationCard}>
                    <View style={styles.situationHeader}>
                      <View style={styles.situationInfo}>
                        <Text style={styles.situationChild}>
                          {getChildName(situation.child_id)}
                        </Text>
                        <Text style={styles.situationDate}>
                          {formatDate(situation.created_at)}
                        </Text>
                      </View>
                      {situation.effectiveness_rating && (
                        <View style={styles.situationRating}>
                          {renderStars(situation.effectiveness_rating)}
                        </View>
                      )}
                    </View>
                    
                    <Text style={styles.situationAttitude}>
                      {getAttitudeName(situation.attitude_id)}
                    </Text>
                    
                    {situation.notes && (
                      <Text style={styles.situationNotes}>
                        {situation.notes}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          </>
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