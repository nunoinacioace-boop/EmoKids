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
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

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
    name: str
    description: str
    category: str
    age_groups: List[str]  # ["0-3", "4-6", "7-12", "13-18"]

class Suggestion(BaseModel):
    id: str
    attitude_id: str
    age_group: str
    title: str
    description: str
    techniques: List[str]
    helpful_phrases: List[str]
    activities: List[str]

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
    )
]

# === ROUTES ===

@api_router.get("/")
async def root():
    return {"message": "Family Emotions API", "version": "1.0.0"}

# Child Profile routes
@api_router.post("/children", response_model=ChildProfile)
async def create_child_profile(child_data: ChildProfileCreate):
    child_dict = child_data.dict()
    child_dict["created_at"] = datetime.utcnow()
    child_dict["updated_at"] = datetime.utcnow()
    
    result = await db.children.insert_one(child_dict)
    created_child = await db.children.find_one({"_id": result.inserted_id})
    return ChildProfile(**created_child)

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

@api_router.put("/children/{child_id}", response_model=ChildProfile)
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
    return ChildProfile(**updated_child)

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
async def get_attitudes():
    return EMOTIONAL_ATTITUDES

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
async def get_suggestions_for_child(child_id: str, attitude_id: str):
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
    
    return suggestion

# Situation Records routes
@api_router.post("/situations", response_model=SituationRecord)
async def create_situation_record(situation_data: SituationRecordCreate):
    situation_dict = situation_data.dict()
    situation_dict["created_at"] = datetime.utcnow()
    
    result = await db.situations.insert_one(situation_dict)
    created_situation = await db.situations.find_one({"_id": result.inserted_id})
    return SituationRecord(**created_situation)

@api_router.get("/situations", response_model=List[SituationRecord])
async def get_situations(child_id: str = None, limit: int = 50):
    query = {}
    if child_id:
        query["child_id"] = child_id
    
    situations = await db.situations.find(query).sort("created_at", -1).limit(limit).to_list(limit)
    return [SituationRecord(**situation) for situation in situations]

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