import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useApi, EmotionalAttitude, SituationRecord } from '../hooks/useApi';
import { useAppContext } from '../contexts/AppContext';
import { useLanguage } from '../contexts/LanguageContext';

interface AttitudeIconMap {
  [key: string]: string;
}

const attitudeIcons: AttitudeIconMap = {
  birra: 'sad-outline',
  silencio: 'remove-circle-outline',
  agressividade: 'flash-outline',
  choro: 'rainy-outline',
  euforia: 'happy-outline',
  ansiedade: 'alert-circle-outline',
};

const attitudeColors: AttitudeIconMap = {
  birra: '#DC3545',
  silencio: '#6C757D',
  agressividade: '#FD7E14',
  choro: '#20C997',
  euforia: '#FFC107',
  ansiedade: '#6F42C1',
};

export default function SelecionarAtitudeScreen() {
  const params = useLocalSearchParams();
  const api = useApi();
  const { children, refreshSituations } = useAppContext();
  const { translations, language } = useLanguage();
  const [attitudes, setAttitudes] = useState<EmotionalAttitude[]>([]);
  const [loading, setLoading] = useState(true);
  
  const childId = params.childId as string;
  const childName = params.childName as string;
  const childAge = parseInt(params.childAge as string);

  const getChildName = (childId: string): string => {
    const child = children.find(c => c.id === childId);
    return child ? child.name : 'Criança';
  };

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
    console.log('SelecionarAtitude - useEffect triggered', { language });
    loadAttitudes();
  }, [language]); // Add language as dependency

  const loadAttitudes = async () => {
    try {
      console.log('Loading attitudes...');
      setLoading(true);
      const currentLanguage = language || 'pt';
      const fetchedAttitudes = await api.getAttitudes(currentLanguage);
      
      console.log('Fetched attitudes:', fetchedAttitudes);
      
      // Filter attitudes appropriate for child's age
      const ageGroup = getAgeGroup(childAge);
      console.log('Age group for child:', ageGroup);
      
      const appropriateAttitudes = fetchedAttitudes.filter(attitude => 
        attitude.age_groups.includes(ageGroup)
      );
      
      console.log('Appropriate attitudes:', appropriateAttitudes);
      setAttitudes(appropriateAttitudes);
    } catch (error) {
      console.error('Error loading attitudes:', error);
      Alert.alert(translations.error, translations.couldNotLoad);
    } finally {
      setLoading(false);
    }
  };

  const getAgeGroup = (age: number): string => {
    console.log('Getting age group for age:', age);
    if (isNaN(age) || age < 0) return "4-6"; // Default fallback
    if (age <= 3) return "0-3";
    if (age <= 6) return "4-6";
    if (age <= 12) return "7-12";
    return "13-18";
  };

  const handleSelectAttitude = (attitude: EmotionalAttitude) => {
    console.log('Attitude selected:', attitude);
    console.log('Navigating to suggestions with:', {
      childId,
      childName,
      childAge,
      attitudeId: attitude.id,
      attitudeName: attitude.name
    });
    
    // Check if we have valid parameters before navigation
    if (!childId || !childName) {
      Alert.alert(translations.error, 'Informações da criança não encontradas. Tente novamente.');
      router.back();
      return;
    }
    
    // Using query string navigation (more reliable with Expo Router)
    const queryParams = new URLSearchParams({
      childId: childId,
      childName: childName,
      childAge: childAge.toString(),
      attitudeId: attitude.id,
      attitudeName: attitude.name
    });
    
    console.log('Query params:', queryParams.toString());
    router.push(`/sugestoes?${queryParams.toString()}`);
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
        <Text style={styles.headerTitle}>{translations.selectAttitude}</Text>
        <View style={styles.headerSpace} />
      </View>

      <ScrollView style={styles.content}>
        {/* Step Indicator */}
        <View style={styles.stepContainer}>
          <View style={styles.stepIndicator}>
            <View style={styles.stepDot}>
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            </View>
            <View style={styles.stepLine} />
            <View style={[styles.stepDot, styles.stepDotActive]}>
              <Text style={styles.stepNumber}>2</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.stepDot}>
              <Text style={styles.stepNumber}>3</Text>
            </View>
          </View>

          <View style={styles.stepLabels}>
            <Text style={styles.stepLabel}>{translations.child}</Text>
            <Text style={[styles.stepLabel, styles.stepLabelActive]}>{translations.attitude}</Text>
            <Text style={styles.stepLabel}>{translations.suggestions}</Text>
          </View>
        </View>

        {/* Child Info */}
        <View style={styles.childInfo}>
          <View style={styles.childAvatar}>
            <Ionicons name="person" size={20} color="#E91E63" />
          </View>
          <View>
            <Text style={styles.childName}>{childName}</Text>
            <Text style={styles.childAge}>{childAge} {translations.years}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{translations.whatAttitudeObserved}</Text>
        <Text style={styles.sectionSubtitle}>
          {translations.selectAttitudeSubtitle} {childName}
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>{translations.loading}</Text>
          </View>
        ) : (
          <View style={styles.attitudesList}>
            {attitudes.map((attitude) => (
              <TouchableOpacity
                key={attitude.id}
                style={styles.attitudeItem}
                onPress={() => handleSelectAttitude(attitude)}
              >
                <View style={styles.attitudeContent}>
                  <View style={[
                    styles.attitudeIcon,
                    { backgroundColor: attitudeColors[attitude.id] + '20' }
                  ]}>
                    <Ionicons 
                      name={attitudeIcons[attitude.id] as any} 
                      size={24} 
                      color={attitudeColors[attitude.id]} 
                    />
                  </View>
                  <View style={styles.attitudeInfo}>
                    <Text style={styles.attitudeName}>{attitude.name}</Text>
                    <Text style={styles.attitudeDescription}>{attitude.description}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#6C757D" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle" size={20} color="#17A2B8" />
            <Text style={styles.infoTitle}>{translations.tip}</Text>
          </View>
          <Text style={styles.infoText}>
            {translations.attitudeTip} {childName} ({childAge} anos). 
            Se não encontrar a atitude específica, escolha a mais próxima.
          </Text>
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
  stepContainer: {
    paddingTop: 32,
    marginBottom: 32,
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
    backgroundColor: '#28A745',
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
    backgroundColor: '#28A745',
    marginHorizontal: 8,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  childInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  childAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FCE4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  childName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  childAge: {
    fontSize: 14,
    color: '#6C757D',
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
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6C757D',
  },
  attitudesList: {
    gap: 12,
  },
  attitudeItem: {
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
  attitudeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  attitudeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  attitudeInfo: {
    flex: 1,
  },
  attitudeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  attitudeDescription: {
    fontSize: 14,
    color: '#6C757D',
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginTop: 32,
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