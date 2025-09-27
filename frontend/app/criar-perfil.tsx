import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppContext } from '../contexts/AppContext';

export default function CriarPerfilScreen() {
  const params = useLocalSearchParams();
  const { addChild, loading } = useAppContext();
  
  const isEditing = !!params.id;
  const [name, setName] = useState(params.name as string || '');
  const [age, setAge] = useState(params.age as string || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, insira o nome da criança');
      return false;
    }
    
    const ageNumber = parseInt(age);
    if (isNaN(ageNumber) || ageNumber < 0 || ageNumber > 18) {
      Alert.alert('Erro', 'Por favor, insira uma idade válida (0-18 anos)');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (isEditing) {
        // TODO: Implement update functionality
        Alert.alert('Sucesso', 'Funcionalidade de edição será implementada em breve');
      } else {
        await addChild(name.trim(), parseInt(age));
        Alert.alert(
          'Sucesso',
          `Perfil de ${name.trim()} criado com sucesso!`,
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível criar o perfil. Tente novamente.');
    } finally {
      setIsSubmitting(false);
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
        <Text style={styles.headerTitle}>
          {isEditing ? 'Editar Perfil' : 'Criar Perfil'}
        </Text>
        <View style={styles.headerSpace} />
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content}>
          {/* Form */}
          <View style={styles.form}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={40} color="#E91E63" />
              </View>
              <Text style={styles.avatarText}>Novo Perfil</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome da Criança</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ex: Maria, João..."
                placeholderTextColor="#ADB5BD"
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Idade</Text>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                placeholder="Ex: 5"
                placeholderTextColor="#ADB5BD"
                keyboardType="numeric"
                maxLength={2}
              />
              <Text style={styles.inputHint}>Entre 0 e 18 anos</Text>
            </View>

            {/* Age Groups Info */}
            <View style={styles.ageGroupsCard}>
              <View style={styles.ageGroupsHeader}>
                <Ionicons name="information-circle" size={20} color="#2196F3" />
                <Text style={styles.ageGroupsTitle}>Grupos Etários para Sugestões</Text>
              </View>
              <View style={styles.ageGroupsList}>
                <View style={styles.ageGroupItem}>
                  <Text style={styles.ageGroupRange}>0-3 anos</Text>
                  <Text style={styles.ageGroupDesc}>Bebés e crianças pequenas</Text>
                </View>
                <View style={styles.ageGroupItem}>
                  <Text style={styles.ageGroupRange}>4-6 anos</Text>
                  <Text style={styles.ageGroupDesc}>Pré-escolares</Text>
                </View>
                <View style={styles.ageGroupItem}>
                  <Text style={styles.ageGroupRange}>7-12 anos</Text>
                  <Text style={styles.ageGroupDesc}>Crianças do ensino básico</Text>
                </View>
                <View style={styles.ageGroupItem}>
                  <Text style={styles.ageGroupRange}>13-18 anos</Text>
                  <Text style={styles.ageGroupDesc}>Adolescentes</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity 
            style={[
              styles.submitButton,
              (isSubmitting || loading) && styles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting || loading}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting || loading ? 'Guardando...' : isEditing ? 'Atualizar Perfil' : 'Criar Perfil'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  form: {
    paddingVertical: 32,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FCE4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C757D',
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#212529',
    backgroundColor: '#FFFFFF',
  },
  inputHint: {
    fontSize: 14,
    color: '#6C757D',
    marginTop: 4,
  },
  ageGroupsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  ageGroupsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ageGroupsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 6,
  },
  ageGroupsList: {
    gap: 8,
  },
  ageGroupItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  ageGroupRange: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E91E63',
    minWidth: 60,
  },
  ageGroupDesc: {
    flex: 1,
    fontSize: 14,
    color: '#6C757D',
    marginLeft: 16,
  },
  submitContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  submitButton: {
    backgroundColor: '#E91E63',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ADB5BD',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});