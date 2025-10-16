export interface Translations {
  // Navigation
  home: string;
  newSituation: string;
  history: string;
  manageProfiles: string;
  settings: string;
  language: string;
  
  // Home Screen
  appSubtitle: string;
  quickSummary: string;
  situations: string;
  children: string;
  registerFirstSituation: string;
  
  // Profiles
  childProfiles: string;
  noProfiles: string;
  noProfilesText: string;
  createFirstProfile: string;
  profileTip: string;
  profileTipText: string;
  editProfile: string;
  deleteProfile: string;
  confirmDeletion: string;
  confirmDeleteProfile: string;
  cancel: string;
  delete: string;
  error: string;
  couldNotDeleteProfile: string;
  
  // Create Profile
  createProfile: string;
  editProfileTitle: string;
  newProfile: string;
  childName: string;
  childNamePlaceholder: string;
  age: string;
  agePlaceholder: string;
  ageHint: string;
  ageGroupsInfo: string;
  babies: string;
  preschoolers: string;
  schoolChildren: string;
  adolescents: string;
  updateProfile: string;
  saving: string;
  success: string;
  profileCreated: string;
  invalidName: string;
  invalidAge: string;
  couldNotCreateProfile: string;
  
  // New Situation
  noChildrenRegistered: string;
  noChildrenText: string;
  createChildProfile: string;
  selectChild: string;
  selectChildSubtitle: string;
  howItWorks: string;
  howItWorksSteps: string;
  
  // Select Attitude
  selectAttitude: string;
  whatAttitudeObserved: string;
  selectAttitudeSubtitle: string;
  tip: string;
  attitudeTip: string;
  
  // Suggestions
  suggestions: string;
  noSuggestionsFound: string;
  techniques: string;
  helpfulPhrases: string;
  activities: string;
  registerSituation: string;
  
  // Rating Modal
  howEffective: string;
  rateEffectiveness: string;
  registerWithoutRating: string;
  registerRating: string;
  register: string;
  situationRegistered: string;
  situationRegisteredSuccess: string;
  
  // History
  noSituationsRegistered: string;
  noSituationsText: string;
  analyticsByChild: string;
  all: string;
  analyticsFor: string;
  mostCommonAttitudes: string;
  mostEffectiveSuggestions: string;
  recentSituations: string;
  clearAll: string;
  deleteSituation: string;
  
  // Emotional Attitudes
  birra: string;
  silence: string;
  aggressiveness: string;
  crying: string;
  euphoria: string;
  anxiety: string;
  
  // Attitude Descriptions
  birraDesc: string;
  silenceDesc: string;
  aggressivenessDesc: string;
  cryingDesc: string;
  euphoriaDesc: string;
  anxietyDesc: string;
  
  // Step Labels
  child: string;
  attitude: string;
  
  // Common
  back: string;
  close: string;
  ok: string;
  loading: string;
  couldNotLoad: string;
  
  // Languages
  portuguese: string;
  english: string;
  spanish: string;
  french: string;
  
  // Missing translations
  analyticsFor: string;
  analyticsByChild: string;
  all: string;
  mostCommonAttitudes: string;
  mostEffectiveSuggestions: string;
  recentSituations: string;
  clearAll: string;
  deleteSituation: string;
  noSuggestionsFound: string;
  situationRegistered: string;
  situationRegisteredSuccess: string;
  howEffective: string;
  rateEffectiveness: string;
  registerWithoutRating: string;
  register: string;
  registerRating: string;
  registerSituation: string;
  techniques: string;
  helpfulPhrases: string;
  activities: string;
  noSituationsRegistered: string;
  noSituationsText: string;
  
  // Additional translations for emotions screen
  years: string;
  attitudeNotFoundText: string;
  invalidParameters: string;
  couldNotRegisterSituation: string;
}

export const translations: Record<string, Translations> = {
  pt: {
    // Navigation
    home: "Início",
    newSituation: "Nova Situação",
    history: "Histórico",
    manageProfiles: "Gerir Perfis",
    settings: "Definições",
    language: "Idioma",
    
    // Home Screen
    appSubtitle: "Ajude o seu filho a gerir as emoções",
    quickSummary: "Resumo Rápido",
    situations: "Situações",
    children: "Crianças",
    registerFirstSituation: "Registar Primeira Situação",
    
    // Profiles
    childProfiles: "Perfis das Crianças",
    noProfiles: "Nenhum perfil criado",
    noProfilesText: "Crie perfis para as suas crianças para personalizar as sugestões emocionais por idade.",
    createFirstProfile: "Criar Primeiro Perfil",
    profileTip: "Sobre os Perfis",
    profileTipText: "Os perfis ajudam a personalizar as sugestões emocionais com base na idade da criança. Você precisará apenas do nome e idade para começar.",
    editProfile: "Editar perfil de",
    deleteProfile: "Eliminar perfil de",
    confirmDeletion: "Confirmar Eliminação",
    confirmDeleteProfile: "Tem certeza que deseja remover o perfil de",
    cancel: "Cancelar",
    delete: "Eliminar",
    error: "Erro",
    couldNotDeleteProfile: "Não foi possível remover o perfil",
    
    // Create Profile
    createProfile: "Criar Perfil",
    editProfileTitle: "Editar Perfil",
    newProfile: "Novo Perfil",
    childName: "Nome da Criança",
    childNamePlaceholder: "Ex: Maria, João...",
    age: "Idade",
    agePlaceholder: "Ex: 5",
    ageHint: "Entre 0 e 18 anos",
    ageGroupsInfo: "Grupos Etários para Sugestões",
    babies: "Bebés e crianças pequenas",
    preschoolers: "Pré-escolares",
    schoolChildren: "Crianças do ensino básico",
    adolescents: "Adolescentes",
    updateProfile: "Atualizar Perfil",
    saving: "Guardando...",
    success: "Sucesso",
    profileCreated: "criado com sucesso!",
    invalidName: "Por favor, insira o nome da criança",
    invalidAge: "Por favor, insira uma idade válida (0-18 anos)",
    couldNotCreateProfile: "Não foi possível criar o perfil. Tente novamente.",
    
    // New Situation
    noChildrenRegistered: "Nenhuma criança registada",
    noChildrenText: "Para registar uma situação emocional, precisa primeiro de criar um perfil para a sua criança.",
    createChildProfile: "Criar Perfil da Criança",
    selectChild: "Selecione a criança",
    selectChildSubtitle: "Escolha para qual criança deseja registar uma situação emocional",
    howItWorks: "Como funciona?",
    howItWorksSteps: "1. Selecione a criança para quem deseja registar a situação\n2. Escolha a atitude emocional observada\n3. Receba sugestões personalizadas para a idade da criança",
    
    // Select Attitude
    selectAttitude: "Selecionar Atitude",
    whatAttitudeObserved: "Qual atitude observou?",
    selectAttitudeSubtitle: "Selecione a atitude emocional que observou em",
    tip: "Dica",
    attitudeTip: "As atitudes mostradas são adequadas para a idade de",
    
    // Suggestions
    suggestions: "Sugestões",
    noSuggestionsFound: "Nenhuma sugestão encontrada",
    techniques: "Técnicas",
    helpfulPhrases: "Frases Úteis",
    activities: "Atividades",
    registerSituation: "Registar Situação",
    
    // Rating Modal
    howEffective: "Como foi a eficácia?",
    rateEffectiveness: "Avalie como as sugestões funcionaram (opcional)",
    registerWithoutRating: "Registar sem Avaliação",
    registerRating: "Registar Avaliação",
    register: "Registar",
    situationRegistered: "Situação Registada",
    situationRegisteredSuccess: "A situação foi registada com sucesso!",
    
    // History
    noSituationsRegistered: "Nenhuma situação registada",
    noSituationsText: "Comece a registar situações emocionais das suas crianças para ver análises e padrões aqui.",
    analyticsByChild: "Análises por criança:",
    all: "Todas",
    analyticsFor: "Análises para",
    mostCommonAttitudes: "Atitudes Mais Comuns",
    mostEffectiveSuggestions: "Sugestões Mais Eficazes",
    recentSituations: "Situações Recentes",
    clearAll: "Limpar Tudo",
    deleteSituation: "Eliminar esta situação",
    
    // Emotional Attitudes
    birra: "Birra",
    silence: "Silêncio",
    aggressiveness: "Agressividade",
    crying: "Choro",
    euphoria: "Euforia Excessiva",
    anxiety: "Ansiedade",
    
    // Attitude Descriptions
    birraDesc: "Choro intenso, gritos, resistência a instruções",
    silenceDesc: "Retraimento, não comunicação, isolamento",
    aggressivenessDesc: "Comportamento violento, bater, atirar objetos",
    cryingDesc: "Choro prolongado sem motivo aparente",
    euphoriaDesc: "Excitação extrema, hiperatividade, dificuldade em se acalmar",
    anxietyDesc: "Preocupação excessiva, nervosismo, medos",
    
    // Step Labels
    child: "Criança",
    attitude: "Atitude",
    
    // Common
    back: "Voltar",
    close: "Fechar",
    ok: "OK",
    loading: "Carregando...",
    couldNotLoad: "Não foi possível carregar",
    
    // Languages
    portuguese: "Português",
    english: "Inglês",
    spanish: "Espanhol",
    french: "Francês",
    
    // Missing translations - Portuguese
    analyticsFor: "Análises para",
    analyticsByChild: "Análises por criança:",
    all: "Todas",
    mostCommonAttitudes: "Atitudes Mais Comuns",
    mostEffectiveSuggestions: "Sugestões Mais Eficazes",
    recentSituations: "Situações Recentes",
    clearAll: "Limpar Tudo",
    deleteSituation: "Eliminar esta situação",
    noSuggestionsFound: "Nenhuma sugestão encontrada",
    situationRegistered: "Situação Registada",
    situationRegisteredSuccess: "A situação foi registada com sucesso!",
    howEffective: "Como foi a eficácia?",
    rateEffectiveness: "Avalie como as sugestões funcionaram (opcional)",
    registerWithoutRating: "Registar sem Avaliação",
    register: "Registar",
    registerRating: "Registar Avaliação",
    registerSituation: "Registar Situação",
    techniques: "Técnicas",
    helpfulPhrases: "Frases Úteis",
    activities: "Atividades",
    noSituationsRegistered: "Nenhuma situação registada",
    noSituationsText: "Comece a registar situações emocionais das suas crianças para ver análises e padrões aqui.",
    
    // Additional translations for emotions screen
    years: "anos",
    attitudeNotFoundText: "Se não encontrar a atitude específica, escolha a mais próxima.",
    invalidParameters: "Parâmetros inválidos. Por favor, tente novamente a partir do início.",
    couldNotRegisterSituation: "Não foi possível registar a situação",
  },
  
  en: {
    // Navigation
    home: "Home",
    newSituation: "New Situation",
    history: "History",
    manageProfiles: "Manage Profiles",
    settings: "Settings",
    language: "Language",
    
    // Home Screen
    appSubtitle: "Help your child manage emotions",
    quickSummary: "Quick Summary",
    situations: "Situations",
    children: "Children",
    registerFirstSituation: "Register First Situation",
    
    // Profiles
    childProfiles: "Children Profiles",
    noProfiles: "No profiles created",
    noProfilesText: "Create profiles for your children to personalize emotional suggestions by age.",
    createFirstProfile: "Create First Profile",
    profileTip: "About Profiles",
    profileTipText: "Profiles help personalize emotional suggestions based on the child's age. You'll only need the name and age to get started.",
    editProfile: "Edit profile of",
    deleteProfile: "Delete profile of",
    confirmDeletion: "Confirm Deletion",
    confirmDeleteProfile: "Are you sure you want to remove the profile of",
    cancel: "Cancel",
    delete: "Delete",
    error: "Error",
    couldNotDeleteProfile: "Could not remove profile",
    
    // Create Profile
    createProfile: "Create Profile",
    editProfileTitle: "Edit Profile",
    newProfile: "New Profile",
    childName: "Child's Name",
    childNamePlaceholder: "Ex: Mary, John...",
    age: "Age",
    agePlaceholder: "Ex: 5",
    ageHint: "Between 0 and 18 years",
    ageGroupsInfo: "Age Groups for Suggestions",
    babies: "Babies and toddlers",
    preschoolers: "Preschoolers",
    schoolChildren: "School-age children",
    adolescents: "Adolescents",
    updateProfile: "Update Profile",
    saving: "Saving...",
    success: "Success",
    profileCreated: "created successfully!",
    invalidName: "Please enter the child's name",
    invalidAge: "Please enter a valid age (0-18 years)",
    couldNotCreateProfile: "Could not create profile. Please try again.",
    
    // New Situation
    noChildrenRegistered: "No children registered",
    noChildrenText: "To register an emotional situation, you first need to create a profile for your child.",
    createChildProfile: "Create Child Profile",
    selectChild: "Select the child",
    selectChildSubtitle: "Choose which child you want to register an emotional situation for",
    howItWorks: "How it works?",
    howItWorksSteps: "1. Select the child you want to register the situation for\n2. Choose the observed emotional attitude\n3. Receive personalized suggestions for the child's age",
    
    // Select Attitude
    selectAttitude: "Select Attitude",
    whatAttitudeObserved: "What attitude did you observe?",
    selectAttitudeSubtitle: "Select the emotional attitude you observed in",
    tip: "Tip",
    attitudeTip: "The attitudes shown are suitable for the age of",
    
    // Suggestions
    suggestions: "Suggestions",
    noSuggestionsFound: "No suggestions found",
    techniques: "Techniques",
    helpfulPhrases: "Helpful Phrases",
    activities: "Activities",
    registerSituation: "Register Situation",
    
    // Rating Modal
    howEffective: "How effective was it?",
    rateEffectiveness: "Rate how the suggestions worked (optional)",
    registerWithoutRating: "Register without Rating",
    registerRating: "Register Rating",
    register: "Register",
    situationRegistered: "Situation Registered",
    situationRegisteredSuccess: "The situation has been registered successfully!",
    
    // History
    noSituationsRegistered: "No situations registered",
    noSituationsText: "Start registering emotional situations of your children to see analytics and patterns here.",
    analyticsByChild: "Analytics by child:",
    all: "All",
    analyticsFor: "Analytics for",
    mostCommonAttitudes: "Most Common Attitudes",
    mostEffectiveSuggestions: "Most Effective Suggestions",
    recentSituations: "Recent Situations",
    clearAll: "Clear All",
    deleteSituation: "Delete this situation",
    
    // Emotional Attitudes
    birra: "Tantrum",
    silence: "Silence",
    aggressiveness: "Aggressiveness",
    crying: "Crying",
    euphoria: "Excessive Euphoria",
    anxiety: "Anxiety",
    
    // Attitude Descriptions
    birraDesc: "Intense crying, screaming, resistance to instructions",
    silenceDesc: "Withdrawal, non-communication, isolation",
    aggressivenessDesc: "Violent behavior, hitting, throwing objects",
    cryingDesc: "Prolonged crying for no apparent reason",
    euphoriaDesc: "Extreme excitement, hyperactivity, difficulty calming down",
    anxietyDesc: "Excessive worry, nervousness, fears",
    
    // Step Labels
    child: "Child",
    attitude: "Attitude",
    
    // Common
    back: "Back",
    close: "Close",
    ok: "OK",
    loading: "Loading...",
    couldNotLoad: "Could not load",
    
    // Languages
    portuguese: "Portuguese",
    english: "English",
    spanish: "Spanish",
    french: "French",
    
    // Missing translations - English
    analyticsFor: "Analytics for",
    analyticsByChild: "Analytics by child:",
    all: "All",
    mostCommonAttitudes: "Most Common Attitudes",
    mostEffectiveSuggestions: "Most Effective Suggestions",
    recentSituations: "Recent Situations",
    clearAll: "Clear All",
    deleteSituation: "Delete this situation",
    noSuggestionsFound: "No suggestions found",
    situationRegistered: "Situation Registered",
    situationRegisteredSuccess: "The situation has been registered successfully!",
    howEffective: "How effective was it?",
    rateEffectiveness: "Rate how the suggestions worked (optional)",
    registerWithoutRating: "Register without Rating",
    register: "Register",
    registerRating: "Register Rating",
    registerSituation: "Register Situation",
    techniques: "Techniques",
    helpfulPhrases: "Helpful Phrases",
    activities: "Activities",
    noSituationsRegistered: "No situations registered",
    noSituationsText: "Start registering your children's emotional situations to see analysis and patterns here.",
    
    // Additional translations for emotions screen
    years: "years",
    attitudeNotFoundText: "If you don't find the specific attitude, choose the closest one.",
    invalidParameters: "Invalid parameters. Please try again from the beginning.",
    couldNotRegisterSituation: "Could not register the situation",
  },
  
  es: {
    // Navigation
    home: "Inicio",
    newSituation: "Nueva Situación",
    history: "Historial",
    manageProfiles: "Gestionar Perfiles",
    settings: "Configuración",
    language: "Idioma",
    
    // Home Screen
    appSubtitle: "Ayuda a tu hijo a gestionar las emociones",
    quickSummary: "Resumen Rápido",
    situations: "Situaciones",
    children: "Niños",
    registerFirstSituation: "Registrar Primera Situación",
    
    // Profiles
    childProfiles: "Perfiles de los Niños",
    noProfiles: "Ningún perfil creado",
    noProfilesText: "Crea perfiles para tus niños para personalizar las sugerencias emocionales por edad.",
    createFirstProfile: "Crear Primer Perfil",
    profileTip: "Sobre los Perfiles",
    profileTipText: "Los perfiles ayudan a personalizar las sugerencias emocionales basadas en la edad del niño. Solo necesitarás el nombre y la edad para comenzar.",
    editProfile: "Editar perfil de",
    deleteProfile: "Eliminar perfil de",
    confirmDeletion: "Confirmar Eliminación",
    confirmDeleteProfile: "¿Estás seguro de que quieres eliminar el perfil de",
    cancel: "Cancelar",
    delete: "Eliminar",
    error: "Error",
    couldNotDeleteProfile: "No se pudo eliminar el perfil",
    
    // Create Profile
    createProfile: "Crear Perfil",
    editProfileTitle: "Editar Perfil",
    newProfile: "Nuevo Perfil",
    childName: "Nombre del Niño",
    childNamePlaceholder: "Ej: María, Juan...",
    age: "Edad",
    agePlaceholder: "Ej: 5",
    ageHint: "Entre 0 y 18 años",
    ageGroupsInfo: "Grupos de Edad para Sugerencias",
    babies: "Bebés y niños pequeños",
    preschoolers: "Preescolares",
    schoolChildren: "Niños en edad escolar",
    adolescents: "Adolescentes",
    updateProfile: "Actualizar Perfil",
    saving: "Guardando...",
    success: "Éxito",
    profileCreated: "creado exitosamente!",
    invalidName: "Por favor, ingresa el nombre del niño",
    invalidAge: "Por favor, ingresa una edad válida (0-18 años)",
    couldNotCreateProfile: "No se pudo crear el perfil. Inténtalo de nuevo.",
    
    // New Situation
    noChildrenRegistered: "Ningún niño registrado",
    noChildrenText: "Para registrar una situación emocional, primero necesitas crear un perfil para tu niño.",
    createChildProfile: "Crear Perfil del Niño",
    selectChild: "Selecciona el niño",
    selectChildSubtitle: "Elige para qué niño quieres registrar una situación emocional",
    howItWorks: "¿Cómo funciona?",
    howItWorksSteps: "1. Selecciona el niño para quien quieres registrar la situación\n2. Elige la actitud emocional observada\n3. Recibe sugerencias personalizadas para la edad del niño",
    
    // Select Attitude
    selectAttitude: "Seleccionar Actitud",
    whatAttitudeObserved: "¿Qué actitud observaste?",
    selectAttitudeSubtitle: "Selecciona la actitud emocional que observaste en",
    tip: "Consejo",
    attitudeTip: "Las actitudes mostradas son adecuadas para la edad de",
    
    // Suggestions
    suggestions: "Sugerencias",
    noSuggestionsFound: "No se encontraron sugerencias",
    techniques: "Técnicas",
    helpfulPhrases: "Frases Útiles",
    activities: "Actividades",
    registerSituation: "Registrar Situación",
    
    // Rating Modal
    howEffective: "¿Qué tan efectivo fue?",
    rateEffectiveness: "Califica cómo funcionaron las sugerencias (opcional)",
    registerWithoutRating: "Registrar sin Calificación",
    registerRating: "Registrar Calificación",
    register: "Registrar",
    situationRegistered: "Situación Registrada",
    situationRegisteredSuccess: "¡La situación ha sido registrada exitosamente!",
    
    // History
    noSituationsRegistered: "Ninguna situación registrada",
    noSituationsText: "Comienza a registrar situaciones emocionales de tus niños para ver análisis y patrones aquí.",
    analyticsByChild: "Análisis por niño:",
    all: "Todos",
    analyticsFor: "Análisis para",
    mostCommonAttitudes: "Actitudes Más Comunes",
    mostEffectiveSuggestions: "Sugerencias Más Efectivas",
    recentSituations: "Situaciones Recientes",
    clearAll: "Limpiar Todo",
    deleteSituation: "Eliminar esta situación",
    
    // Emotional Attitudes
    birra: "Rabieta",
    silence: "Silencio",
    aggressiveness: "Agresividad",
    crying: "Llanto",
    euphoria: "Euforia Excesiva",
    anxiety: "Ansiedad",
    
    // Attitude Descriptions
    birraDesc: "Llanto intenso, gritos, resistencia a instrucciones",
    silenceDesc: "Retraimiento, no comunicación, aislamiento",
    aggressivenessDesc: "Comportamiento violento, golpear, lanzar objetos",
    cryingDesc: "Llanto prolongado sin razón aparente",
    euphoriaDesc: "Excitación extrema, hiperactividad, dificultad para calmarse",
    anxietyDesc: "Preocupación excesiva, nerviosismo, miedos",
    
    // Step Labels
    child: "Niño",
    attitude: "Actitud",
    
    // Common
    back: "Atrás",
    close: "Cerrar",
    ok: "OK",
    loading: "Cargando...",
    couldNotLoad: "No se pudo cargar",
    
    // Languages
    portuguese: "Portugués",
    english: "Inglés",
    spanish: "Español",
    french: "Francés",
    
    // Additional translations for emotions screen
    years: "años",
    attitudeNotFoundText: "Si no encuentra la actitud específica, elija la más cercana.",
    invalidParameters: "Parámetros inválidos. Por favor, inténtalo de nuevo desde el principio.",
    couldNotRegisterSituation: "No se pudo registrar la situación",
  },
  
  fr: {
    // Navigation
    home: "Accueil",
    newSituation: "Nouvelle Situation",
    history: "Historique",
    manageProfiles: "Gérer les Profils",
    settings: "Paramètres",
    language: "Langue",
    
    // Home Screen
    appSubtitle: "Aidez votre enfant à gérer ses émotions",
    quickSummary: "Résumé Rapide",
    situations: "Situations",
    children: "Enfants",
    registerFirstSituation: "Enregistrer la Première Situation",
    
    // Profiles
    childProfiles: "Profils des Enfants",
    noProfiles: "Aucun profil créé",
    noProfilesText: "Créez des profils pour vos enfants afin de personnaliser les suggestions émotionnelles par âge.",
    createFirstProfile: "Créer le Premier Profil",
    profileTip: "À propos des Profils",
    profileTipText: "Les profils aident à personnaliser les suggestions émotionnelles basées sur l'âge de l'enfant. Vous n'aurez besoin que du nom et de l'âge pour commencer.",
    editProfile: "Modifier le profil de",
    deleteProfile: "Supprimer le profil de",
    confirmDeletion: "Confirmer la Suppression",
    confirmDeleteProfile: "Êtes-vous sûr de vouloir supprimer le profil de",
    cancel: "Annuler",
    delete: "Supprimer",
    error: "Erreur",
    couldNotDeleteProfile: "Impossible de supprimer le profil",
    
    // Create Profile
    createProfile: "Créer un Profil",
    editProfileTitle: "Modifier le Profil",
    newProfile: "Nouveau Profil",
    childName: "Nom de l'Enfant",
    childNamePlaceholder: "Ex: Marie, Jean...",
    age: "Âge",
    agePlaceholder: "Ex: 5",
    ageHint: "Entre 0 et 18 ans",
    ageGroupsInfo: "Groupes d'Âge pour les Suggestions",
    babies: "Bébés et tout-petits",
    preschoolers: "Enfants d'âge préscolaire",
    schoolChildren: "Enfants d'âge scolaire",
    adolescents: "Adolescents",
    updateProfile: "Mettre à Jour le Profil",
    saving: "Enregistrement...",
    success: "Succès",
    profileCreated: "créé avec succès!",
    invalidName: "Veuillez saisir le nom de l'enfant",
    invalidAge: "Veuillez saisir un âge valide (0-18 ans)",
    couldNotCreateProfile: "Impossible de créer le profil. Veuillez réessayer.",
    
    // New Situation
    noChildrenRegistered: "Aucun enfant enregistré",
    noChildrenText: "Pour enregistrer une situation émotionnelle, vous devez d'abord créer un profil pour votre enfant.",
    createChildProfile: "Créer un Profil d'Enfant",
    selectChild: "Sélectionnez l'enfant",
    selectChildSubtitle: "Choisissez pour quel enfant vous souhaitez enregistrer une situation émotionnelle",
    howItWorks: "Comment ça marche?",
    howItWorksSteps: "1. Sélectionnez l'enfant pour qui vous voulez enregistrer la situation\n2. Choisissez l'attitude émotionnelle observée\n3. Recevez des suggestions personnalisées pour l'âge de l'enfant",
    
    // Select Attitude
    selectAttitude: "Sélectionner l'Attitude",
    whatAttitudeObserved: "Quelle attitude avez-vous observée?",
    selectAttitudeSubtitle: "Sélectionnez l'attitude émotionnelle que vous avez observée chez",
    tip: "Conseil",
    attitudeTip: "Les attitudes montrées sont appropriées pour l'âge de",
    
    // Suggestions
    suggestions: "Suggestions",
    noSuggestionsFound: "Aucune suggestion trouvée",
    techniques: "Techniques",
    helpfulPhrases: "Phrases Utiles",
    activities: "Activités",
    registerSituation: "Enregistrer la Situation",
    
    // Rating Modal
    howEffective: "Quelle était l'efficacité?",
    rateEffectiveness: "Évaluez comment les suggestions ont fonctionné (optionnel)",
    registerWithoutRating: "Enregistrer sans Évaluation",
    registerRating: "Enregistrer l'Évaluation",
    register: "Enregistrer",
    situationRegistered: "Situation Enregistrée",
    situationRegisteredSuccess: "La situation a été enregistrée avec succès!",
    
    // History
    noSituationsRegistered: "Aucune situation enregistrée",
    noSituationsText: "Commencez à enregistrer les situations émotionnelles de vos enfants pour voir les analyses et les tendances ici.",
    analyticsByChild: "Analyses par enfant:",
    all: "Tous",
    analyticsFor: "Analyses pour",
    mostCommonAttitudes: "Attitudes les Plus Communes",
    mostEffectiveSuggestions: "Suggestions les Plus Efficaces",
    recentSituations: "Situations Récentes",
    clearAll: "Tout Effacer",
    deleteSituation: "Supprimer cette situation",
    
    // Emotional Attitudes
    birra: "Crise de Colère",
    silence: "Silence",
    aggressiveness: "Agressivité",
    crying: "Pleurs",
    euphoria: "Euphorie Excessive",
    anxiety: "Anxiété",
    
    // Attitude Descriptions
    birraDesc: "Pleurs intenses, cris, résistance aux instructions",
    silenceDesc: "Retrait, non-communication, isolement",
    aggressivenessDesc: "Comportement violent, frapper, lancer des objets",
    cryingDesc: "Pleurs prolongés sans raison apparente",
    euphoriaDesc: "Excitation extrême, hyperactivité, difficulté à se calmer",
    anxietyDesc: "Inquiétude excessive, nervosité, peurs",
    
    // Step Labels
    child: "Enfant",
    attitude: "Attitude",
    
    // Common
    back: "Retour",
    close: "Fermer",
    ok: "OK",
    loading: "Chargement...",
    couldNotLoad: "Impossible de charger",
    
    // Languages
    portuguese: "Portugais",
    english: "Anglais",
    spanish: "Espagnol",
    french: "Français",
    
    // Missing translations - French
    analyticsFor: "Analyses pour",
    analyticsByChild: "Analyses par enfant:",
    all: "Tous",
    mostCommonAttitudes: "Attitudes Les Plus Communes",
    mostEffectiveSuggestions: "Suggestions Les Plus Efficaces",
    recentSituations: "Situations Récentes",
    clearAll: "Tout Effacer",
    deleteSituation: "Supprimer cette situation",
    noSuggestionsFound: "Aucune suggestion trouvée",
    situationRegistered: "Situation Enregistrée",
    situationRegisteredSuccess: "La situation a été enregistrée avec succès!",
    howEffective: "Quelle était l'efficacité?",
    rateEffectiveness: "Évaluez l'efficacité des suggestions (optionnel)",
    registerWithoutRating: "Enregistrer sans Évaluation",
    register: "Enregistrer",
    registerRating: "Enregistrer l'Évaluation",
    registerSituation: "Enregistrer la Situation",
    techniques: "Techniques",
    helpfulPhrases: "Phrases Utiles",
    activities: "Activités",
    noSituationsRegistered: "Aucune situation enregistrée",
    noSituationsText: "Commencez à enregistrer les situations émotionnelles de vos enfants pour voir les analyses et les modèles ici.",
    
    // Additional translations for emotions screen
    years: "ans",
    attitudeNotFoundText: "Si vous ne trouvez pas l'attitude spécifique, choisissez la plus proche.",
    invalidParameters: "Paramètres invalides. Veuillez réessayer depuis le début.",
    couldNotRegisterSituation: "Impossible d'enregistrer la situation",
  }
};

export const getTranslations = (language: string): Translations => {
  return translations[language] || translations.pt;
};