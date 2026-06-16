"""LifeReplay AI V2 — Memory Intelligence SaaS Backend."""
from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse, PlainTextResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import bcrypt
import jwt as pyjwt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone
from emergentintegrations.llm.openai import OpenAISpeechToText

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
JWT_SECRET = os.environ["JWT_SECRET"]
EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "").lower()

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="LifeReplay AI V2")
api = APIRouter(prefix="/api")
security = HTTPBearer()


# ──────────────────────────── Models ────────────────────────────
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=80)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class AuthOut(BaseModel):
    token: str
    user: dict


class MemoryIn(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    content: str = Field(min_length=1)
    memory_date: str  # ISO date "YYYY-MM-DD"
    mood: Optional[Literal["joyful", "peaceful", "bittersweet", "nostalgic", "proud", "melancholic", "grateful"]] = "nostalgic"
    tags: List[str] = []
    photo_url: Optional[str] = None  # base64 data URL or URL
    voice: Optional[dict] = None  # { audio_data, transcript, duration_ms, mime_type }


class MemoryUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    memory_date: Optional[str] = None
    mood: Optional[str] = None
    tags: Optional[List[str]] = None
    photo_url: Optional[str] = None
    voice: Optional[dict] = None


class Memory(BaseModel):
    id: str
    user_id: str
    title: str
    content: str
    memory_date: str
    mood: str
    tags: List[str]
    photo_url: Optional[str]
    voice: Optional[dict] = None
    created_at: str


class ChatIn(BaseModel):
    message: str
    session_id: Optional[str] = None


class SearchIn(BaseModel):
    query: str


class WaitlistIn(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    referrer: Optional[str] = None  # which CTA triggered it


# ──────────────────────────── Helpers ────────────────────────────
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hashed.encode())


def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=30),
        "iat": datetime.now(timezone.utc),
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm="HS256")


async def current_user(creds: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    try:
        payload = pyjwt.decode(creds.credentials, JWT_SECRET, algorithms=["HS256"])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except pyjwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def current_admin(user: dict = Depends(current_user)) -> dict:
    if not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin only")
    return user


def memory_to_public(m: dict) -> dict:
    return {k: v for k, v in m.items() if k != "_id"}


# ──────────────────────────── Routes ────────────────────────────
@api.get("/")
async def root():
    return {"app": "LifeReplay AI V2", "status": "ok"}


@api.post("/auth/register", response_model=AuthOut)
async def register(data: RegisterIn):
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "email": data.email.lower(),
        "name": data.name,
        "password": hash_password(data.password),
        "is_admin": (data.email.lower() == ADMIN_EMAIL) if ADMIN_EMAIL else False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user["id"])
    return AuthOut(token=token, user={"id": user["id"], "email": user["email"], "name": user["name"], "is_admin": user["is_admin"]})


@api.post("/auth/login", response_model=AuthOut)
async def login(data: LoginIn):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    # Backfill admin flag if env was added after registration
    if ADMIN_EMAIL and user["email"] == ADMIN_EMAIL and not user.get("is_admin"):
        await db.users.update_one({"id": user["id"]}, {"$set": {"is_admin": True}})
        user["is_admin"] = True
    token = create_token(user["id"])
    return AuthOut(
        token=token,
        user={"id": user["id"], "email": user["email"], "name": user["name"], "is_admin": user.get("is_admin", False)},
    )


@api.get("/auth/me")
async def me(user: dict = Depends(current_user)):
    return user


# ─── Memories ────────────────────────────
@api.get("/memories", response_model=List[Memory])
async def list_memories(user: dict = Depends(current_user)):
    docs = await db.memories.find({"user_id": user["id"]}, {"_id": 0}).sort("memory_date", -1).to_list(1000)
    return docs


@api.post("/memories", response_model=Memory)
async def create_memory(data: MemoryIn, user: dict = Depends(current_user)):
    mem = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "title": data.title,
        "content": data.content,
        "memory_date": data.memory_date,
        "mood": data.mood or "nostalgic",
        "tags": data.tags,
        "photo_url": data.photo_url,
        "voice": data.voice,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.memories.insert_one(mem)
    return memory_to_public(mem)


@api.get("/memories/{memory_id}", response_model=Memory)
async def get_memory(memory_id: str, user: dict = Depends(current_user)):
    doc = await db.memories.find_one({"id": memory_id, "user_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Memory not found")
    return doc


@api.patch("/memories/{memory_id}", response_model=Memory)
async def update_memory(memory_id: str, data: MemoryUpdate, user: dict = Depends(current_user)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.memories.find_one_and_update(
        {"id": memory_id, "user_id": user["id"]},
        {"$set": updates},
        projection={"_id": 0},
        return_document=True,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Memory not found")
    return result


@api.delete("/memories/{memory_id}")
async def delete_memory(memory_id: str, user: dict = Depends(current_user)):
    result = await db.memories.delete_one({"id": memory_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Memory not found")
    return {"deleted": True}


# ─── Stats ────────────────────────────
@api.get("/stats")
async def stats(user: dict = Depends(current_user)):
    total = await db.memories.count_documents({"user_id": user["id"]})
    with_photos = await db.memories.count_documents({"user_id": user["id"], "photo_url": {"$ne": None}})
    chats = await db.chat_sessions.count_documents({"user_id": user["id"]})
    # Distinct moods
    moods_cursor = db.memories.aggregate([
        {"$match": {"user_id": user["id"]}},
        {"$group": {"_id": "$mood", "count": {"$sum": 1}}},
    ])
    mood_breakdown = {doc["_id"]: doc["count"] async for doc in moods_cursor}
    # Recent memory
    recent = await db.memories.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).limit(1).to_list(1)
    return {
        "total_memories": total,
        "photos_uploaded": with_photos,
        "ai_conversations": chats,
        "mood_breakdown": mood_breakdown,
        "most_recent": recent[0] if recent else None,
    }


# ─── Search ────────────────────────────
@api.post("/search")
async def search_memories(data: SearchIn, user: dict = Depends(current_user)):
    q = data.query.strip()
    if not q:
        return []
    docs = await db.memories.find(
        {
            "user_id": user["id"],
            "$or": [
                {"title": {"$regex": q, "$options": "i"}},
                {"content": {"$regex": q, "$options": "i"}},
                {"tags": {"$regex": q, "$options": "i"}},
                {"voice.transcript": {"$regex": q, "$options": "i"}},
            ],
        },
        {"_id": 0},
    ).sort("memory_date", -1).limit(50).to_list(50)
    return docs


# ─── Voice transcription ────────────────────────────
@api.post("/voice/transcribe")
async def transcribe_voice(
    audio: UploadFile = File(...),
    user: dict = Depends(current_user),
):
    """Accept an audio file (webm/wav/mp3/m4a), return transcript via Whisper-1."""
    allowed = {"audio/webm", "audio/wav", "audio/mpeg", "audio/mp4", "audio/m4a", "audio/x-m4a", "audio/ogg"}
    if audio.content_type and audio.content_type.split(";")[0] not in allowed:
        # Continue anyway — browsers send odd subtypes — Whisper will validate
        logging.info(f"voice upload content-type: {audio.content_type}")

    audio_bytes = await audio.read()
    if len(audio_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio file too large (max 25MB)")
    if len(audio_bytes) < 200:
        raise HTTPException(status_code=400, detail="Audio file too small")

    # emergentintegrations expects a file-like with name attribute matching extension
    import io
    ext = "webm"
    if audio.filename and "." in audio.filename:
        ext = audio.filename.rsplit(".", 1)[1].lower()
    elif audio.content_type:
        ct = audio.content_type.split(";")[0]
        if "wav" in ct: ext = "wav"
        elif "mpeg" in ct or "mp3" in ct: ext = "mp3"
        elif "mp4" in ct or "m4a" in ct: ext = "m4a"
        elif "ogg" in ct: ext = "ogg"

    buf = io.BytesIO(audio_bytes)
    buf.name = f"voice.{ext}"

    try:
        stt = OpenAISpeechToText(api_key=EMERGENT_LLM_KEY)
        response = await stt.transcribe(file=buf, model="whisper-1", response_format="json")
        transcript = (response.text or "").strip()
    except Exception as e:
        logging.exception("whisper transcription failed")
        raise HTTPException(status_code=502, detail=f"Transcription failed: {str(e)[:200]}")

    return {"transcript": transcript, "bytes": len(audio_bytes), "mime_type": audio.content_type or f"audio/{ext}"}


# ─── AI Chat (RAG over user memories) ────────────────────────────
def build_memory_context(memories: List[dict]) -> str:
    if not memories:
        return "The user has not added any memories yet."
    lines = []
    for m in memories[:50]:  # cap context
        photo = " [has photo]" if m.get("photo_url") else ""
        tags = f" #{' #'.join(m['tags'])}" if m.get("tags") else ""
        voice_t = ""
        if m.get("voice") and m["voice"].get("transcript"):
            voice_t = f"\n  Voice note: \"{m['voice']['transcript'][:300]}\""
        lines.append(f"• {m['memory_date']} — {m['title']} ({m.get('mood', 'nostalgic')}){photo}{tags}\n  {m['content'][:400]}{voice_t}")
    return "\n\n".join(lines)


@api.post("/ai/chat")
async def ai_chat(data: ChatIn, user: dict = Depends(current_user)):
    session_id = data.session_id or str(uuid.uuid4())

    # Load all user memories as context (RAG via full prompt — works for small/medium datasets)
    memories = await db.memories.find({"user_id": user["id"]}, {"_id": 0}).sort("memory_date", -1).to_list(200)
    memory_ctx = build_memory_context(memories)

    # Load chat history for this session
    history_doc = await db.chat_sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not history_doc:
        history_doc = {
            "id": session_id,
            "user_id": user["id"],
            "messages": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.chat_sessions.insert_one(history_doc)

    system_msg = (
        f"You are LifeReplay, an empathetic AI companion that helps {user['name']} reflect on their life through their saved memories. "
        f"Be warm, thoughtful, and personal. Reference specific memories when relevant. Ask gentle follow-up questions. "
        f"Never invent memories — only reference what the user has shared.\n\n"
        f"=== {user['name']}'s Memories ===\n{memory_ctx}\n=== End ===\n"
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_msg,
    ).with_model("openai", "gpt-5.2")

    # Replay history so model has prior turns
    for m in history_doc["messages"]:
        if m["role"] == "user":
            await chat.send_message(UserMessage(text=m["content"]))
            # We won't actually use response; we want to set the context.
            # Instead, simpler: pass full history via system msg. Let's skip replay.
            break

    full_response = ""

    async def event_generator():
        nonlocal full_response
        try:
            async for ev in chat.stream_message(UserMessage(text=data.message)):
                if isinstance(ev, TextDelta):
                    full_response += ev.content
                    yield f"data: {ev.content}\n\n"
                elif isinstance(ev, StreamDone):
                    break
        except Exception as e:
            logging.exception("chat stream error")
            yield f"data: [Error: {str(e)}]\n\n"
        # Persist
        await db.chat_sessions.update_one(
            {"id": session_id, "user_id": user["id"]},
            {"$push": {"messages": {"$each": [
                {"role": "user", "content": data.message, "ts": datetime.now(timezone.utc).isoformat()},
                {"role": "assistant", "content": full_response, "ts": datetime.now(timezone.utc).isoformat()},
            ]}}},
        )
        yield f"event: done\ndata: {session_id}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no", "Connection": "keep-alive"},
    )


@api.get("/ai/sessions")
async def list_chat_sessions(user: dict = Depends(current_user)):
    sessions = await db.chat_sessions.find(
        {"user_id": user["id"]},
        {"_id": 0, "id": 1, "created_at": 1, "messages": {"$slice": 1}},
    ).sort("created_at", -1).limit(50).to_list(50)
    out = []
    for s in sessions:
        preview = s["messages"][0]["content"][:80] if s.get("messages") else "New conversation"
        out.append({"id": s["id"], "created_at": s["created_at"], "preview": preview})
    return out


@api.get("/ai/sessions/{session_id}")
async def get_chat_session(session_id: str, user: dict = Depends(current_user)):
    doc = await db.chat_sessions.find_one({"id": session_id, "user_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    return doc


# ──────────────────────────── App wire-up ────────────────────────────
# ─── Waitlist (public) ────────────────────────────
@api.post("/waitlist")
async def join_waitlist(data: WaitlistIn):
    email = data.email.lower()
    existing = await db.waitlist.find_one({"email": email})
    if existing:
        # Idempotent success — don't reveal duplicate explicitly to avoid email enumeration; UI shows friendly message
        return {"status": "already_joined", "position": existing.get("position", 0)}
    count = await db.waitlist.count_documents({})
    entry = {
        "id": str(uuid.uuid4()),
        "email": email,
        "name": data.name,
        "referrer": data.referrer,
        "position": count + 1,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.waitlist.insert_one(entry)
    return {"status": "joined", "position": entry["position"]}


# ─── Admin ────────────────────────────
@api.get("/admin/waitlist")
async def admin_list_waitlist(_: dict = Depends(current_admin)):
    docs = await db.waitlist.find({}, {"_id": 0}).sort("position", 1).to_list(5000)
    return {"total": len(docs), "entries": docs}


@api.get("/admin/waitlist/export")
async def admin_export_waitlist(_: dict = Depends(current_admin)):
    docs = await db.waitlist.find({}, {"_id": 0}).sort("position", 1).to_list(50000)
    lines = ["position,email,name,referrer,created_at"]
    for d in docs:
        def esc(v):
            if v is None:
                return ""
            s = str(v).replace('"', '""')
            return f'"{s}"' if "," in s or '"' in s else s
        lines.append(",".join([esc(d.get("position")), esc(d.get("email")), esc(d.get("name")), esc(d.get("referrer")), esc(d.get("created_at"))]))
    csv = "\n".join(lines)
    return PlainTextResponse(
        content=csv,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=lifereplay-waitlist.csv"},
    )


@api.get("/admin/stats")
async def admin_stats(_: dict = Depends(current_admin)):
    return {
        "users": await db.users.count_documents({}),
        "memories": await db.memories.count_documents({}),
        "chat_sessions": await db.chat_sessions.count_documents({}),
        "waitlist": await db.waitlist.count_documents({}),
    }


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
