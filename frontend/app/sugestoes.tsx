import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Modal,
  Platform 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useApi, Suggestion } from '../hooks/useApi';
import { useLanguage } from '../contexts/LanguageContext';

export default function SugestoesScreen() {
  const params = useLocalSearchParams();
  const api = useApi();
  const { translations, language } = useLanguage();
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [notes, setNotes] = useState('');
  
  const childId = params.childId as string;
  const childName = decodeURIComponent((params.childName as string) || 'Criança');
  const childAge = parseInt(params.childAge as string) || 0;
  const attitudeId = params.attitudeId as string;
  const attitudeName = decodeURIComponent((params.attitudeName as string) || 'Atitude');

  console.log('Sugestoes Screen - Raw params:', params);
  console.log('Sugestoes Screen - Processed params:', {
    childId,
    childName,
    childAge,
    attitudeId,
    attitudeName
  });

  // WebButton component for cross-platform compatibility
  const WebButton = ({ onPress, style, children, accessibilityLabel }: any) => {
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

  useEffect(() => {
    console.log('Sugestoes - useEffect triggered', { language });
    loadSuggestion();
  }, [language]); // Add language as dependency

  const loadSuggestion = async () => {
    try {
      setLoading(true);
      
      console.log('Loading suggestion with params:', {
        childId,
        attitudeId,
        childName,
        childAge
      });
      
      if (!childId || !attitudeId || childId === 'undefined' || attitudeId === 'undefined') {
        console.error('Invalid parameters:', { childId, attitudeId });
        Alert.alert(translations.error, translations.invalidParameters);
        router.back();
        return;
      }
      
      const currentLanguage = language || 'pt';
      const fetchedSuggestion = await api.getSuggestionsForChild(childId, attitudeId, currentLanguage);
      setSuggestion(fetchedSuggestion);
    } catch (error) {
      console.error('Error loading suggestion:', error);
      Alert.alert(translations.error, translations.couldNotLoad);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizeSituation = () => {
    setShowRatingModal(true);
  };

  const handleSubmitRating = async () => {
    console.log('🚀 handleSubmitRating iniciado');
    console.log('📊 Dados para registar:', {
      childId,
      attitudeId,
      suggestionId: suggestion?.id,
      selectedRating: selectedRating || undefined,
      notes: notes || undefined
    });

    try {
      const result = await api.createSituation(
        childId,
        attitudeId,
        suggestion?.id,
        selectedRating || undefined,
        notes || undefined
      );

      console.log('✅ Situação registada com sucesso:', result);

      // Close modal immediately after successful submission
      setShowRatingModal(false);

      // Use platform-specific notification
      if (Platform.OS === 'web') {
        window.alert(translations.situationRegisteredSuccess);
        // Navigate directly to main menu
        router.push('/');
      } else {
        Alert.alert(
          translations.situationRegistered,
          translations.situationRegisteredSuccess,
          [
            {
              text: translations.ok,
              onPress: () => router.push('/')
            }
          ]
        );
      }
    } catch (error) {
      console.error('❌ Erro ao registar situação:', error);
      
      if (Platform.OS === 'web') {
        window.alert(`${translations.error}: ${translations.couldNotRegisterSituation}`);
      } else {
        Alert.alert(translations.error, translations.couldNotRegisterSituation);
      }
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => setSelectedRating(i)}
        >
          <Ionicons
            name={i <= selectedRating ? 'star' : 'star-outline'}
            size={40}
            color={i <= selectedRating ? '#FFC107' : '#CED4DA'}
            style={styles.star}
          />
        </TouchableOpacity>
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
        <Text style={styles.headerTitle}>{translations.suggestions}</Text>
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
            <View style={styles.stepDot}>
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            </View>
            <View style={styles.stepLine} />
            <View style={[styles.stepDot, styles.stepDotActive]}>
              <Text style={styles.stepNumber}>3</Text>
            </View>
          </View>

          <View style={styles.stepLabels}>
            <Text style={styles.stepLabel}>{translations.child}</Text>
            <Text style={styles.stepLabel}>{translations.attitude}</Text>
            <Text style={[styles.stepLabel, styles.stepLabelActive]}>{translations.suggestions}</Text>
          </View>
        </View>

        {/* Situation Summary */}
        <View style={styles.situationSummary}>
          <View style={styles.summaryItem}>
            <Ionicons name="person" size={16} color="#E91E63" />
            <Text style={styles.summaryText}>{childName} ({childAge} {translations.years})</Text>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="information-circle" size={16} color="#6C757D" />
            <Text style={styles.summaryText}>{attitudeName}</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>{translations.loading}</Text>
          </View>
        ) : suggestion ? (
          <View style={styles.suggestionContainer}>
            <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
            <Text style={styles.suggestionDescription}>{suggestion.description}</Text>

            {/* Techniques */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="bulb-outline" size={20} color="#FFC107" />
                <Text style={styles.sectionTitle}>{translations.techniques}</Text>
              </View>
              <View style={styles.listContainer}>
                {suggestion.techniques.map((technique, index) => (
                  <View key={index} style={styles.listItem}>
                    <View style={styles.listBullet} />
                    <Text style={styles.listText}>{technique}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Helpful Phrases */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="chatbubble-outline" size={20} color="#28A745" />
                <Text style={styles.sectionTitle}>{translations.helpfulPhrases}</Text>
              </View>
              <View style={styles.listContainer}>
                {suggestion.helpful_phrases.map((phrase, index) => (
                  <View key={index} style={styles.phraseItem}>
                    <Ionicons name="quote" size={16} color="#28A745" />
                    <Text style={styles.phraseText}>"{phrase}"</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Activities */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="game-controller-outline" size={20} color="#2196F3" />
                <Text style={styles.sectionTitle}>{translations.activities}</Text>
              </View>
              <View style={styles.listContainer}>
                {suggestion.activities.map((activity, index) => (
                  <View key={index} style={styles.listItem}>
                    <View style={styles.listBullet} />
                    <Text style={styles.listText}>{activity}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{translations.noSuggestionsFound}</Text>
          </View>
        )}
      </ScrollView>

      {/* Action Button */}
      {suggestion && (
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleFinalizeSituation}
          >
            <Text style={styles.actionButtonText}>{translations.registerSituation}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowRatingModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{translations.howEffective}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowRatingModal(false)}
              >
                <Ionicons name="close" size={24} color="#6C757D" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalSubtitle}>
              {translations.rateEffectiveness}
            </Text>

            <View style={styles.starsContainer}>
              {renderStars()}
            </View>

            <View style={styles.modalButtons}>
              <WebButton
                style={styles.skipButton}
                onPress={() => {
                  console.log('🔘 Botão "Registar sem Avaliação" clicado');
                  handleSubmitRating();
                }}
                accessibilityLabel="Registar situação sem avaliação"
              >
                <Text style={styles.skipButtonText}>{translations.registerWithoutRating}</Text>
              </WebButton>
              
              <WebButton
                style={styles.submitButton}
                onPress={() => {
                  console.log('🌟 Botão "Registar Avaliação" clicado, rating:', selectedRating);
                  handleSubmitRating();
                }}
                accessibilityLabel="Registar situação com avaliação"
              >
                <Text style={styles.submitButtonText}>
                  {selectedRating > 0 ? translations.registerRating : translations.register}
                </Text>
              </WebButton>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 24,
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
  situationSummary: {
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
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 16,
    color: '#212529',
    marginLeft: 8,
    fontWeight: '500',
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6C757D',
  },
  suggestionContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 100,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  suggestionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  suggestionDescription: {
    fontSize: 16,
    color: '#6C757D',
    lineHeight: 24,
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
  },
  listContainer: {
    gap: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E91E63',
    marginTop: 8,
    marginRight: 12,
  },
  listText: {
    fontSize: 16,
    color: '#212529',
    lineHeight: 24,
    flex: 1,
  },
  phraseItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#28A745',
  },
  phraseText: {
    fontSize: 16,
    color: '#212529',
    fontStyle: 'italic',
    lineHeight: 24,
    marginLeft: 8,
    flex: 1,
  },
  errorContainer: {
    padding: 48,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#DC3545',
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  actionButton: {
    backgroundColor: '#E91E63',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    margin: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212529',
    flex: 1,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 24,
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 32,
  },
  star: {
    marginHorizontal: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 120,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6C757D',
    textAlign: 'center',
  },
  submitButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 120,
    backgroundColor: '#E91E63',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});