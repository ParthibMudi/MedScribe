import os
import uuid
import random
import string
import base64
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import jwt
import bcrypt
from pydantic import BaseModel
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
import motor.motor_asyncio
import google.generativeai as genai
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

load_dotenv()

# ─────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", os.getenv("groq", ""))
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "YOUR_CLOUD_NAME")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "YOUR_CLOUDINARY_KEY")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "YOUR_CLOUDINARY_SECRET")
JWT_SECRET = os.getenv("JWT_SECRET", "medscribe-secret-key-1234")
JWT_ALGORITHM = "HS256"
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", os.getenv("Client_ID", ""))

# ─────────────────────────────────────────
# INIT
# ─────────────────────────────────────────

app = FastAPI(title="AI Clinical Documentation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="uploads"), name="static")

# MongoDB
mongo_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
db = mongo_client["clinical_db"]
patients_col = db["patients"]
records_col = db["records"]
doctors_col = db["doctors"]
appointments_col = db["appointments"]

# Gemini
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel("gemini-1.5-flash")
else:
    gemini_model = None

# Groq
if GROQ_API_KEY:
    from groq import Groq
    groq_client = Groq(api_key=GROQ_API_KEY)
else:
    groq_client = None

# Cloudinary
cloudinary.config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET,
)

# ─────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────

def generate_patient_id(length=6):
    return "".join(random.choices(string.ascii_uppercase, k=length))

def serialize(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

# ─────────────────────────────────────────
# MODELS
# ─────────────────────────────────────────

class DoctorSignup(BaseModel):
    name: str
    username: str
    password: str

class DoctorLogin(BaseModel):
    username: str
    password: str

class PatientLookup(BaseModel):
    name: str
    dob: str
    patient_id: Optional[str] = None

class PatientAccess(BaseModel):
    name: str
    dob: str
    patient_id: str

class TranscribeRequest(BaseModel):
    transcript: str

class SaveRecord(BaseModel):
    patient_id: str
    doctor_id: str
    transcript: str
    clinical_notes: dict
    prescription_image_url: Optional[str] = None
    audio_url: Optional[str] = None

class GoogleLoginRequest(BaseModel):
    credential: str

class DoctorProfileUpdate(BaseModel):
    specialization: Optional[str] = None
    clinic_name: Optional[str] = None
    location_address: Optional[str] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    availability_morning: Optional[bool] = None
    availability_evening: Optional[bool] = None

class AppointmentCreate(BaseModel):
    doctor_id: str
    patient_id: str
    appointment_date: str
    shift: str

class AppointmentStatusUpdate(BaseModel):
    status: str

# ─────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────

@app.get("/")
async def root():
    return {"message": "AI Clinical Documentation API is running"}


# ── AUTH ──────────────────────────────────

@app.post("/signup")
async def signup(data: DoctorSignup):
    existing_doctor = await doctors_col.find_one({"username": data.username})
    if existing_doctor:
        raise HTTPException(status_code=400, detail="Username already exists")
        
    hashed_password = bcrypt.hashpw(data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    doctor_record = {
        "doctor_id": f"DOC_{uuid.uuid4().hex[:8]}",
        "name": data.name,
        "username": data.username,
        "password": hashed_password,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await doctors_col.insert_one(doctor_record)
    token = jwt.encode({"doctor_id": doctor_record["doctor_id"]}, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    return {"success": True, "token": token, "doctor_id": doctor_record["doctor_id"], "name": doctor_record["name"]}

@app.post("/login")
async def login(data: DoctorLogin):
    doctor = await doctors_col.find_one({"username": data.username})
    if not doctor:
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    if not bcrypt.checkpw(data.password.encode('utf-8'), doctor["password"].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
        
    token = jwt.encode({"doctor_id": doctor["doctor_id"]}, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return {"success": True, "token": token, "doctor_id": doctor["doctor_id"], "name": doctor["name"]}

@app.post("/auth/google/doctor")
async def google_login_doctor(data: GoogleLoginRequest):
    try:
        if GOOGLE_CLIENT_ID:
            idinfo = id_token.verify_oauth2_token(data.credential, google_requests.Request(), GOOGLE_CLIENT_ID)
        else:
            idinfo = jwt.decode(data.credential, options={"verify_signature": False})
        
        email = idinfo.get('email')
        if not email:
            raise HTTPException(status_code=400, detail="Google token missing email")
            
        name = idinfo.get('name', email.split('@')[0])
        
        doctor = await doctors_col.find_one({"email": email})
        if not doctor:
            doctor_id = f"DOC_{uuid.uuid4().hex[:8]}"
            doctor = {
                "doctor_id": doctor_id,
                "name": name,
                "email": email,
                "username": email,
                "password": "", 
                "created_at": datetime.utcnow().isoformat()
            }
            await doctors_col.insert_one(doctor)
        else:
            doctor_id = doctor["doctor_id"]
            
        token = jwt.encode({"doctor_id": doctor_id}, JWT_SECRET, algorithm=JWT_ALGORITHM)
        return {"success": True, "token": token, "doctor_id": doctor_id, "name": doctor.get("name", name)}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid Google token: {str(e)}")
    except Exception as e:
        print("Google login err:", str(e))
        raise HTTPException(status_code=500, detail="Internal google login error")

@app.post("/auth/google/patient")
async def google_login_patient(data: GoogleLoginRequest):
    try:
        if GOOGLE_CLIENT_ID:
            idinfo = id_token.verify_oauth2_token(data.credential, google_requests.Request(), GOOGLE_CLIENT_ID)
        else:
            idinfo = jwt.decode(data.credential, options={"verify_signature": False})
        
        email = idinfo.get('email')
        if not email:
            raise HTTPException(status_code=400, detail="Google token missing email")
            
        name = idinfo.get('name', email.split('@')[0])
        patient = await patients_col.find_one({"email": email})
        if not patient:
            new_id = generate_patient_id()
            while await patients_col.find_one({"patient_id": new_id}):
                new_id = generate_patient_id()
            patient = {
                "patient_id": new_id,
                "name": name,
                "email": email,
                "dob": "1900-01-01",
                "created_at": datetime.utcnow().isoformat(),
            }
            await patients_col.insert_one(patient)
            
        return {"success": True, "patient": serialize(patient)}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid Google token: {str(e)}")
    except Exception as e:
        print("Google patient login err:", str(e))
        raise HTTPException(status_code=500, detail="Internal google login error")


# ── PATIENT ───────────────────────────────

@app.post("/get-or-create-patient")
async def get_or_create_patient(data: PatientLookup):
    """
    If patient_id provided → search by name + dob + id (returning visit)
    Else → search by name + dob (may create new)
    """
    query = {"name": {"$regex": data.name, "$options": "i"}, "dob": data.dob}

    if data.patient_id:
        query["patient_id"] = data.patient_id.upper()
        patient = await patients_col.find_one(query)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found. Check name, DOB, and ID.")
        return {"status": "found", "patient": serialize(patient)}

    # Search without ID
    patient = await patients_col.find_one(query)
    if patient:
        return {"status": "found", "patient": serialize(patient)}

    # Create new patient
    new_id = generate_patient_id()
    # Ensure uniqueness
    while await patients_col.find_one({"patient_id": new_id}):
        new_id = generate_patient_id()

    new_patient = {
        "patient_id": new_id,
        "name": data.name,
        "dob": data.dob,
        "created_at": datetime.utcnow().isoformat(),
    }
    await patients_col.insert_one(new_patient)
    return {"status": "created", "patient": serialize(new_patient)}


# ── AUDIO / TRANSCRIPTION ─────────────────

@app.post("/upload-audio")
async def upload_audio(file: UploadFile = File(...)):
    """Upload audio to Cloudinary or fallback to local storage"""
    try:
        contents = await file.read()
        try:
            if CLOUDINARY_CLOUD_NAME and CLOUDINARY_CLOUD_NAME != "aaa":
                result = cloudinary.uploader.upload(
                    contents,
                    resource_type="video",  # Cloudinary uses 'video' for audio too
                    folder="clinical_audio",
                    public_id=f"audio_{uuid.uuid4().hex}",
                )
                return {"audio_url": result["secure_url"]}
        except Exception as cloud_err:
            print("Cloudinary upload failed (audio), falling back to local storage:", cloud_err)
        
        # Local Fallback
        filename = f"audio_{uuid.uuid4().hex}.webm"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as f:
            f.write(contents)
            
        return {"audio_url": f"http://localhost:8001/static/{filename}"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Audio upload failed: {str(e)}")


@app.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    """Transcribe audio using Groq Whisper or Gemini 1.5 Flash"""
    try:
        import tempfile
        contents = await file.read()
        suffix = os.path.splitext(file.filename)[-1] or ".webm"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(contents)
            tmp_path = tmp.name

        transcript = ""
        
        # 1. Try Groq if available
        if groq_client:
            try:
                with open(tmp_path, "rb") as f:
                    transcription = groq_client.audio.transcriptions.create(
                        file=(file.filename, f.read()),
                        model="whisper-large-v3-turbo",
                    )
                transcript = transcription.text.strip()
            except Exception as groq_err:
                print("Groq transcription failed, trying Gemini if available...", list(groq_err.args))
        
        # 2. Try Gemini if Groq not used or failed
        if not transcript and gemini_model:
            uploaded_file = genai.upload_file(path=tmp_path)
            prompt = "Transcribe the following audio conversation accurately. ONLY return the final transcript without any markdown."
            response = gemini_model.generate_content([prompt, uploaded_file])
            transcript = response.text.strip()
            genai.delete_file(uploaded_file.name)
            
        os.unlink(tmp_path)
        
        if not transcript:
            raise Exception("Neither Groq nor Gemini could transcribe the audio, or no API keys are valid.")
            
        return {"transcript": transcript}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


# ── NOTES GENERATION ─────────────────────

@app.post("/generate-notes")
async def generate_notes(data: TranscribeRequest):
    """Generate SOAP notes from transcript using Groq or Gemini"""
    prompt = f"""You are a clinical documentation assistant. Convert the following doctor-patient conversation into structured SOAP clinical notes.

Conversation:
{data.transcript}

Respond ONLY with a valid JSON object in this exact format (no extra text):
{{
  "subjective": "Patient reported symptoms and history in their own words...",
  "objective": "Clinical observations, vitals, examination findings...",
  "assessment": "Diagnosis or clinical impression...",
  "plan": "Treatment plan, medications, follow-up..."
}}"""

    try:
        text = ""
        
        # 1. Try Groq if available
        if groq_client:
            try:
                chat_completion = groq_client.chat.completions.create(
                    messages=[
                        {
                            "role": "user",
                            "content": prompt,
                        }
                    ],
                    model="llama-3.3-70b-versatile",
                    response_format={"type": "json_object"},
                )
                text = chat_completion.choices[0].message.content.strip()
            except Exception as groq_err:
                print("Groq notes generation failed, trying Gemini if available...", list(groq_err.args))
                
        # 2. Try Gemini if Groq not used or failed
        if not text and gemini_model:
            response = gemini_model.generate_content(prompt)
            text = response.text.strip()
            
        if not text:
            raise Exception("Neither Groq nor Gemini could generate notes. Check your API keys.")

        # Strip markdown fences if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        import json
        notes = json.loads(text.strip())
        return {"clinical_notes": notes}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Note generation failed: {str(e)}")


# ── PRESCRIPTION UPLOAD ───────────────────

@app.post("/upload-prescription")
async def upload_prescription(file: UploadFile = File(...)):
    """Upload prescription image to Cloudinary or fallback to local storage"""
    try:
        contents = await file.read()
        try:
            if CLOUDINARY_CLOUD_NAME and CLOUDINARY_CLOUD_NAME != "aaa":
                result = cloudinary.uploader.upload(
                    contents,
                    folder="prescriptions",
                    public_id=f"rx_{uuid.uuid4().hex}",
                )
                return {"prescription_image_url": result["secure_url"]}
        except Exception as cloud_err:
            print("Cloudinary upload failed (prescription), falling back to local storage:", cloud_err)
            
        # Local Fallback
        suffix = os.path.splitext(file.filename)[-1] or ".png"
        filename = f"rx_{uuid.uuid4().hex}{suffix}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as f:
            f.write(contents)
            
        return {"prescription_image_url": f"http://localhost:8001/static/{filename}"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prescription upload failed: {str(e)}")


# ── RECORDS ──────────────────────────────

@app.post("/save-record")
async def save_record(data: SaveRecord):
    """Save a complete clinical record"""
    # Validate patient exists
    patient = await patients_col.find_one({"patient_id": data.patient_id})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    record = {
        "record_id": str(uuid.uuid4()),
        "patient_id": data.patient_id,
        "doctor_id": data.doctor_id,
        "audio_url": data.audio_url,
        "transcript": data.transcript,
        "clinical_notes": data.clinical_notes,
        "prescription_image_url": data.prescription_image_url,
        "created_at": datetime.utcnow().isoformat(),
    }
    await records_col.insert_one(record)
    return {"success": True, "record_id": record["record_id"]}


@app.post("/get-patient-history")
async def get_patient_history(data: PatientAccess):
    """Get full patient history — used by both doctor and patient access"""
    patient = await patients_col.find_one({
        "patient_id": data.patient_id.upper(),
        "name": {"$regex": data.name, "$options": "i"},
        "dob": data.dob,
    })
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found. Verify your credentials.")

    cursor = records_col.find({"patient_id": data.patient_id.upper()}).sort("created_at", -1)
    records = []
    async for r in cursor:
        records.append(serialize(r))

    return {
        "patient": serialize(patient),
        "records": records,
    }


@app.get("/patient-records/{patient_id}")
async def get_records_by_id(patient_id: str):
    """Doctor-side: get records for a loaded patient"""
    cursor = records_col.find({"patient_id": patient_id.upper()}).sort("created_at", -1)
    records = []
    async for r in cursor:
        records.append(serialize(r))
    return {"records": records}


# ── DOCTOR PROFILE & DISCOVERY ────────

@app.put("/doctor/profile")
async def update_profile(data: DoctorProfileUpdate, request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        doctor_id = payload.get("doctor_id")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

    update_doc = {k: v for k, v in data.dict().items() if v is not None}
    await doctors_col.update_one({"doctor_id": doctor_id}, {"$set": update_doc})
    return {"success": True}

@app.get("/doctor/profile/{doctor_id}")
async def get_doctor_profile(doctor_id: str):
    doctor = await doctors_col.find_one({"doctor_id": doctor_id})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    doctor.pop("password", None)
    return serialize(doctor)

@app.get("/doctors")
async def search_doctors(specialization: Optional[str] = None, location: Optional[str] = None, shift: Optional[str] = None):
    query = {}
    if specialization:
        query["specialization"] = {"$regex": specialization, "$options": "i"}
    if location:
        query["location_address"] = {"$regex": location, "$options": "i"}
    if shift == "Morning":
        query["availability_morning"] = True
    elif shift == "Evening":
        query["availability_evening"] = True
        
    cursor = doctors_col.find(query)
    doctors = []
    async for d in cursor:
        d.pop("password", None)
        doctors.append(serialize(d))
    return {"doctors": doctors}

# ── APPOINTMENTS ────────────────────────

@app.post("/appointments")
async def book_appointment(data: AppointmentCreate):
    appointment = {
        "appointment_id": str(uuid.uuid4()),
        "doctor_id": data.doctor_id,
        "patient_id": data.patient_id,
        "appointment_date": data.appointment_date,
        "shift": data.shift,
        "status": "Pending",
        "created_at": datetime.utcnow().isoformat()
    }
    await appointments_col.insert_one(appointment)
    return {"success": True, "appointment_id": appointment["appointment_id"]}

@app.get("/appointments/doctor/{doctor_id}")
async def get_doctor_appointments(doctor_id: str):
    cursor = appointments_col.find({"doctor_id": doctor_id}).sort("appointment_date", 1)
    appointments = []
    async for a in cursor:
        patient = await patients_col.find_one({"patient_id": a["patient_id"]})
        a["patient_name"] = patient["name"] if patient else "Unknown"
        appointments.append(serialize(a))
    return {"appointments": appointments}

@app.get("/appointments/patient/{patient_id}")
async def get_patient_appointments(patient_id: str):
    cursor = appointments_col.find({"patient_id": patient_id.upper()}).sort("appointment_date", 1)
    appointments = []
    async for a in cursor:
        doctor = await doctors_col.find_one({"doctor_id": a["doctor_id"]})
        if doctor:
            a["doctor_name"] = doctor["name"]
            a["clinic_name"] = doctor.get("clinic_name", "Unknown")
        else:
            a["doctor_name"] = "Unknown"
            a["clinic_name"] = "Unknown"
        appointments.append(serialize(a))
    return {"appointments": appointments}

@app.put("/appointments/{appointment_id}/status")
async def update_appointment_status(appointment_id: str, data: AppointmentStatusUpdate):
    await appointments_col.update_one(
        {"appointment_id": appointment_id},
        {"$set": {"status": data.status}}
    )
    return {"success": True}

