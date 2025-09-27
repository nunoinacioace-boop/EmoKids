import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppContext } from '../contexts/AppContext';
import { useApi, SituationRecord, EmotionalAttitude } from '../hooks/useApi';
import { useLanguage } from '../contexts/LanguageContext';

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
  const { translations } = useLanguage();
  const api = useApi();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [attitudes, setAttitudes] = useState<EmotionalAttitude[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);

  // Componente WebButton para compatibilidade (mesmo do perfis.tsx)
  const WebButton = ({ onPress, style, children: buttonChildren, accessibilityLabel }: any) => {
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
          {buttonChildren}
        </div>
      );
    }
    
    return (
      <TouchableOpacity 
        style={flattenedStyle}
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
      >
        {buttonChildren}
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    loadAttitudes();
    if (situations.length > 0) {
      refreshSituations();
    }
  }, []);

  // Funções de eliminação
  const handleDeleteSituation = async (situation: SituationRecord) => {
    console.log('🗑️ Eliminando situação:', situation);
    try {
      await api.deleteSituation(situation.id);
      await refreshSituations();
      console.log('✅ Situação eliminada com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao eliminar situação:', error);
    }
  };

  const handleDeleteChildSituations = async (childId: string) => {
    const childName = getChildName(childId);
    console.log('🗑️ Eliminando todas as situações de:', childName);
    try {
      await api.deleteChildSituations(childId);
      await refreshSituations();
      console.log('✅ Todas as situações eliminadas com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao eliminar situações:', error);
    }
  };

  const handleDeleteAllSituations = async () => {
    console.log('🗑️ Eliminando todo o histórico...');
    try {
      await api.deleteAllSituations();
      await refreshSituations();
      console.log('✅ Todo o histórico eliminado com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao eliminar histórico:', error);
    }
  };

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
      Alert.alert(translations.error, 'Não foi possível carregar as análises');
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
        <Text style={styles.headerTitle}>{translations.history}</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView style={styles.content}>
        {situations.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={64} color="#CED4DA" />
            <Text style={styles.emptyTitle}>{translations.noSituationsRegistered}</Text>
            <Text style={styles.emptyText}>
              {translations.noSituationsText}
            </Text>
            
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => router.push('/nova-situacao')}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>{translations.registerFirstSituation}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Content with data */
          <>
            {/* Child Filter */}
            {children.length > 0 && (
              <View style={styles.filterContainer}>
                <Text style={styles.filterTitle}>{translations.analyticsByChild}</Text>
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
                      {translations.all}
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
                  {translations.analyticsFor} {getChildName(selectedChild)}
                </Text>

                {/* Summary Stats */}
                <View style={styles.summaryStats}>
                  <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{analytics.total_situations}</Text>
                    <Text style={styles.statLabel}>{translations.situations}</Text>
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
                      <Text style={styles.insightTitle}>{translations.mostCommonAttitudes}</Text>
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
                      <Text style={styles.insightTitle}>{translations.mostEffectiveSuggestions}</Text>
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
              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>{translations.recentSituations}</Text>
                {situations.length > 0 && (
                  <WebButton
                    style={styles.deleteAllButton}
                    onPress={() => {
                      console.log('🗑️ Eliminar todo o histórico');
                      handleDeleteAllSituations();
                    }}
                    accessibilityLabel="Eliminar todo o histórico"
                  >
                    <Ionicons name="trash" size={16} color="#FFFFFF" />
                    <Text style={styles.deleteAllText}>{translations.clearAll}</Text>
                  </WebButton>
                )}
              </View>
              
              <View style={styles.situationsList}>
                {situations.slice(0, 10).map((situation) => (
                  <View key={situation.id} style={styles.situationCard}>
                    <View style={styles.situationContent}>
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
                    
                    <WebButton
                      style={styles.deleteSituationButton}
                      onPress={() => {
                        console.log('🗑️ Eliminar situação específica');
                        handleDeleteSituation(situation);
                      }}
                      accessibilityLabel={translations.deleteSituation}
                    >
                      <Ionicons name="trash-outline" size={16} color="#DC3545" />
                    </WebButton>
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
  filterContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  childFilter: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DEE2E6',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6C757D',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  analyticsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  analyticsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 16,
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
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
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  statLabel: {
    fontSize: 14,
    color: '#6C757D',
    marginTop: 4,
  },
  insightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
  },
  insightContent: {
    gap: 8,
  },
  insightItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  insightItemText: {
    fontSize: 14,
    color: '#212529',
    flex: 1,
  },
  insightItemCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C757D',
  },
  ratingContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  recentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212529',
  },
  deleteAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC3545',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  situationsList: {
    gap: 12,
  },
  situationCard: {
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
  situationContent: {
    flex: 1,
  },
  situationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  situationInfo: {
    flex: 1,
  },
  situationChild: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  situationDate: {
    fontSize: 12,
    color: '#6C757D',
    marginTop: 2,
  },
  situationRating: {
    flexDirection: 'row',
  },
  situationAttitude: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '500',
    marginBottom: 4,
  },
  situationNotes: {
    fontSize: 14,
    color: '#6C757D',
    fontStyle: 'italic',
  },
  deleteSituationButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    marginLeft: 12,
  },
});