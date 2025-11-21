from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ Models ============

class OwnerProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    bio: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OwnerProfileCreate(BaseModel):
    name: str
    bio: str

class SlamEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    friend_name: str
    favorite_memory: str
    funniest_moment: str
    describing_word: str
    song: str
    message_to_future: str
    signature: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    theme: str = "notebook"  # notebook, polaroid, cassette, diary, scrapbook
    vibe_summary: Optional[str] = None

class SlamEntryCreate(BaseModel):
    owner_id: str
    friend_name: str
    favorite_memory: str
    funniest_moment: str
    describing_word: str
    song: str
    message_to_future: str
    signature: str
    theme: Optional[str] = "notebook"
    shareable_link_id: Optional[str] = None

class ShareableLink(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    personal_note: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    used: bool = False

class ShareableLinkCreate(BaseModel):
    owner_id: str
    personal_note: str

class Feedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slam_entry_id: str
    rating: str  # happy, satisfied, neutral, disappointed, angry
    comment: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FeedbackCreate(BaseModel):
    slam_entry_id: str
    rating: str
    comment: Optional[str] = None

class MessagePolishRequest(BaseModel):
    message: str

class MessagePolishResponse(BaseModel):
    original: str
    polished: str

class NostalgiaResponse(BaseModel):
    top_messages: List[str]
    funniest_moments: List[str]
    common_words: List[str]
    nostalgia_story: str

# ============ AI Helper Functions ============

async def polish_message(message: str) -> str:
    """Polish a simple message into something more heartfelt using AI"""
    try:
        api_key = os.environ.get('GEMINI_API_KEY')
        if not api_key:
            return message
        
        chat = LlmChat(
            api_key=api_key,
            session_id="message-polisher",
            system_message="You are a heartfelt message writer. Transform simple messages into warm, nostalgic, and emotional messages that feel genuine and personal. Keep it concise (1-2 sentences) and maintain the original sentiment."
        ).with_model("gemini", "gemini-2.5-pro")
        
        user_message = UserMessage(
            text=f"Transform this message into something more heartfelt and nostalgic: '{message}'"
        )
        
        response = await chat.send_message(user_message)
        return response.strip()
    except Exception as e:
        logger.error(f"Error polishing message: {e}")
        return message

async def generate_vibe_summary(slam_entry: dict) -> str:
    """Generate a one-line vibe summary for a slam entry"""
    try:
        api_key = os.environ.get('GEMINI_API_KEY')
        if not api_key:
            return "A beautiful memory preserved."
        
        chat = LlmChat(
            api_key=api_key,
            session_id="vibe-summary",
            system_message="You are an emotional analyzer. Create a single, poetic one-line summary that captures the vibe and essence of a friendship based on slam book responses. Be warm, insightful, and nostalgic."
        ).with_model("gemini", "gemini-2.5-pro")
        
        context = f"""Friend: {slam_entry['friend_name']}
Memory: {slam_entry['favorite_memory']}
Funny moment: {slam_entry['funniest_moment']}
Describing word: {slam_entry['describing_word']}
Song: {slam_entry['song']}
Message: {slam_entry['message_to_future']}"""
        
        user_message = UserMessage(
            text=f"Create a one-line vibe summary for this friendship:\n{context}"
        )
        
        response = await chat.send_message(user_message)
        return response.strip()
    except Exception as e:
        logger.error(f"Error generating vibe summary: {e}")
        return "A beautiful memory preserved."

async def generate_nostalgia_mode(slam_entries: List[dict]) -> NostalgiaResponse:
    """Generate a comprehensive nostalgia summary from all slams"""
    try:
        api_key = os.environ.get('GEMINI_API_KEY')
        if not api_key or len(slam_entries) == 0:
            return NostalgiaResponse(
                top_messages=[],
                funniest_moments=[],
                common_words=[],
                nostalgia_story="Your slam book is waiting for memories."
            )
        
        chat = LlmChat(
            api_key=api_key,
            session_id="nostalgia-mode",
            system_message="You are a memory curator. Analyze slam book entries and create a warm, emotional summary that captures patterns, common themes, and the essence of the person through their friends' eyes."
        ).with_model("gemini", "gemini-2.5-pro")
        
        # Prepare context
        slam_context = "\n\n".join([
            f"Friend {i+1} ({s['friend_name']}):\n- Memory: {s['favorite_memory']}\n- Funny: {s['funniest_moment']}\n- Word: {s['describing_word']}\n- Message: {s['message_to_future']}"
            for i, s in enumerate(slam_entries[:10])  # Limit to 10 for token efficiency
        ])
        
        user_message = UserMessage(
            text=f"""Analyze these slam book entries and provide:
1. Top 3 sweetest/most meaningful messages
2. Top 3 funniest incidents mentioned
3. Most common words used to describe the person (3-5 words)
4. A nostalgic story paragraph (3-4 sentences) capturing who this person is through their friends' eyes

Slam entries:\n{slam_context}

Provide response in this exact format:
TOP_MESSAGES: message1 | message2 | message3
FUNNY_MOMENTS: moment1 | moment2 | moment3
COMMON_WORDS: word1, word2, word3, word4, word5
NOSTALGIA_STORY: [your paragraph here]"""
        )
        
        response = await chat.send_message(user_message)
        
        # Parse response
        lines = response.split('\n')
        top_messages = []
        funny_moments = []
        common_words = []
        nostalgia_story = ""
        
        for line in lines:
            if line.startswith('TOP_MESSAGES:'):
                top_messages = [m.strip() for m in line.replace('TOP_MESSAGES:', '').split('|')]
            elif line.startswith('FUNNY_MOMENTS:'):
                funny_moments = [m.strip() for m in line.replace('FUNNY_MOMENTS:', '').split('|')]
            elif line.startswith('COMMON_WORDS:'):
                common_words = [w.strip() for w in line.replace('COMMON_WORDS:', '').split(',')]
            elif line.startswith('NOSTALGIA_STORY:'):
                nostalgia_story = line.replace('NOSTALGIA_STORY:', '').strip()
        
        return NostalgiaResponse(
            top_messages=top_messages[:3],
            funniest_moments=funny_moments[:3],
            common_words=common_words[:5],
            nostalgia_story=nostalgia_story or "Every memory in your slam book tells a story of friendship and connection."
        )
    except Exception as e:
        logger.error(f"Error generating nostalgia mode: {e}")
        return NostalgiaResponse(
            top_messages=[],
            funniest_moments=[],
            common_words=[],
            nostalgia_story="Your slam book holds precious memories."
        )

# ============ Routes ============

@api_router.get("/")
async def root():
    return {"message": "Welcome to Rememry API"}

# Owner Profile
@api_router.post("/owner/profile", response_model=OwnerProfile)
async def create_owner_profile(input: OwnerProfileCreate):
    # Check if owner already exists
    existing = await db.owner_profile.find_one({}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Owner profile already exists")
    
    profile = OwnerProfile(**input.model_dump())
    doc = profile.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.owner_profile.insert_one(doc)
    return profile

@api_router.get("/owner/profile", response_model=OwnerProfile)
async def get_owner_profile():
    profile = await db.owner_profile.find_one({}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Owner profile not found")
    
    if isinstance(profile['created_at'], str):
        profile['created_at'] = datetime.fromisoformat(profile['created_at'])
    return profile

# Slam Entries
@api_router.post("/slams", response_model=SlamEntry)
async def create_slam_entry(input: SlamEntryCreate):
    # If this is from a shareable link, mark link as used
    if input.shareable_link_id:
        await db.shareable_links.update_one(
            {"id": input.shareable_link_id},
            {"$set": {"used": True}}
        )
    
    slam_dict = input.model_dump()
    slam_dict.pop('shareable_link_id', None)
    slam = SlamEntry(**slam_dict)
    
    doc = slam.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.slam_entries.insert_one(doc)
    
    # Generate vibe summary asynchronously
    try:
        vibe = await generate_vibe_summary(doc)
        await db.slam_entries.update_one(
            {"id": slam.id},
            {"$set": {"vibe_summary": vibe}}
        )
        slam.vibe_summary = vibe
    except Exception as e:
        logger.error(f"Error generating vibe summary: {e}")
    
    return slam

@api_router.get("/slams", response_model=List[SlamEntry])
async def get_slam_entries(owner_id: str):
    slams = await db.slam_entries.find({"owner_id": owner_id}, {"_id": 0}).to_list(1000)
    for slam in slams:
        if isinstance(slam['created_at'], str):
            slam['created_at'] = datetime.fromisoformat(slam['created_at'])
    return slams

@api_router.get("/slams/{slam_id}", response_model=SlamEntry)
async def get_slam_entry(slam_id: str):
    slam = await db.slam_entries.find_one({"id": slam_id}, {"_id": 0})
    if not slam:
        raise HTTPException(status_code=404, detail="Slam entry not found")
    
    if isinstance(slam['created_at'], str):
        slam['created_at'] = datetime.fromisoformat(slam['created_at'])
    return slam

# Shareable Links
@api_router.post("/shareable-links", response_model=ShareableLink)
async def create_shareable_link(input: ShareableLinkCreate):
    link = ShareableLink(**input.model_dump())
    doc = link.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.shareable_links.insert_one(doc)
    return link

@api_router.get("/shareable-links/{link_id}", response_model=ShareableLink)
async def get_shareable_link(link_id: str):
    link = await db.shareable_links.find_one({"id": link_id}, {"_id": 0})
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    if isinstance(link['created_at'], str):
        link['created_at'] = datetime.fromisoformat(link['created_at'])
    return link

# Feedback
@api_router.post("/feedback", response_model=Feedback)
async def create_feedback(input: FeedbackCreate):
    feedback = Feedback(**input.model_dump())
    doc = feedback.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.feedback.insert_one(doc)
    return feedback

# AI Features
@api_router.post("/ai/polish-message", response_model=MessagePolishResponse)
async def polish_message_endpoint(input: MessagePolishRequest):
    polished = await polish_message(input.message)
    return MessagePolishResponse(original=input.message, polished=polished)

@api_router.get("/ai/nostalgia-mode", response_model=NostalgiaResponse)
async def nostalgia_mode(owner_id: str):
    slams = await db.slam_entries.find({"owner_id": owner_id}, {"_id": 0}).to_list(1000)
    return await generate_nostalgia_mode(slams)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
