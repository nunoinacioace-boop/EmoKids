from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'family_emotions')

# Handle both local and Atlas connection strings
try:
    client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=5000)
    db = client[db_name]
    print(f"Connected to MongoDB at {mongo_url}")
    print(f"Using database: {db_name}")
except Exception as e:
    print(f"Failed to connect to MongoDB: {e}")
    raise

# Create the main app without a prefix
app = FastAPI(title="Family Emotions API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# MongoDB ObjectId converter for Pydantic v2
class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, validation_info=None):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema, handler):
        field_schema.update(type="string")
        return field_schema

# === MODELS ===

class ChildProfile(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str = Field(..., min_length=1, max_length=50)
    age: int = Field(..., ge=0, le=18)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {
        "validate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str},
        "populate_by_name": True
    }

class ChildProfileCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    age: int = Field(..., ge=0, le=18)

class ChildProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    age: Optional[int] = Field(None, ge=0, le=18)

class EmotionalAttitude(BaseModel):
    id: str
    name: str  # Keep as string, add translations dynamically
    description: str  # Keep as string, add translations dynamically
    category: str
    age_groups: List[str]  # ["0-3", "4-6", "7-12", "13-18"]

class Suggestion(BaseModel):
    id: str
    attitude_id: str
    age_group: str  # "0-3", "4-6", "7-12", "13-18"
    title: str  # Keep as string, add translations dynamically
    description: str  # Keep as string, add translations dynamically
    techniques: List[str]  # Keep as list, add translations dynamically
    helpful_phrases: List[str]  # Keep as list, add translations dynamically
    activities: List[str]  # Keep as list, add translations dynamically

class SituationRecord(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    child_id: str
    attitude_id: str
    suggestion_used_id: Optional[str] = None
    effectiveness_rating: Optional[int] = Field(None, ge=1, le=5)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {
        "validate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }

class SituationRecordCreate(BaseModel):
    child_id: str
    attitude_id: str
    suggestion_used_id: Optional[str] = None
    effectiveness_rating: Optional[int] = Field(None, ge=1, le=5)
    notes: Optional[str] = None

# === TRANSLATION DICTIONARIES ===
ATTITUDE_TRANSLATIONS = {
    "birra": {
        "name": {
            "pt": "Birra",
            "en": "Tantrum",
            "es": "Rabieta", 
            "fr": "Colère"
        },
        "description": {
            "pt": "Choro intenso, gritos, resistência a instruções",
            "en": "Intense crying, screaming, resistance to instructions",
            "es": "Llanto intenso, gritos, resistencia a instrucciones",
            "fr": "Pleurs intenses, cris, résistance aux instructions"
        }
    },
    "silencio": {
        "name": {
            "pt": "Silêncio",
            "en": "Silence",
            "es": "Silencio",
            "fr": "Silence"
        },
        "description": {
            "pt": "Retraimento, não comunicação, isolamento",
            "en": "Withdrawal, non-communication, isolation", 
            "es": "Retraimiento, no comunicación, aislamiento",
            "fr": "Repli sur soi, non-communication, isolement"
        }
    },
    "agressividade": {
        "name": {
            "pt": "Agressividade",
            "en": "Aggression",
            "es": "Agresividad",
            "fr": "Agressivité"
        },
        "description": {
            "pt": "Comportamento violento, bater, atirar objetos",
            "en": "Violent behavior, hitting, throwing objects",
            "es": "Comportamiento violento, golpear, arrojar objetos", 
            "fr": "Comportement violent, frapper, lancer des objets"
        }
    },
    "choro": {
        "name": {
            "pt": "Choro",
            "en": "Crying",
            "es": "Llanto",
            "fr": "Pleurs"
        },
        "description": {
            "pt": "Choro prolongado sem motivo aparente",
            "en": "Prolonged crying without apparent reason",
            "es": "Llanto prolongado sin razón aparente", 
            "fr": "Pleurs prolongés sans raison apparente"
        }
    },
    "euforia": {
        "name": {
            "pt": "Euforia Excessiva",
            "en": "Excessive Euphoria",
            "es": "Euforia Excesiva",
            "fr": "Euphorie Excessive"
        },
        "description": {
            "pt": "Excitação extrema, hiperatividade, dificuldade em se acalmar",
            "en": "Extreme excitement, hyperactivity, difficulty calming down",
            "es": "Excitación extrema, hiperactividad, dificultad para calmarse",
            "fr": "Excitation extrême, hyperactivité, difficulté à se calmer"
        }
    },
    "ansiedade": {
        "name": {
            "pt": "Ansiedade",
            "en": "Anxiety",
            "es": "Ansiedad",
            "fr": "Anxiété"
        },
        "description": {
            "pt": "Preocupação excessiva, nervosismo, medos",
            "en": "Excessive worry, nervousness, fears",
            "es": "Preocupación excesiva, nerviosismo, miedos",
            "fr": "Inquiétude excessive, nervosité, peurs"
        }
    }
}

SUGGESTION_TRANSLATIONS = {
    "birra_0_3": {
        "title": {
            "pt": "Técnicas de Acalmia para Bebés/Crianças Pequenas",
            "en": "Calming Techniques for Babies/Toddlers",
            "es": "Técnicas de Calma para Bebés/Niños Pequeños",
            "fr": "Techniques d'Apaisement pour Bébés/Jeunes Enfants"
        },
        "description": {
            "pt": "Abordagens gentis para gerir birras em idades precoces",
            "en": "Gentle approaches to manage tantrums in early ages",
            "es": "Enfoques suaves para manejar rabietas en edades tempranas",
            "fr": "Approches douces pour gérer les colères en bas âge"
        },
        "techniques": {
            "pt": ["Manter-se calmo e usar tom de voz suave", "Oferecer conforto físico (abraço, colo)", "Distrair com brinquedo ou música", "Estabelecer rotina previsível"],
            "en": ["Stay calm and use a soft voice tone", "Offer physical comfort (hug, lap)", "Distract with toy or music", "Establish predictable routine"],
            "es": ["Mantener la calma y usar un tono de voz suave", "Ofrecer consuelo físico (abrazo, regazo)", "Distraer con juguete o música", "Establecer rutina predecible"],
            "fr": ["Rester calme et utiliser un ton de voix doux", "Offrir du réconfort physique (câlin, genoux)", "Distraire avec un jouet ou de la musique", "Établir une routine prévisible"]
        },
        "helpful_phrases": {
            "pt": ["Eu entendo que estás chateado", "Estou aqui contigo", "Vamos respirar juntos", "Quando te acalmares, podemos brincar"],
            "en": ["I understand you're upset", "I'm here with you", "Let's breathe together", "When you calm down, we can play"],
            "es": ["Entiendo que estás molesto", "Estoy aquí contigo", "Respiremos juntos", "Cuando te calmes, podemos jugar"],
            "fr": ["Je comprends que tu es bouleversé", "Je suis là avec toi", "Respirons ensemble", "Quand tu te calmeras, nous pourrons jouer"]
        },
        "activities": {
            "pt": ["Respiração profunda juntos", "Cantar uma música calmante", "Abraço reconfortante", "Brincadeira sensorial simples"],
            "en": ["Deep breathing together", "Sing a calming song", "Comforting hug", "Simple sensory play"],
            "es": ["Respiración profunda juntos", "Cantar una canción calmante", "Abrazo reconfortante", "Juego sensorial simple"],
            "fr": ["Respiration profonde ensemble", "Chanter une chanson apaisante", "Câlin réconfortant", "Jeu sensoriel simple"]
        }
    },
    "birra_4_6": {
        "title": {
            "pt": "Gestão de Birras em Pré-escolares",
            "en": "Managing Tantrums in Preschoolers", 
            "es": "Manejo de Rabietas en Preescolares",
            "fr": "Gestion des Colères chez les Préscolaires"
        },
        "description": {
            "pt": "Estratégias para crianças que já compreendem melhor as emoções",
            "en": "Strategies for children who better understand emotions",
            "es": "Estrategias para niños que ya comprenden mejor las emociones",
            "fr": "Stratégies pour les enfants qui comprennent mieux les émotions"
        },
        "techniques": {
            "pt": ["Validar os sentimentos da criança", "Dar duas opções limitadas", "Usar timer para transições", "Implementar consequências naturais"],
            "en": ["Validate the child's feelings", "Give two limited options", "Use timer for transitions", "Implement natural consequences"],
            "es": ["Validar los sentimientos del niño", "Dar dos opciones limitadas", "Usar temporizador para transiciones", "Implementar consecuencias naturales"],
            "fr": ["Valider les sentiments de l'enfant", "Donner deux options limitées", "Utiliser un minuteur pour les transitions", "Implémenter des conséquences naturelles"]
        },
        "helpful_phrases": {
            "pt": ["Vejo que estás muito zangado", "Podes escolher entre... ou...", "Quando te sentires melhor, podemos conversar", "Todas as pessoas ficam zangadas às vezes"],
            "en": ["I can see you're very angry", "You can choose between... or...", "When you feel better, we can talk", "Everyone gets angry sometimes"],
            "es": ["Veo que estás muy enojado", "Puedes elegir entre... o...", "Cuando te sientas mejor, podemos hablar", "Todas las personas se enojan a veces"],
            "fr": ["Je vois que tu es très en colère", "Tu peux choisir entre... ou...", "Quand tu te sentiras mieux, nous pourrons parler", "Tout le monde se met en colère parfois"]
        },
        "activities": {
            "pt": ["Desenhar os sentimentos", "Contar até 10 juntos", "Técnica do 'local calmo'", "Jogo de identificar emoções"],
            "en": ["Draw the feelings", "Count to 10 together", "'Calm place' technique", "Emotion identification game"],
            "es": ["Dibujar los sentimientos", "Contar hasta 10 juntos", "Técnica del 'lugar tranquilo'", "Juego de identificar emociones"],
            "fr": ["Dessiner les sentiments", "Compter jusqu'à 10 ensemble", "Technique de l'endroit calme", "Jeu d'identification des émotions"]
        }
    },
    "birra_7_12": {
        "title": {
            "pt": "Estratégias para Gerir Frustração em Crianças Escolares",
            "en": "Strategies for Managing Frustration in School-Age Children",
            "es": "Estrategias para Gestionar la Frustración en Niños en Edad Escolar",
            "fr": "Stratégies pour Gérer la Frustration chez les Enfants d'Âge Scolaire"
        },
        "description": {
            "pt": "Abordagens para crianças que conseguem verbalizar melhor as emoções",
            "en": "Approaches for children who can better verbalize emotions",
            "es": "Enfoques para niños que pueden verbalizar mejor las emociones",
            "fr": "Approches pour les enfants qui peuvent mieux verbaliser les émotions"
        },
        "techniques": {
            "pt": ["Conversar sobre as causas da frustração", "Ensinar técnicas de autorregulação", "Estabelecer limites claros mas flexíveis", "Envolver na resolução de problemas"],
            "en": ["Discuss the causes of frustration", "Teach self-regulation techniques", "Establish clear but flexible limits", "Involve in problem-solving"],
            "es": ["Conversar sobre las causas de la frustración", "Enseñar técnicas de autorregulación", "Establecer límites claros pero flexibles", "Involucrar en la resolución de problemas"],
            "fr": ["Discuter des causes de la frustration", "Enseigner des techniques d'autorégulation", "Établir des limites claires mais flexibles", "Impliquer dans la résolution de problèmes"]
        },
        "helpful_phrases": {
            "pt": ["Percebo que isto é muito frustrante para ti", "Vamos pensar numa solução juntos", "É normal sentires-te assim às vezes", "Que tal tentarmos uma abordagem diferente?"],
            "en": ["I understand this is very frustrating for you", "Let's think of a solution together", "It's normal to feel this way sometimes", "How about we try a different approach?"],
            "es": ["Entiendo que esto es muy frustrante para ti", "Pensemos en una solución juntos", "Es normal sentirse así a veces", "¿Qué tal si probamos un enfoque diferente?"],
            "fr": ["Je comprends que c'est très frustrant pour toi", "Pensons à une solution ensemble", "C'est normal de se sentir ainsi parfois", "Et si on essayait une approche différente?"]
        },
        "activities": {
            "pt": ["Exercícios de respiração profunda", "Escrever sobre os sentimentos", "Atividade física para libertar tensão", "Técnicas de mindfulness adaptadas"],
            "en": ["Deep breathing exercises", "Writing about feelings", "Physical activity to release tension", "Adapted mindfulness techniques"],
            "es": ["Ejercicios de respiración profunda", "Escribir sobre los sentimientos", "Actividad física para liberar tensión", "Técnicas de mindfulness adaptadas"],
            "fr": ["Exercices de respiration profonde", "Écrire sur les sentiments", "Activité physique pour libérer la tension", "Techniques de pleine conscience adaptées"]
        }
    },
    "silencio_4_6": {
        "title": {
            "pt": "Encorajar Comunicação em Crianças Retraídas",
            "en": "Encouraging Communication in Withdrawn Children",
            "es": "Fomentar la Comunicación en Niños Retraídos",
            "fr": "Encourager la Communication chez les Enfants Renfermés"
        },
        "description": {
            "pt": "Formas gentis de conectar com crianças silenciosas",
            "en": "Gentle ways to connect with silent children",
            "es": "Formas suaves de conectar con niños silenciosos",
            "fr": "Façons douces de se connecter avec les enfants silencieux"
        },
        "techniques": {
            "pt": ["Respeitar o espaço da criança", "Usar atividades não-verbais", "Fazer perguntas abertas simples", "Ser paciente e disponível"],
            "en": ["Respect the child's space", "Use non-verbal activities", "Ask simple open-ended questions", "Be patient and available"],
            "es": ["Respetar el espacio del niño", "Usar actividades no verbales", "Hacer preguntas abiertas simples", "Ser paciente y disponible"],
            "fr": ["Respecter l'espace de l'enfant", "Utiliser des activités non verbales", "Poser des questions ouvertes simples", "Être patient et disponible"]
        },
        "helpful_phrases": {
            "pt": ["Estou aqui se quiseres conversar", "Não precisas falar agora se não quiseres", "Posso sentar-me contigo?", "Quando estiveres pronto, podes contar-me"],
            "en": ["I'm here if you want to talk", "You don't have to talk now if you don't want to", "Can I sit with you?", "When you're ready, you can tell me"],
            "es": ["Estoy aquí si quieres hablar", "No tienes que hablar ahora si no quieres", "¿Puedo sentarme contigo?", "Cuando estés listo, puedes contarme"],
            "fr": ["Je suis là si tu veux parler", "Tu n'as pas besoin de parler maintenant si tu ne veux pas", "Puis-je m'asseoir avec toi?", "Quand tu seras prêt, tu peux me dire"]
        },
        "activities": {
            "pt": ["Desenhar juntos", "Brincar com plasticina", "Ler um livro lado a lado", "Ouvir música relaxante"],
            "en": ["Draw together", "Play with playdough", "Read a book side by side", "Listen to relaxing music"],
            "es": ["Dibujar juntos", "Jugar con plastilina", "Leer un libro lado a lado", "Escuchar música relajante"],
            "fr": ["Dessiner ensemble", "Jouer avec de la pâte à modeler", "Lire un livre côte à côte", "Écouter de la musique relaxante"]
        }
    },
    "silencio_7_12": {
        "title": {
            "pt": "Conectar com Crianças Introvertidas ou Preocupadas",
            "en": "Connecting with Introverted or Worried Children",
            "es": "Conectar con Niños Introvertidos o Preocupados",
            "fr": "Se Connecter avec les Enfants Introvertis ou Inquiets"
        },
        "description": {
            "pt": "Estratégias para crianças que preferem processar internamente",
            "en": "Strategies for children who prefer to process internally",
            "es": "Estrategias para niños que prefieren procesar internamente",
            "fr": "Stratégies pour les enfants qui préfèrent traiter intérieurement"
        },
        "techniques": {
            "pt": ["Oferecer múltiplas formas de expressão", "Criar momentos de qualidade sem pressão", "Validar a necessidade de espaço", "Usar perguntas indiretas e abertas"],
            "en": ["Offer multiple forms of expression", "Create quality moments without pressure", "Validate the need for space", "Use indirect and open questions"],
            "es": ["Ofrecer múltiples formas de expresión", "Crear momentos de calidad sin presión", "Validar la necesidad de espacio", "Usar preguntas indirectas y abiertas"],
            "fr": ["Offrir plusieurs formes d'expression", "Créer des moments de qualité sans pression", "Valider le besoin d'espace", "Utiliser des questions indirectes et ouvertes"]
        },
        "helpful_phrases": {
            "pt": ["Não tens que falar sobre isso agora", "Estou disponível quando precisares", "Às vezes é bom ter tempo para pensar", "Posso ajudar-te de alguma forma?"],
            "en": ["You don't have to talk about it now", "I'm available when you need", "Sometimes it's good to have time to think", "Can I help you in any way?"],
            "es": ["No tienes que hablar de eso ahora", "Estoy disponible cuando necesites", "A veces es bueno tener tiempo para pensar", "¿Puedo ayudarte de alguna manera?"],
            "fr": ["Tu n'as pas à en parler maintenant", "Je suis disponible quand tu as besoin", "Parfois c'est bon d'avoir du temps pour réfléchir", "Puis-je t'aider d'une manière quelconque?"]
        },
        "activities": {
            "pt": ["Atividades criativas (desenho, escrita)", "Caminhadas sem pressão para falar", "Jogos que não requerem conversa", "Tempo de qualidade lado a lado"],
            "en": ["Creative activities (drawing, writing)", "Walks without pressure to talk", "Games that don't require conversation", "Quality time side by side"],
            "es": ["Actividades creativas (dibujo, escritura)", "Caminatas sin presión para hablar", "Juegos que no requieren conversación", "Tiempo de calidad lado a lado"],
            "fr": ["Activités créatives (dessin, écriture)", "Promenades sans pression pour parler", "Jeux qui ne nécessitent pas de conversation", "Temps de qualité côte à côte"]
        }
    },
    "choro_0_3": {
        "title": {
            "pt": "Confortar Bebés que Choram",
            "en": "Comforting Crying Babies",
            "es": "Consolar Bebés que Lloran",
            "fr": "Réconforter les Bébés qui Pleurent"
        },
        "description": {
            "pt": "Técnicas de consolação para os mais pequenos",
            "en": "Consolation techniques for the little ones",
            "es": "Técnicas de consuelo para los más pequeños",
            "fr": "Techniques de réconfort pour les tout-petits"
        },
        "techniques": {
            "pt": ["Verificar necessidades básicas (fome, fralda, sono)", "Usar movimento rítmico (embalar)", "Som calmante (susurros, música suave)", "Contacto pele a pele"],
            "en": ["Check basic needs (hunger, diaper, sleep)", "Use rhythmic movement (rocking)", "Calming sound (whispers, soft music)", "Skin-to-skin contact"],
            "es": ["Verificar necesidades básicas (hambre, pañal, sueño)", "Usar movimiento rítmico (mecer)", "Sonido calmante (susurros, música suave)", "Contacto piel con piel"],
            "fr": ["Vérifier les besoins de base (faim, couche, sommeil)", "Utiliser des mouvements rythmiques (bercer)", "Son apaisant (chuchotements, musique douce)", "Contact peau à peau"]
        },
        "helpful_phrases": {
            "pt": ["Está tudo bem, mamã/papá está aqui", "Eu sei, eu sei...", "Vamos ver o que precisas", "Estás seguro comigo"],
            "en": ["It's okay, mommy/daddy is here", "I know, I know...", "Let's see what you need", "You're safe with me"],
            "es": ["Está bien, mamá/papá está aquí", "Lo sé, lo sé...", "Veamos qué necesitas", "Estás seguro conmigo"],
            "fr": ["C'est bon, maman/papa est là", "Je sais, je sais...", "Voyons ce dont tu as besoin", "Tu es en sécurité avec moi"]
        },
        "activities": {
            "pt": ["Embalar suavemente", "Massagem relaxante", "Cantar nana", "Passeio ao ar livre"],
            "en": ["Rock gently", "Relaxing massage", "Sing lullaby", "Outdoor walk"],
            "es": ["Mecer suavemente", "Masaje relajante", "Cantar nana", "Paseo al aire libre"],
            "fr": ["Bercer doucement", "Massage relaxant", "Chanter berceuse", "Promenade en plein air"]
        }
    },
    "choro_4_6": {
        "title": {
            "pt": "Consolação Empática para Pré-escolares",
            "en": "Empathetic Consolation for Preschoolers",
            "es": "Consuelo Empático para Preescolares",
            "fr": "Consolation Empathique pour les Préscolaires"
        },
        "description": {
            "pt": "Ajudar crianças a processar emoções intensas",
            "en": "Help children process intense emotions",
            "es": "Ayudar a los niños a procesar emociones intensas",
            "fr": "Aider les enfants à traiter les émotions intenses"
        },
        "techniques": {
            "pt": ["Validar as emoções sem tentar 'resolver'", "Oferecer conforto físico se desejado", "Ajudar a nomear os sentimentos", "Esperar o momento certo para conversar"],
            "en": ["Validate emotions without trying to 'fix'", "Offer physical comfort if desired", "Help name the feelings", "Wait for the right moment to talk"],
            "es": ["Validar las emociones sin intentar 'resolver'", "Ofrecer consuelo físico si lo desea", "Ayudar a nombrar los sentimientos", "Esperar el momento adecuado para conversar"],
            "fr": ["Valider les émotions sans essayer de 'résoudre'", "Offrir du réconfort physique si souhaité", "Aider à nommer les sentiments", "Attendre le bon moment pour parler"]
        },
        "helpful_phrases": {
            "pt": ["Vejo que estás muito triste", "Está bem chorar quando nos sentimos assim", "Queres um abraço?", "Vou ficar aqui contigo"],
            "en": ["I can see you're very sad", "It's okay to cry when we feel this way", "Do you want a hug?", "I'll stay here with you"],
            "es": ["Veo que estás muy triste", "Está bien llorar cuando nos sentimos así", "¿Quieres un abrazo?", "Me quedaré aquí contigo"],
            "fr": ["Je vois que tu es très triste", "C'est normal de pleurer quand on se sent ainsi", "Tu veux un câlin?", "Je vais rester ici avec toi"]
        },
        "activities": {
            "pt": ["Abraço consolador", "Desenhar os sentimentos", "Ouvir música calmante", "Ler uma história reconfortante"],
            "en": ["Comforting hug", "Draw the feelings", "Listen to calming music", "Read a comforting story"],
            "es": ["Abrazo reconfortante", "Dibujar los sentimientos", "Escuchar música calmante", "Leer una historia reconfortante"],
            "fr": ["Câlin réconfortant", "Dessiner les sentiments", "Écouter de la musique apaisante", "Lire une histoire réconfortante"]
        }
    },
    "choro_7_12": {
        "title": {
            "pt": "Apoio Emocional para Crianças Escolares",
            "en": "Emotional Support for School-Age Children",
            "es": "Apoyo Emocional para Niños en Edad Escolar",
            "fr": "Soutien Émotionnel pour les Enfants d'Âge Scolaire"
        },
        "description": {
            "pt": "Estratégias para crianças que conseguem expressar melhor as causas",
            "en": "Strategies for children who can better express the causes",
            "es": "Estrategias para niños que pueden expresar mejor las causas",
            "fr": "Stratégies pour les enfants qui peuvent mieux exprimer les causes"
        },
        "techniques": {
            "pt": ["Escutar ativamente sem julgamento", "Ajudar a identificar gatilhos emocionais", "Ensinar estratégias de coping", "Validar a intensidade dos sentimentos"],
            "en": ["Listen actively without judgment", "Help identify emotional triggers", "Teach coping strategies", "Validate the intensity of feelings"],
            "es": ["Escuchar activamente sin juzgar", "Ayudar a identificar desencadenantes emocionales", "Enseñar estrategias de afrontamiento", "Validar la intensidad de los sentimientos"],
            "fr": ["Écouter activement sans jugement", "Aider à identifier les déclencheurs émotionnels", "Enseigner des stratégies d'adaptation", "Valider l'intensité des sentiments"]
        },
        "helpful_phrases": {
            "pt": ["Parece que algo te está a preocupar muito", "Queres falar sobre o que aconteceu?", "Os teus sentimentos são importantes", "Vamos descobrir o que te pode ajudar"],
            "en": ["It seems something is worrying you a lot", "Do you want to talk about what happened?", "Your feelings are important", "Let's find out what can help you"],
            "es": ["Parece que algo te está preocupando mucho", "¿Quieres hablar de lo que pasó?", "Tus sentimientos son importantes", "Descubramos qué puede ayudarte"],
            "fr": ["Il semble que quelque chose te préoccupe beaucoup", "Veux-tu parler de ce qui s'est passé?", "Tes sentiments sont importants", "Découvrons ce qui peut t'aider"]
        },
        "activities": {
            "pt": ["Conversa empática e escuta ativa", "Diário emocional", "Exercícios de relaxamento", "Atividade física suave (caminhada)"],
            "en": ["Empathetic conversation and active listening", "Emotional journal", "Relaxation exercises", "Gentle physical activity (walking)"],
            "es": ["Conversación empática y escucha activa", "Diario emocional", "Ejercicios de relajación", "Actividad física suave (caminata)"],
            "fr": ["Conversation empathique et écoute active", "Journal émotionnel", "Exercices de relaxation", "Activité physique douce (marche)"]
        }
    },
    "agressividade_4_6": {
        "title": {
            "pt": "Gerir Comportamento Agressivo",
            "en": "Managing Aggressive Behavior",
            "es": "Gestionar Comportamiento Agresivo",
            "fr": "Gérer le Comportement Agressif"
        },
        "description": {
            "pt": "Estratégias para redirecionar agressividade de forma construtiva",
            "en": "Strategies to redirect aggression constructively",
            "es": "Estrategias para redirigir la agresividad de forma constructiva",
            "fr": "Stratégies pour rediriger l'agressivité de manière constructive"
        },
        "techniques": {
            "pt": ["Manter-se calmo e firme", "Remover a criança da situação", "Ensinar formas alternativas de expressar raiva", "Estabelecer limites claros"],
            "en": ["Stay calm and firm", "Remove the child from the situation", "Teach alternative ways to express anger", "Establish clear limits"],
            "es": ["Mantener la calma y firmeza", "Sacar al niño de la situación", "Enseñar formas alternativas de expresar ira", "Establecer límites claros"],
            "fr": ["Rester calme et ferme", "Retirer l'enfant de la situation", "Enseigner des moyens alternatifs d'exprimer la colère", "Établir des limites claires"]
        },
        "helpful_phrases": {
            "pt": ["Não podes bater, mas podes dizer que estás zangado", "Vou manter-te e aos outros seguros", "Quando te acalmares, podemos resolver isto", "A tua raiva é válida, mas precisamos de formas seguras de a expressar"],
            "en": ["You can't hit, but you can say you're angry", "I will keep you and others safe", "When you calm down, we can solve this", "Your anger is valid, but we need safe ways to express it"],
            "es": ["No puedes golpear, pero puedes decir que estás enojado", "Mantendré seguros a ti y a los demás", "Cuando te calmes, podemos resolver esto", "Tu ira es válida, pero necesitamos formas seguras de expresarla"],
            "fr": ["Tu ne peux pas frapper, mais tu peux dire que tu es en colère", "Je vais te garder en sécurité, toi et les autres", "Quand tu te calmeras, nous pourrons résoudre cela", "Ta colère est valide, mais nous avons besoin de moyens sûrs pour l'exprimer"]
        },
        "activities": {
            "pt": ["Socar uma almofada", "Correr ou fazer exercício", "Desenhar a raiva", "Respiração de 'soprar velas'"],
            "en": ["Punch a pillow", "Run or exercise", "Draw the anger", "Blow out candles breathing"],
            "es": ["Golpear una almohada", "Correr o hacer ejercicio", "Dibujar la ira", "Respiración de 'soplar velas'"],
            "fr": ["Frapper un oreiller", "Courir ou faire de l'exercice", "Dessiner la colère", "Respiration de 'souffler les bougies'"]
        }
    },
    "agressividade_7_12": {
        "title": {
            "pt": "Canalização Construtiva da Raiva",
            "en": "Constructive Channeling of Anger",
            "es": "Canalización Constructiva de la Ira",
            "fr": "Canalisation Constructive de la Colère"
        },
        "description": {
            "pt": "Ensinar autorregulação e expressão saudável da raiva",
            "en": "Teaching self-regulation and healthy anger expression",
            "es": "Enseñar autorregulación y expresión saludable de la ira",
            "fr": "Enseigner l'autorégulation et l'expression saine de la colère"
        },
        "techniques": {
            "pt": ["Identificar sinais de aviso da raiva", "Ensinar técnicas de pausa e reflexão", "Praticar comunicação assertiva", "Estabelecer consequências claras"],
            "en": ["Identify anger warning signs", "Teach pause and reflection techniques", "Practice assertive communication", "Establish clear consequences"],
            "es": ["Identificar señales de advertencia de la ira", "Enseñar técnicas de pausa y reflexión", "Practicar comunicación asertiva", "Establecer consecuencias claras"],
            "fr": ["Identifier les signes avant-coureurs de la colère", "Enseigner des techniques de pause et de réflexion", "Pratiquer la communication assertive", "Établir des conséquences claires"]
        },
        "helpful_phrases": {
            "pt": ["Percebo que estás muito zangado, mas bater não resolve", "Vamos parar e respirar antes de reagir", "Como podes expressar isso com palavras?", "Que estratégia queres tentar desta vez?"],
            "en": ["I understand you're very angry, but hitting doesn't solve it", "Let's stop and breathe before reacting", "How can you express that with words?", "What strategy do you want to try this time?"],
            "es": ["Entiendo que estás muy enojado, pero golpear no resuelve", "Vamos a parar y respirar antes de reaccionar", "¿Cómo puedes expresar eso con palabras?", "¿Qué estrategia quieres intentar esta vez?"],
            "fr": ["Je comprends que tu es très en colère, mais frapper ne résout pas", "Arrêtons-nous et respirons avant de réagir", "Comment peux-tu exprimer cela avec des mots?", "Quelle stratégie veux-tu essayer cette fois?"]
        },
        "activities": {
            "pt": ["Técnica do 'semáforo emocional'", "Escrever sobre a raiva", "Exercício físico intenso", "Role-play de situações difíceis"],
            "en": ["Emotional traffic light technique", "Write about anger", "Intense physical exercise", "Role-play difficult situations"],
            "es": ["Técnica del 'semáforo emocional'", "Escribir sobre la ira", "Ejercicio físico intenso", "Juego de roles de situaciones difíciles"],
            "fr": ["Technique du 'feu de circulation émotionnel'", "Écrire sur la colère", "Exercice physique intense", "Jeu de rôle de situations difficiles"]
        }
    },
    "euforia_4_6": {
        "title": {
            "pt": "Canalizar Energia Excessiva",
            "en": "Channeling Excessive Energy",
            "es": "Canalizar Energía Excesiva",
            "fr": "Canaliser l'Énergie Excessive"
        },
        "description": {
            "pt": "Ajudar crianças muito excitadas a encontrar equilíbrio",
            "en": "Help very excited children find balance",
            "es": "Ayudar a niños muy excitados a encontrar equilibrio",
            "fr": "Aider les enfants très excités à trouver l'équilibre"
        },
        "techniques": {
            "pt": ["Criar atividades físicas estruturadas", "Estabelecer momentos de calma obrigatórios", "Usar técnicas de respiração", "Reduzir estímulos do ambiente"],
            "en": ["Create structured physical activities", "Establish mandatory calm moments", "Use breathing techniques", "Reduce environmental stimuli"],
            "es": ["Crear actividades físicas estructuradas", "Establecer momentos de calma obligatorios", "Usar técnicas de respiración", "Reducir estímulos del ambiente"],
            "fr": ["Créer des activités physiques structurées", "Établir des moments de calme obligatoires", "Utiliser des techniques de respiration", "Réduire les stimuli environnementaux"]
        },
        "helpful_phrases": {
            "pt": ["Vejo que tens muita energia!", "Vamos usar essa energia de forma divertida", "Agora é hora de acalmar o corpo", "Respira comigo para te sentires melhor"],
            "en": ["I see you have a lot of energy!", "Let's use that energy in a fun way", "Now it's time to calm the body", "Breathe with me to feel better"],
            "es": ["¡Veo que tienes mucha energía!", "Usemos esa energía de forma divertida", "Ahora es hora de calmar el cuerpo", "Respira conmigo para sentirte mejor"],
            "fr": ["Je vois que tu as beaucoup d'énergie!", "Utilisons cette énergie de manière amusante", "Maintenant il est temps de calmer le corps", "Respire avec moi pour te sentir mieux"]
        },
        "activities": {
            "pt": ["Dança livre seguida de relaxamento", "Corrida no jardim", "Yoga para crianças", "Atividade sensorial calmante"],
            "en": ["Free dance followed by relaxation", "Running in the garden", "Yoga for children", "Calming sensory activity"],
            "es": ["Baile libre seguido de relajación", "Correr en el jardín", "Yoga para niños", "Actividad sensorial calmante"],
            "fr": ["Danse libre suivie de relaxation", "Course dans le jardin", "Yoga pour enfants", "Activité sensorielle apaisante"]
        }
    },
    "euforia_7_12": {
        "title": {
            "pt": "Autorregulação e Controlo de Impulsos",
            "en": "Self-Regulation and Impulse Control",
            "es": "Autorregulación y Control de Impulsos",
            "fr": "Autorégulation et Contrôle des Impulsions"
        },
        "description": {
            "pt": "Ensinar crianças a gerir excitement e hiperatividade",
            "en": "Teach children to manage excitement and hyperactivity",
            "es": "Enseñar a los niños a gestionar la excitación y la hiperactividad",
            "fr": "Apprendre aux enfants à gérer l'excitation et l'hyperactivité"
        },
        "techniques": {
            "pt": ["Praticar técnicas de autorregulação", "Criar rotinas de 'arrefecimento'", "Usar timers para atividades", "Ensinar consciência corporal"],
            "en": ["Practice self-regulation techniques", "Create cool-down routines", "Use timers for activities", "Teach body awareness"],
            "es": ["Practicar técnicas de autorregulación", "Crear rutinas de 'enfriamiento'", "Usar temporizadores para actividades", "Enseñar conciencia corporal"],
            "fr": ["Pratiquer des techniques d'autorégulation", "Créer des routines de 'refroidissement'", "Utiliser des minuteries pour les activités", "Enseigner la conscience corporelle"]
        },
        "helpful_phrases": {
            "pt": ["Pareces muito animado! Como podemos canalizar essa energia?", "Vamos tentar acalmar o corpo e a mente", "Consegues sentir como o teu coração está a bater?", "Que tal tentarmos uma atividade mais calma?"],
            "en": ["You seem very excited! How can we channel that energy?", "Let's try to calm the body and mind", "Can you feel how your heart is beating?", "How about we try a calmer activity?"],
            "es": ["¡Pareces muy emocionado! ¿Cómo podemos canalizar esa energía?", "Intentemos calmar el cuerpo y la mente", "¿Puedes sentir cómo late tu corazón?", "¿Qué tal si probamos una actividad más tranquila?"],
            "fr": ["Tu sembles très excité! Comment pouvons-nous canaliser cette énergie?", "Essayons de calmer le corps et l'esprit", "Peux-tu sentir comment ton cœur bat?", "Et si on essayait une activité plus calme?"]
        },
        "activities": {
            "pt": ["Exercícios de mindfulness", "Atividade física seguida de relaxamento", "Técnicas de respiração 4-7-8", "Desenho ou escrita livre"],
            "en": ["Mindfulness exercises", "Physical activity followed by relaxation", "4-7-8 breathing techniques", "Free drawing or writing"],
            "es": ["Ejercicios de mindfulness", "Actividad física seguida de relajación", "Técnicas de respiración 4-7-8", "Dibujo o escritura libre"],
            "fr": ["Exercices de pleine conscience", "Activité physique suivie de relaxation", "Techniques de respiration 4-7-8", "Dessin ou écriture libre"]
        }
    },
    "ansiedade_7_12": {
        "title": {
            "pt": "Gestão de Preocupações e Medos",
            "en": "Managing Worries and Fears",
            "es": "Gestión de Preocupaciones y Miedos",
            "fr": "Gestion des Inquiétudes et des Peurs"
        },
        "description": {
            "pt": "Estratégias para crianças que experienciam ansiedade",
            "en": "Strategies for children experiencing anxiety",
            "es": "Estrategias para niños que experimentan ansiedad",
            "fr": "Stratégies pour les enfants qui vivent de l'anxiété"
        },
        "techniques": {
            "pt": ["Validar preocupações sem minimizar", "Ensinar técnicas de respiração", "Criar planos de enfrentamento", "Praticar exposição gradual a medos"],
            "en": ["Validate concerns without minimizing", "Teach breathing techniques", "Create coping plans", "Practice gradual exposure to fears"],
            "es": ["Validar preocupaciones sin minimizar", "Enseñar técnicas de respiración", "Crear planes de afrontamiento", "Practicar exposición gradual a miedos"],
            "fr": ["Valider les préoccupations sans minimiser", "Enseigner des techniques de respiration", "Créer des plans d'adaptation", "Pratiquer l'exposition graduelle aux peurs"]
        },
        "helpful_phrases": {
            "pt": ["Entendo que te sintas preocupado", "Vamos pensar no que realmente pode acontecer", "Já passaste por situações difíceis antes", "Que estratégias te costumam ajudar?"],
            "en": ["I understand you feel worried", "Let's think about what can really happen", "You've been through difficult situations before", "What strategies usually help you?"],
            "es": ["Entiendo que te sientas preocupado", "Pensemos en lo que realmente puede pasar", "Ya has pasado por situaciones difíciles antes", "¿Qué estrategias suelen ayudarte?"],
            "fr": ["Je comprends que tu te sentes inquiet", "Pensons à ce qui peut vraiment arriver", "Tu as déjà traversé des situations difficiles", "Quelles stratégies t'aident habituellement?"]
        },
        "activities": {
            "pt": ["Caixa de ferramentas de ansiedade", "Exercícios de respiração quadrada", "Técnica dos '5 sentidos'", "Planeamento de situações temidas"],
            "en": ["Anxiety toolbox", "Square breathing exercises", "'5 senses' technique", "Planning feared situations"],
            "es": ["Caja de herramientas de ansiedad", "Ejercicios de respiración cuadrada", "Técnica de los '5 sentidos'", "Planificación de situaciones temidas"],
            "fr": ["Boîte à outils d'anxiété", "Exercices de respiration carrée", "Technique des '5 sens'", "Planification des situations redoutées"]
        }
    },
    "ansiedade_13_18": {
        "title": {
            "pt": "Apoio a Adolescentes com Ansiedade",
            "en": "Supporting Adolescents with Anxiety",
            "es": "Apoyo a Adolescentes con Ansiedad",
            "fr": "Soutien aux Adolescents avec Anxiété"
        },
        "description": {
            "pt": "Estratégias para lidar com ansiedade na adolescência",
            "en": "Strategies for dealing with anxiety in adolescence",
            "es": "Estrategias para lidiar con la ansiedad en la adolescencia",
            "fr": "Stratégies pour faire face à l'anxiété à l'adolescence"
        },
        "techniques": {
            "pt": ["Promover autonomia no coping", "Ensinar técnicas de reestruturação cognitiva", "Incentivar atividade física regular", "Criar rede de apoio social"],
            "en": ["Promote autonomy in coping", "Teach cognitive restructuring techniques", "Encourage regular physical activity", "Create social support network"],
            "es": ["Promover autonomía en el afrontamiento", "Enseñar técnicas de reestructuración cognitiva", "Fomentar actividad física regular", "Crear red de apoyo social"],
            "fr": ["Promouvoir l'autonomie dans l'adaptation", "Enseigner des techniques de restructuration cognitive", "Encourager l'activité physique régulière", "Créer un réseau de soutien social"]
        },
        "helpful_phrases": {
            "pt": ["A ansiedade é mais comum do que pensas", "Tens ferramentas para lidar com isto", "Não tens que enfrentar isto sozinho", "É corajoso pedires ajuda quando precisas"],
            "en": ["Anxiety is more common than you think", "You have tools to deal with this", "You don't have to face this alone", "It's brave to ask for help when you need it"],
            "es": ["La ansiedad es más común de lo que piensas", "Tienes herramientas para lidiar con esto", "No tienes que enfrentar esto solo", "Es valiente pedir ayuda cuando la necesitas"],
            "fr": ["L'anxiété est plus courante que tu ne le penses", "Tu as des outils pour faire face à cela", "Tu n'as pas à affronter cela seul", "C'est courageux de demander de l'aide quand tu en as besoin"]
        },
        "activities": {
            "pt": ["Apps de meditação e mindfulness", "Diário de pensamentos e sentimentos", "Atividade física de escolha", "Técnicas de relaxamento progressivo"],
            "en": ["Meditation and mindfulness apps", "Thoughts and feelings journal", "Physical activity of choice", "Progressive relaxation techniques"],
            "es": ["Apps de meditación y mindfulness", "Diario de pensamientos y sentimientos", "Actividad física de elección", "Técnicas de relajación progresiva"],
            "fr": ["Applications de méditation et pleine conscience", "Journal de pensées et sentiments", "Activité physique au choix", "Techniques de relaxation progressive"]
        }
    }
}

def translate_attitude(attitude: EmotionalAttitude, language: str = "pt") -> dict:
    """Translate attitude to requested language"""
    translated = attitude.dict()
    if attitude.id in ATTITUDE_TRANSLATIONS:
        translations = ATTITUDE_TRANSLATIONS[attitude.id]
        translated["name"] = translations["name"].get(language, attitude.name)
        translated["description"] = translations["description"].get(language, attitude.description)
    return translated

def translate_suggestion(suggestion: Suggestion, language: str = "pt") -> dict:
    """Translate suggestion to requested language"""
    translated = suggestion.dict()
    if suggestion.id in SUGGESTION_TRANSLATIONS:
        translations = SUGGESTION_TRANSLATIONS[suggestion.id]
        translated["title"] = translations["title"].get(language, suggestion.title)
        translated["description"] = translations["description"].get(language, suggestion.description)
        translated["techniques"] = translations["techniques"].get(language, suggestion.techniques)
        translated["helpful_phrases"] = translations["helpful_phrases"].get(language, suggestion.helpful_phrases)
        translated["activities"] = translations["activities"].get(language, suggestion.activities)
    return translated

# === PRE-DEFINED DATA ===

EMOTIONAL_ATTITUDES = [
    EmotionalAttitude(
        id="birra",
        name="Birra",
        description="Choro intenso, gritos, resistência a instruções",
        category="resistencia",
        age_groups=["0-3", "4-6", "7-12"]
    ),
    EmotionalAttitude(
        id="silencio",
        name="Silêncio",
        description="Retraimento, não comunicação, isolamento",
        category="retraimento",
        age_groups=["4-6", "7-12", "13-18"]
    ),
    EmotionalAttitude(
        id="agressividade",
        name="Agressividade",
        description="Comportamento violento, bater, atirar objetos",
        category="agressao",
        age_groups=["4-6", "7-12", "13-18"]
    ),
    EmotionalAttitude(
        id="choro",
        name="Choro",
        description="Choro prolongado sem motivo aparente",
        category="tristeza",
        age_groups=["0-3", "4-6", "7-12"]
    ),
    EmotionalAttitude(
        id="euforia",
        name="Euforia Excessiva",
        description="Excitação extrema, hiperatividade, dificuldade em se acalmar",
        category="excitacao",
        age_groups=["4-6", "7-12", "13-18"]
    ),
    EmotionalAttitude(
        id="ansiedade",
        name="Ansiedade",
        description="Preocupação excessiva, nervosismo, medos",
        category="ansiedade",
        age_groups=["7-12", "13-18"]
    ),
]

SUGGESTIONS = [
    # Birra - 0-3 anos
    Suggestion(
        id="birra_0_3",
        attitude_id="birra",
        age_group="0-3",
        title="Técnicas de Acalmia para Bebés/Crianças Pequenas",
        description="Abordagens gentis para gerir birras em idades precoces",
        techniques=[
            "Manter-se calmo e usar tom de voz suave",
            "Oferecer conforto físico (abraço, colo)",
            "Distrair com brinquedo ou música",
            "Estabelecer rotina previsível"
        ],
        helpful_phrases=[
            "Eu entendo que estás chateado",
            "Estou aqui contigo",
            "Vamos respirar juntos",
            "Quando te acalmares, podemos brincar"
        ],
        activities=[
            "Respiração profunda juntos",
            "Cantar uma música calmante",
            "Abraço reconfortante",
            "Brincadeira sensorial simples"
        ]
    ),
    # Birra - 4-6 anos
    Suggestion(
        id="birra_4_6",
        attitude_id="birra",
        age_group="4-6",
        title="Gestão de Birras em Pré-escolares",
        description="Estratégias para crianças que já compreendem melhor as emoções",
        techniques=[
            "Validar os sentimentos da criança",
            "Dar duas opções limitadas",
            "Usar timer para transições",
            "Implementar consequências naturais"
        ],
        helpful_phrases=[
            "Vejo que estás muito zangado",
            "Podes escolher entre... ou...",
            "Quando te sentires melhor, podemos conversar",
            "Todas as pessoas ficam zangadas às vezes"
        ],
        activities=[
            "Desenhar os sentimentos",
            "Contar até 10 juntos",
            "Técnica do 'local calmo'",
            "Jogo de identificar emoções"
        ]
    ),
    # Birra - 7-12 anos
    Suggestion(
        id="birra_7_12",
        attitude_id="birra",
        age_group="7-12",
        title="Estratégias para Gerir Frustração em Crianças Escolares",
        description="Abordagens para crianças que conseguem verbalizar melhor as emoções",
        techniques=[
            "Conversar sobre as causas da frustração",
            "Ensinar técnicas de autorregulação",
            "Estabelecer limites claros mas flexíveis",
            "Envolver na resolução de problemas"
        ],
        helpful_phrases=[
            "Percebo que isto é muito frustrante para ti",
            "Vamos pensar numa solução juntos",
            "É normal sentires-te assim às vezes",
            "Que tal tentarmos uma abordagem diferente?"
        ],
        activities=[
            "Exercícios de respiração profunda",
            "Escrever sobre os sentimentos",
            "Atividade física para libertar tensão",
            "Técnicas de mindfulness adaptadas"
        ]
    ),
    # Silêncio - 4-6 anos
    Suggestion(
        id="silencio_4_6",
        attitude_id="silencio",
        age_group="4-6",
        title="Encorajar Comunicação em Crianças Retraídas",
        description="Formas gentis de conectar com crianças silenciosas",
        techniques=[
            "Respeitar o espaço da criança",
            "Usar atividades não-verbais",
            "Fazer perguntas abertas simples",
            "Ser paciente e disponível"
        ],
        helpful_phrases=[
            "Estou aqui se quiseres conversar",
            "Não precisas falar agora se não quiseres",
            "Posso sentar-me contigo?",
            "Quando estiveres pronto, podes contar-me"
        ],
        activities=[
            "Desenhar juntos",
            "Brincar com plasticina",
            "Ler um livro lado a lado",
            "Ouvir música relaxante"
        ]
    ),
    # Silêncio - 7-12 anos
    Suggestion(
        id="silencio_7_12",
        attitude_id="silencio",
        age_group="7-12",
        title="Conectar com Crianças Introvertidas ou Preocupadas",
        description="Estratégias para crianças que preferem processar internamente",
        techniques=[
            "Oferecer múltiplas formas de expressão",
            "Criar momentos de qualidade sem pressão",
            "Validar a necessidade de espaço",
            "Usar perguntas indiretas e abertas"
        ],
        helpful_phrases=[
            "Não tens que falar sobre isso agora",
            "Estou disponível quando precisares",
            "Às vezes é bom ter tempo para pensar",
            "Posso ajudar-te de alguma forma?"
        ],
        activities=[
            "Atividades criativas (desenho, escrita)",
            "Caminhadas sem pressão para falar",
            "Jogos que não requerem conversa",
            "Tempo de qualidade lado a lado"
        ]
    ),
    # Choro - 0-3 anos
    Suggestion(
        id="choro_0_3",
        attitude_id="choro",
        age_group="0-3",
        title="Confortar Bebés que Choram",
        description="Técnicas de consolação para os mais pequenos",
        techniques=[
            "Verificar necessidades básicas (fome, fralda, sono)",
            "Usar movimento rítmico (embalar)",
            "Som calmante (susurros, música suave)",
            "Contacto pele a pele"
        ],
        helpful_phrases=[
            "Está tudo bem, mamã/papá está aqui",
            "Eu sei, eu sei...",
            "Vamos ver o que precisas",
            "Estás seguro comigo"
        ],
        activities=[
            "Embalar suavemente",
            "Massagem relaxante",
            "Cantar nana",
            "Passeio ao ar livre"
        ]
    ),
    # Choro - 4-6 anos
    Suggestion(
        id="choro_4_6",
        attitude_id="choro",
        age_group="4-6",
        title="Consolação Empática para Pré-escolares",
        description="Ajudar crianças a processar emoções intensas",
        techniques=[
            "Validar as emoções sem tentar 'resolver'",
            "Oferecer conforto físico se desejado",
            "Ajudar a nomear os sentimentos",
            "Esperar o momento certo para conversar"
        ],
        helpful_phrases=[
            "Vejo que estás muito triste",
            "Está bem chorar quando nos sentimos assim",
            "Queres um abraço?",
            "Vou ficar aqui contigo"
        ],
        activities=[
            "Abraço consolador",
            "Desenhar os sentimentos",
            "Ouvir música calmante",
            "Ler uma história reconfortante"
        ]
    ),
    # Choro - 7-12 anos
    Suggestion(
        id="choro_7_12",
        attitude_id="choro",
        age_group="7-12",
        title="Apoio Emocional para Crianças Escolares",
        description="Estratégias para crianças que conseguem expressar melhor as causas",
        techniques=[
            "Escutar ativamente sem julgamento",
            "Ajudar a identificar gatilhos emocionais",
            "Ensinar estratégias de coping",
            "Validar a intensidade dos sentimentos"
        ],
        helpful_phrases=[
            "Parece que algo te está a preocupar muito",
            "Queres falar sobre o que aconteceu?",
            "Os teus sentimentos são importantes",
            "Vamos descobrir o que te pode ajudar"
        ],
        activities=[
            "Conversa empática e escuta ativa",
            "Diário emocional",
            "Exercícios de relaxamento",
            "Atividade física suave (caminhada)"
        ]
    ),
    # Agressividade - 4-6 anos
    Suggestion(
        id="agressividade_4_6",
        attitude_id="agressividade",
        age_group="4-6",
        title="Gerir Comportamento Agressivo",
        description="Estratégias para redirecionar agressividade de forma construtiva",
        techniques=[
            "Manter-se calmo e firme",
            "Remover a criança da situação",
            "Ensinar formas alternativas de expressar raiva",
            "Estabelecer limites claros"
        ],
        helpful_phrases=[
            "Não podes bater, mas podes dizer que estás zangado",
            "Vou manter-te e aos outros seguros",
            "Quando te acalmares, podemos resolver isto",
            "A tua raiva é válida, mas precisamos de formas seguras de a expressar"
        ],
        activities=[
            "Socar uma almofada",
            "Correr ou fazer exercício",
            "Desenhar a raiva",
            "Respiração de 'soprar velas'"
        ]
    ),
    # Agressividade - 7-12 anos
    Suggestion(
        id="agressividade_7_12",
        attitude_id="agressividade",
        age_group="7-12",
        title="Canalização Construtiva da Raiva",
        description="Ensinar autorregulação e expressão saudável da raiva",
        techniques=[
            "Identificar sinais de aviso da raiva",
            "Ensinar técnicas de pausa e reflexão",
            "Praticar comunicação assertiva",
            "Estabelecer consequências claras"
        ],
        helpful_phrases=[
            "Percebo que estás muito zangado, mas bater não resolve",
            "Vamos parar e respirar antes de reagir",
            "Como podes expressar isso com palavras?",
            "Que estratégia queres tentar desta vez?"
        ],
        activities=[
            "Técnica do 'semáforo emocional'",
            "Escrever sobre a raiva",
            "Exercício físico intenso",
            "Role-play de situações difíceis"
        ]
    ),
    # Euforia - 4-6 anos
    Suggestion(
        id="euforia_4_6",
        attitude_id="euforia",
        age_group="4-6",
        title="Canalizar Energia Excessiva",
        description="Ajudar crianças muito excitadas a encontrar equilíbrio",
        techniques=[
            "Criar atividades físicas estruturadas",
            "Estabelecer momentos de calma obrigatórios",
            "Usar técnicas de respiração",
            "Reduzir estímulos do ambiente"
        ],
        helpful_phrases=[
            "Vejo que tens muita energia!",
            "Vamos usar essa energia de forma divertida",
            "Agora é hora de acalmar o corpo",
            "Respira comigo para te sentires melhor"
        ],
        activities=[
            "Dança livre seguida de relaxamento",
            "Corrida no jardim",
            "Yoga para crianças",
            "Atividade sensorial calmante"
        ]
    ),
    # Euforia - 7-12 anos
    Suggestion(
        id="euforia_7_12",
        attitude_id="euforia",
        age_group="7-12",
        title="Autorregulação e Controlo de Impulsos",
        description="Ensinar crianças a gerir excitement e hiperatividade",
        techniques=[
            "Praticar técnicas de autorregulação",
            "Criar rotinas de 'arrefecimento'",
            "Usar timers para atividades",
            "Ensinar consciência corporal"
        ],
        helpful_phrases=[
            "Pareces muito animado! Como podemos canalizar essa energia?",
            "Vamos tentar acalmar o corpo e a mente",
            "Consegues sentir como o teu coração está a bater?",
            "Que tal tentarmos uma atividade mais calma?"
        ],
        activities=[
            "Exercícios de mindfulness",
            "Atividade física seguida de relaxamento",
            "Técnicas de respiração 4-7-8",
            "Desenho ou escrita livre"
        ]
    ),
    # Ansiedade - 7-12 anos
    Suggestion(
        id="ansiedade_7_12",
        attitude_id="ansiedade",
        age_group="7-12",
        title="Gestão de Preocupações e Medos",
        description="Estratégias para crianças que experienciam ansiedade",
        techniques=[
            "Validar preocupações sem minimizar",
            "Ensinar técnicas de respiração",
            "Criar planos de enfrentamento",
            "Praticar exposição gradual a medos"
        ],
        helpful_phrases=[
            "Entendo que te sintas preocupado",
            "Vamos pensar no que realmente pode acontecer",
            "Já passaste por situações difíceis antes",
            "Que estratégias te costumam ajudar?"
        ],
        activities=[
            "Caixa de ferramentas de ansiedade",
            "Exercícios de respiração quadrada",
            "Técnica dos '5 sentidos'",
            "Planeamento de situações temidas"
        ]
    ),
    # Ansiedade - 13-18 anos
    Suggestion(
        id="ansiedade_13_18",
        attitude_id="ansiedade",
        age_group="13-18",
        title="Apoio a Adolescentes com Ansiedade",
        description="Estratégias para lidar com ansiedade na adolescência",
        techniques=[
            "Promover autonomia no coping",
            "Ensinar técnicas de reestruturação cognitiva",
            "Incentivar atividade física regular",
            "Criar rede de apoio social"
        ],
        helpful_phrases=[
            "A ansiedade é mais comum do que pensas",
            "Tens ferramentas para lidar com isto",
            "Não tens que enfrentar isto sozinho",
            "É corajoso pedires ajuda quando precisas"
        ],
        activities=[
            "Apps de meditação e mindfulness",
            "Diário de pensamentos e sentimentos",
            "Atividade física de escolha",
            "Técnicas de relaxamento progressivo"
        ]
    )
]

# === ROUTES ===

@api_router.get("/")
async def root():
    try:
        # Test MongoDB connection
        await client.admin.command('ping')
        return {
            "message": "Family Emotions API is running", 
            "version": "1.0.0",
            "database": "connected",
            "mongo_url": mongo_url.replace(mongo_url.split('@')[0] + '@' if '@' in mongo_url else '', '****@') if '@' in mongo_url else mongo_url
        }
    except Exception as e:
        return {
            "message": "Family Emotions API is running", 
            "version": "1.0.0",
            "database": "error",
            "error": str(e)
        }

# Child Profile routes
@api_router.post("/children")
async def create_child_profile(child_data: ChildProfileCreate):
    child_dict = child_data.dict()
    child_dict["created_at"] = datetime.utcnow()
    child_dict["updated_at"] = datetime.utcnow()
    
    result = await db.children.insert_one(child_dict)
    created_child = await db.children.find_one({"_id": result.inserted_id})
    
    # Convert to JSON-serializable format like in get_children
    child_response = {
        "id": str(created_child["_id"]),
        "name": created_child["name"],
        "age": created_child["age"],
        "created_at": created_child["created_at"].isoformat() if created_child.get("created_at") else None,
        "updated_at": created_child["updated_at"].isoformat() if created_child.get("updated_at") else None
    }
    return child_response

@api_router.get("/children")
async def get_children():
    children = await db.children.find().sort("created_at", -1).to_list(100)
    # Convert to JSON-serializable format with id field
    result = []
    for child in children:
        child_data = {
            "id": str(child["_id"]),
            "name": child["name"],
            "age": child["age"],
            "created_at": child["created_at"].isoformat() if child.get("created_at") else None,
            "updated_at": child["updated_at"].isoformat() if child.get("updated_at") else None
        }
        result.append(child_data)
    return result

@api_router.get("/children/{child_id}")
async def get_child(child_id: str):
    if not ObjectId.is_valid(child_id):
        raise HTTPException(status_code=400, detail="Invalid child ID format")
    
    child = await db.children.find_one({"_id": ObjectId(child_id)})
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")
    
    # Convert to JSON-serializable format
    child_data = {
        "id": str(child["_id"]),
        "name": child["name"],
        "age": child["age"],
        "created_at": child["created_at"].isoformat() if child.get("created_at") else None,
        "updated_at": child["updated_at"].isoformat() if child.get("updated_at") else None
    }
    return child_data

@api_router.put("/children/{child_id}")
async def update_child(child_id: str, child_data: ChildProfileUpdate):
    if not ObjectId.is_valid(child_id):
        raise HTTPException(status_code=400, detail="Invalid child ID format")
    
    update_dict = {k: v for k, v in child_data.dict().items() if v is not None}
    if update_dict:
        update_dict["updated_at"] = datetime.utcnow()
        await db.children.update_one({"_id": ObjectId(child_id)}, {"$set": update_dict})
    
    updated_child = await db.children.find_one({"_id": ObjectId(child_id)})
    if not updated_child:
        raise HTTPException(status_code=404, detail="Child not found")
    
    # Convert to JSON-serializable format like other endpoints
    child_response = {
        "id": str(updated_child["_id"]),
        "name": updated_child["name"],
        "age": updated_child["age"],
        "created_at": updated_child["created_at"].isoformat() if updated_child.get("created_at") else None,
        "updated_at": updated_child["updated_at"].isoformat() if updated_child.get("updated_at") else None
    }
    return child_response

@api_router.delete("/children/{child_id}")
async def delete_child(child_id: str):
    if not ObjectId.is_valid(child_id):
        raise HTTPException(status_code=400, detail="Invalid child ID format")
    
    result = await db.children.delete_one({"_id": ObjectId(child_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Child not found")
    return {"message": "Child deleted successfully"}

# Emotional Attitudes routes
@api_router.get("/attitudes", response_model=List[EmotionalAttitude])
async def get_attitudes(lang: str = "pt"):
    """Get all emotional attitudes with translations"""
    translated_attitudes = []
    for attitude in EMOTIONAL_ATTITUDES:
        translated = translate_attitude(attitude, lang)
        translated_attitudes.append(translated)
    return translated_attitudes

@api_router.get("/attitudes/{attitude_id}", response_model=EmotionalAttitude)
async def get_attitude(attitude_id: str):
    attitude = next((att for att in EMOTIONAL_ATTITUDES if att.id == attitude_id), None)
    if not attitude:
        raise HTTPException(status_code=404, detail="Attitude not found")
    return attitude

# Suggestions routes
@api_router.get("/suggestions")
async def get_suggestions(attitude_id: str = None, age_group: str = None):
    filtered_suggestions = SUGGESTIONS
    
    if attitude_id:
        filtered_suggestions = [s for s in filtered_suggestions if s.attitude_id == attitude_id]
    
    if age_group:
        filtered_suggestions = [s for s in filtered_suggestions if s.age_group == age_group]
    
    return filtered_suggestions

@api_router.get("/suggestions/{child_id}/{attitude_id}")
async def get_suggestions_for_child(child_id: str, attitude_id: str, lang: str = "pt"):
    # Get child to determine age group
    if not ObjectId.is_valid(child_id):
        raise HTTPException(status_code=400, detail="Invalid child ID format")
    
    child = await db.children.find_one({"_id": ObjectId(child_id)})
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")
    
    # Determine age group
    age = child["age"]
    if age <= 3:
        age_group = "0-3"
    elif age <= 6:
        age_group = "4-6"
    elif age <= 12:
        age_group = "7-12"
    else:
        age_group = "13-18"
    
    # Find matching suggestion
    suggestion = next((s for s in SUGGESTIONS 
                      if s.attitude_id == attitude_id and s.age_group == age_group), None)
    
    if not suggestion:
        raise HTTPException(status_code=404, detail="No suggestion found for this combination")
    
    # Translate the suggestion
    translated_suggestion = translate_suggestion(suggestion, lang)
    return translated_suggestion

# Situation Records routes
@api_router.post("/situations", response_model=SituationRecord)
async def create_situation_record(situation_data: SituationRecordCreate):
    situation_dict = situation_data.dict()
    situation_dict["created_at"] = datetime.utcnow()
    
    result = await db.situations.insert_one(situation_dict)
    created_situation = await db.situations.find_one({"_id": result.inserted_id})
    return SituationRecord(**created_situation)

@api_router.get("/situations")
async def get_situations(child_id: str = None, limit: int = 50):
    query = {}
    if child_id:
        query["child_id"] = child_id
    
    situations = await db.situations.find(query).sort("created_at", -1).limit(limit).to_list(limit)
    
    # Convert to JSON-serializable format with id field like other endpoints
    result = []
    for situation in situations:
        situation_data = {
            "id": str(situation["_id"]),
            "child_id": situation["child_id"],
            "attitude_id": situation["attitude_id"],
            "suggestion_used_id": situation.get("suggestion_used_id"),
            "effectiveness_rating": situation.get("effectiveness_rating"),
            "notes": situation.get("notes"),
            "created_at": situation["created_at"].isoformat() if situation.get("created_at") else None
        }
        result.append(situation_data)
    return result

@api_router.delete("/situations/{situation_id}")
async def delete_situation(situation_id: str):
    if not ObjectId.is_valid(situation_id):
        raise HTTPException(status_code=400, detail="Invalid situation ID format")
    
    result = await db.situations.delete_one({"_id": ObjectId(situation_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Situation not found")
    return {"message": "Situation deleted successfully"}

@api_router.delete("/situations/child/{child_id}")
async def delete_child_situations(child_id: str):
    """Delete all situations for a specific child"""
    result = await db.situations.delete_many({"child_id": child_id})
    return {"message": f"Deleted {result.deleted_count} situations for child"}

@api_router.delete("/situations")
async def delete_all_situations():
    """Delete all situations from the database"""
    result = await db.situations.delete_many({})
    return {"message": f"Deleted {result.deleted_count} situations total"}

@api_router.get("/analytics/child/{child_id}")
async def get_child_analytics(child_id: str):
    if not ObjectId.is_valid(child_id):
        raise HTTPException(status_code=400, detail="Invalid child ID format")
    
    # Get all situations for this child
    situations = await db.situations.find({"child_id": child_id}).to_list(1000)
    
    if not situations:
        return {
            "total_situations": 0,
            "most_common_attitudes": [],
            "most_effective_suggestions": [],
            "recent_patterns": []
        }
    
    # Analyze patterns
    attitude_counts = {}
    effectiveness_by_suggestion = {}
    
    for situation in situations:
        # Count attitudes
        attitude_id = situation["attitude_id"]
        attitude_counts[attitude_id] = attitude_counts.get(attitude_id, 0) + 1
        
        # Track effectiveness
        if situation.get("suggestion_used_id") and situation.get("effectiveness_rating"):
            suggestion_id = situation["suggestion_used_id"]
            rating = situation["effectiveness_rating"]
            if suggestion_id not in effectiveness_by_suggestion:
                effectiveness_by_suggestion[suggestion_id] = []
            effectiveness_by_suggestion[suggestion_id].append(rating)
    
    # Most common attitudes
    most_common_attitudes = sorted(attitude_counts.items(), key=lambda x: x[1], reverse=True)[:5]
    
    # Most effective suggestions (by average rating)
    most_effective_suggestions = []
    for suggestion_id, ratings in effectiveness_by_suggestion.items():
        avg_rating = sum(ratings) / len(ratings)
        most_effective_suggestions.append({
            "suggestion_id": suggestion_id,
            "average_rating": round(avg_rating, 2),
            "usage_count": len(ratings)
        })
    most_effective_suggestions.sort(key=lambda x: x["average_rating"], reverse=True)
    
    # Convert recent patterns to JSON-serializable format
    recent_patterns = []
    for situation in situations[:10]:
        pattern = {
            "id": str(situation["_id"]),
            "child_id": situation["child_id"],
            "attitude_id": situation["attitude_id"],
            "suggestion_used_id": situation.get("suggestion_used_id"),
            "effectiveness_rating": situation.get("effectiveness_rating"),
            "notes": situation.get("notes"),
            "created_at": situation["created_at"].isoformat() if situation.get("created_at") else None
        }
        recent_patterns.append(pattern)
    
    return {
        "total_situations": len(situations),
        "most_common_attitudes": most_common_attitudes,
        "most_effective_suggestions": most_effective_suggestions[:5],
        "recent_patterns": recent_patterns
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()