# 🧠 MedScribe: AI Clinical Documentation Generator

## 🎯 1. Project Objective
The system converts doctor–patient conversations into structured clinical notes and stores them along with optional handwritten prescriptions.
👉 It provides a lifetime medical record system where:
- A unique Patient ID is generated only once.
- All future visits are linked to that ID.
- Patients can view full history without login using:
  - Name
  - Date of Birth
  - Patient ID

## 🏗️ 2. System Architecture
```text
Frontend (React)
     ↓
Backend (FastAPI)
     ↓
AI Layer (Whisper + LLM via Ollama / Gemini)
     ↓
Database (MongoDB) + Image Storage (Cloudinary)
```

## 👥 3. User Roles

### 👨‍⚕️ Doctor
- Login required
- Create/search patient
- Record conversations
- Generate clinical notes
- Upload handwritten prescription (optional)
- View patient history

### 🧑‍🤝‍🧑 Patient (No Login 🔥)
- **Inputs**: Name, DOB, Patient ID
- **Access**: Full medical history, All notes, All prescriptions

## 🔁 4. Core Feature: Patient ID System

- **🆕 First Visit:** 
  - Doctor enters: Name, DOB. 
  - System: Creates patient, generates a 4-letter Patient ID (e.g., ABCD).
- **🔄 Future Visits:**
  - Doctor searches: Name + DOB + Patient ID. 
  - System: Fetches patient, loads all previous records.
  - 👉 No new ID is created again.

## 👨‍⚕️ 5. Doctor Workflow (Step-by-Step)
1. **Patient Search / Creation**: Input Name, DOB, Patient ID (optional).
   - 👉 If found → load history.
   - 👉 If new → create + generate ID.
2. **View Patient History**: Timeline view of past visits, notes, and prescriptions.
3. **Record Conversation**: 🎤 Start / Stop recording.
4. **AI Processing**: Whisper → Transcript, LLM → SOAP Notes.
5. **Prescription Upload (Optional 🔥)**: Upload handwritten prescription image OR click Skip.
6. **Save Record**: Stored under same Patient ID, adds new entry to history.

## 🧑‍🤝‍🧑 6. Patient Workflow (No Login)
- **Input:** Name, DOB, Patient ID  
- **Output:** 📜 Full history (ALL visits). Each record shows Date, Clinical notes, Prescription image (if uploaded).

## ⚙️ 7. Backend (FastAPI APIs)
- **🧑 Patient APIs:** `POST /get-or-create-patient`
- **🎤 AI Pipeline APIs:** `POST /upload-audio`, `POST /transcribe`, `POST /generate-notes`
- **📸 Prescription Upload:** `POST /upload-prescription`
- **💾 Save Record:** `POST /save-record`
- **🔍 Fetch Full History:** `POST /get-patient-history`

## 🗄️ 8. Database Design (MongoDB)

### 📁 Patients Collection
```json
{
  "patient_id": "ABCD",
  "name": "John Doe",
  "dob": "2000-01-01",
  "created_at": "..."
}
```

### 📁 Records Collection
```json
{
  "patient_id": "ABCD",
  "doctor_id": "...",
  "audio_url": "...",
  "transcript": "...",
  "clinical_notes": {
    "subjective": "...",
    "objective": "...",
    "assessment": "...",
    "plan": "..."
  },
  "prescription_image_url": "...",
  "created_at": "..."
}
```
👉 **One patient → multiple records (history)**

## 🤖 9. AI Pipeline
1. 🎤 Record conversation
2. ⬆️ Upload audio
3. 🔊 Whisper → text
4. 🧠 LLM → SOAP notes
5. 📸 Optional prescription upload
6. 💾 Save record
7. 🔁 Repeat for each visit

## 🧾 10. LLM Prompt
```text
Convert the following doctor-patient conversation into structured SOAP clinical notes.

Conversation:
{transcript}

Output:

Subjective:
Objective:
Assessment:
Plan:
```

## 🎨 11. Frontend (React Structure)
**Pages:** Let's create these screens: Login (Doctor), Doctor Dashboard, Patient Search/Create, Recording Page, History Viewer, Patient Access Page (No Login).
**UI Features:** 🎤 Record button, 📜 Timeline history view, 📸 Image upload, 🔍 Search form, 🎨 Clean modern UI (Tailwind).

## 🆓 12. Free Tech Stack
- React + Tailwind
- FastAPI
- MongoDB Atlas (local for now)
- Whisper (local)
- Gemini free API
- Cloudinary (image storage)

## 🔐 13. Security Design
- Validate: Name + DOB + Patient ID
- Prevent unauthorized access
- Optional: OTP system, Rate limiting

## 🚀 14. Advanced Features (High Impact 🔥)
- 📄 Export full history as PDF
- 📊 Doctor analytics dashboard
- 🧠 Speaker diarization
- 🌐 Multi-language support
- 🔍 Search inside records
- 🧾 OCR for prescription

## 🛠️ 15. Development Roadmap
- **Phase 1:** Setup frontend + backend
- **Phase 2:** Recording + Whisper
- **Phase 3:** LLM integration
- **Phase 4:** MongoDB + Patient ID system
- **Phase 5:** Prescription upload
- **Phase 6:** Patient history system
- **Phase 7:** UI polish + deployment

## 🏃 How to Run

### Prerequisites
1. **MongoDB**: Ensure MongoDB is running locally on port `27017`
2. **Environment Variables**: Add your API Keys in `backend/.env`. The file supports Gemini, Groq, and Cloudinary.
   ```env
   MONGO_URI=mongodb://localhost:27017
   GEMINI_API_KEY=your_gemini_key 
   groq=your_groq_key             # Optional: Used for transcription/note generation fallback
   CLOUDINARY_CLOUD_NAME=name
   CLOUDINARY_API_KEY=key
   CLOUDINARY_API_SECRET=secret
   DOCTOR_USERNAME=doctor
   DOCTOR_PASSWORD=doctor123
   ```

### Execution

#### Method 1: Using the Startup Script (Recommended)
Boot up both the frontend and the backend automatically:
1. Open a PowerShell terminal.
2. Run the script:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\start.ps1
   ```

#### Method 2: Running Manually via Terminal

**1. Start the Backend Server**
Open a terminal instance, navigate to the `backend` directory, activate the environment, and start the FastAPI server:
```powershell
cd backend
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt   # (First time only)
uvicorn app:app --reload --port 8001
```
*(The backend runs on `http://localhost:8001`)*

**2. Start the Frontend Server**
Open a **new** terminal instance, navigate to the `frontend` directory, and start the Vite development server:
```powershell
cd frontend
npm install   # (First time only)
npm run dev
```
*(The frontend runs on `http://localhost:5173`)*

---
3. Finally, open your web browser to `http://localhost:5173`. 
The default Doctor Interface login is `doctor` / `doctor123`.

## 💡 Final Concept (Strongest Version)
👉 **One Patient ID = Complete Lifetime Medical Record**
- First visit → ID generated.
- Every visit → new record added.
- Doctor → sees full history.
- Patient → accesses everything with simple credentials (no login).

🔥 **This project now covers: AI + Full Stack, Real-world healthcare usecase, and Strong system design.**
