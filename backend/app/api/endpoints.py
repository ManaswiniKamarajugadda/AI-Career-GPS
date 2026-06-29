from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.security import OAuth2PasswordBearer
from typing import List, Dict, Any, Optional
from datetime import datetime
import uuid

from app.models.schemas import (
    UserRegister, UserLogin, Token, UserResponse, UserProfileUpdate,
    ResumeAnalysisResponse, SkillGapResponse, CareerPredictionResponse,
    LearningRoadmapResponse, JobRecommendation, SalaryPredictionResponse,
    ChatRequest, TrendReportResponse, CareerSimulationResponse
)
from app.auth.jwt_handler import (
    get_password_hash, verify_password, create_access_token, decode_access_token
)
from app.services import ai_service
from app.database.mongodb import get_database

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

# Simple, thread-safe in-memory database to allow instant running without MongoDB
DB_USERS = {}
DB_SAVED_JOBS = {}
DB_INTERVIEW_SESSIONS = {}

# Seed initial admin user
admin_hash = get_password_hash("admin123")
DB_USERS["admin@aicg.com"] = {
    "id": "admin-uuid",
    "name": "Platform Administrator",
    "email": "admin@aicg.com",
    "password": admin_hash,
    "education": "M.S. in Computer Science",
    "skills": ["Python", "SQL", "Docker", "Machine Learning", "System Design"],
    "experience": "5+ Years",
    "career_goals": ["AI Team Lead", "Director of Engineering"],
    "resume_text": "Experienced Python developer with strong background in ML, SQL and Docker. Holds M.S. in CS.",
    "resume_filename": "admin_resume.pdf",
    "created_at": datetime.utcnow()
}

async def get_user_db(email: str) -> Optional[dict]:
    db = get_database()
    if db is not None:
        try:
            user = await db.users.find_one({"email": email})
            if user:
                user.pop("_id", None)
                DB_USERS[email] = user
                return user
            elif email == "admin@aicg.com":
                admin_record = DB_USERS.get("admin@aicg.com")
                if admin_record:
                    await db.users.update_one({"email": email}, {"$set": admin_record}, upsert=True)
                return admin_record
        except Exception:
            pass
    return DB_USERS.get(email)

async def save_user_db(email: str, user_record: dict):
    DB_USERS[email] = user_record
    db = get_database()
    if db is not None:
        try:
            await db.users.update_one({"email": email}, {"$set": user_record}, upsert=True)
        except Exception:
            pass

async def get_saved_jobs_db(user_id: str) -> set:
    db = get_database()
    if db is not None:
        try:
            user = await db.users.find_one({"id": user_id})
            if user and "saved_jobs" in user:
                return set(user["saved_jobs"])
        except Exception:
            pass
    return DB_SAVED_JOBS.get(user_id, set())

async def save_saved_jobs_db(user_id: str, saved_ids: set):
    DB_SAVED_JOBS[user_id] = saved_ids
    db = get_database()
    if db is not None:
        try:
            await db.users.update_one({"id": user_id}, {"$set": {"saved_jobs": list(saved_ids)}})
        except Exception:
            pass

async def get_current_user(token: str = Depends(oauth2_scheme)):
    email = decode_access_token(token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = await get_user_db(email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

def make_user_response(user_record: dict) -> dict:
    resp = user_record.copy()
    resp["has_resume"] = bool(user_record.get("resume_text"))
    resp["resume_filename"] = user_record.get("resume_filename")
    return resp

def validate_profile_complete(user: dict):
    has_edu = bool(user.get("education"))
    has_exp = bool(user.get("experience"))
    has_skills = len(user.get("skills", [])) > 0
    has_resume = bool(user.get("resume_text"))
    if not (has_edu and has_exp and has_skills and has_resume):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interactive feature locked. Please complete your profile (education, experience, skills) and upload a resume on the Dashboard/Resume page first."
        )

# --- 1. USER AUTHENTICATION ---
@router.post("/auth/register", response_model=Token)
async def register(user: UserRegister):
    existing_user = await get_user_db(user.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = get_password_hash(user.password)
    user_id = str(uuid.uuid4())
    
    user_record = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "password": hashed_pwd,
        "education": None,
        "skills": [],
        "experience": None,
        "career_goals": [],
        "resume_text": None,
        "resume_filename": None,
        "created_at": datetime.utcnow()
    }
    
    await save_user_db(user.email, user_record)
    
    token = create_access_token(subject=user.email)
    return {"access_token": token, "token_type": "bearer"}

@router.post("/auth/login", response_model=Token)
async def login(user: UserLogin):
    user_record = await get_user_db(user.email)
    if not user_record:
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    if not verify_password(user.password, user_record["password"]):
        raise HTTPException(status_code=400, detail="Invalid email or password")
        
    token = create_access_token(subject=user.email)
    return {"access_token": token, "token_type": "bearer"}

@router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return make_user_response(current_user)

@router.put("/auth/profile", response_model=UserResponse)
async def update_profile(profile: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    user_email = current_user["email"]
    
    user_record = await get_user_db(user_email)
    if not user_record:
        raise HTTPException(status_code=404, detail="User not found")
        
    if profile.education is not None:
        user_record["education"] = profile.education
    if profile.skills is not None:
        user_record["skills"] = profile.skills
    if profile.experience is not None:
        user_record["experience"] = profile.experience
    if profile.career_goals is not None:
        user_record["career_goals"] = profile.career_goals
        
    await save_user_db(user_email, user_record)
    return make_user_response(user_record)

# --- 2. MODULE 1: RESUME INTELLIGENCE ENGINE ---
@router.post("/resume/upload", response_model=ResumeAnalysisResponse)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    filename = file.filename
    content = ""
    try:
        content_bytes = await file.read()
        if filename.lower().endswith(".pdf"):
            content = ai_service.extract_text_from_pdf(content_bytes)
        elif filename.lower().endswith(".docx"):
            content = ai_service.extract_text_from_docx(content_bytes)
        else:
            content = content_bytes.decode("utf-8", errors="ignore")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read or parse file: {str(e)}")
        
    analysis = await ai_service.analyze_resume_api(filename, content)
    
    # Save parsed data to user record
    user_email = current_user["email"]
    user_record = await get_user_db(user_email)
    if not user_record:
        raise HTTPException(status_code=404, detail="User not found")
        
    user_record["resume_text"] = content
    user_record["resume_filename"] = filename
    
    # Save parsed education and experience level to profile if available
    if analysis.get("education"):
        user_record["education"] = analysis["education"]
    if analysis.get("experience_level"):
        user_record["experience"] = analysis["experience_level"]
        
    # Auto-add parsed skills to user profile
    existing_skills = set(user_record.get("skills", []))
    new_skills = set(analysis.get("skills", []))
    user_record["skills"] = list(existing_skills.union(new_skills))
    
    await save_user_db(user_email, user_record)
    return analysis

# --- 3. MODULE 2: SKILL GAP ANALYZER ---
@router.get("/skills/gap", response_model=SkillGapResponse)
async def skill_gap(role: str, current_user: dict = Depends(get_current_user)):
    validate_profile_complete(current_user)
    
    # Persist the dream job/role analyzed as the primary career goal
    user_email = current_user.get("email")
    if user_email:
        user_record = await get_user_db(user_email)
        if user_record:
            goals = user_record.get("career_goals", [])
            if not goals or goals[0] != role:
                if role in goals:
                    goals.remove(role)
                user_record["career_goals"] = [role] + goals
                await save_user_db(user_email, user_record)
                current_user["career_goals"] = user_record["career_goals"]
                
    gap_result = await ai_service.skill_gap_api(current_user.get("skills", []), role)
    return gap_result

# --- 4. MODULE 3: CAREER PATH PREDICTOR ---
@router.get("/careers/predict", response_model=CareerPredictionResponse)
async def predict_careers(current_user: dict = Depends(get_current_user)):
    validate_profile_complete(current_user)
    predictions = await ai_service.career_prediction_api(
        current_user.get("skills", []),
        current_user.get("experience", ""),
        current_user.get("education", "")
    )
    return {"predictions": predictions}

# --- 5. MODULE 4: LEARNING ROADMAP GENERATOR ---
@router.get("/roadmaps/generate", response_model=LearningRoadmapResponse)
async def generate_roadmap(
    role: str,
    duration: int = 6,
    current_user: dict = Depends(get_current_user)
):
    validate_profile_complete(current_user)
    
    # Persist the dream job/role as the primary career goal
    user_email = current_user.get("email")
    if user_email:
        user_record = await get_user_db(user_email)
        if user_record:
            goals = user_record.get("career_goals", [])
            if not goals or goals[0] != role:
                if role in goals:
                    goals.remove(role)
                user_record["career_goals"] = [role] + goals
                await save_user_db(user_email, user_record)
                current_user["career_goals"] = user_record["career_goals"]
                
    return await ai_service.learning_roadmap_api(current_user.get("skills", []), role, duration)

# --- 6. MODULE 5: JOB RECOMMENDATION ENGINE ---
@router.get("/jobs/recommend", response_model=List[JobRecommendation])
async def recommend_jobs(
    work_mode: Optional[str] = "All",
    current_user: dict = Depends(get_current_user)
):
    validate_profile_complete(current_user)
    goals = current_user.get("career_goals", [])
    primary_role = goals[0] if goals else "Software Engineer"
    
    jobs = await ai_service.job_recommendations_api(
        current_user.get("skills", []),
        current_user.get("experience", ""),
        work_mode,
        primary_role
    )
    
    # Map saved state
    user_id = current_user["id"]
    saved_ids = await get_saved_jobs_db(user_id)
    for j in jobs:
        j["saved"] = j["id"] in saved_ids
        
    return jobs

@router.post("/jobs/save/{job_id}")
async def save_job(job_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    saved_ids = await get_saved_jobs_db(user_id)
    
    if job_id in saved_ids:
        saved_ids.remove(job_id)
        saved = False
    else:
        saved_ids.add(job_id)
        saved = True
        
    await save_saved_jobs_db(user_id, saved_ids)
    return {"status": "success", "saved": saved}

# --- 7. MODULE 6: SALARY PREDICTION ENGINE ---
@router.get("/salary/predict", response_model=SalaryPredictionResponse)
async def predict_salary(current_user: dict = Depends(get_current_user)):
    validate_profile_complete(current_user)
    return await ai_service.salary_prediction_api(
        current_user.get("skills", []),
        current_user.get("experience", "")
    )

# --- 8. MODULE 7: AI CAREER MENTOR ---
@router.post("/mentor/chat")
async def chat_mentor(req: ChatRequest, current_user: dict = Depends(get_current_user)):
    system_prompt = (
        f"You are the AI Career Mentor. The user's name is {current_user['name']}. "
        f"Their current skills are {', '.join(current_user['skills'])}. "
        "Provide direct, inspiring, and professional career advice."
    )
    
    resp = None
    if ai_service.APP_MODE != "mock" and ai_service.GROQ_API_KEY:
        resp = await ai_service.call_llm(req.message, system_prompt)
        
    if not resp or resp == "MOCK_RESPONSE":
        user_msg = req.message.lower()
        if "resume" in user_msg:
            resp = "I recommend structuring your resume with standard headings like Professional Summary, Technical Skills, Key Projects, and Work Experience. Ensure you quantify your metrics! For example: 'Reduced query load times by 25% using database index optimization'."
        elif "interview" in user_msg:
            resp = "Prepare for technical interviews by practicing high-priority coding questions and utilizing the STAR method for behavioral responses (Situation, Task, Action, Result). I can help simulate a mock interview whenever you are ready!"
        elif "salary" in user_msg:
            resp = "Salary negotiation is all about market positioning and demonstrating proof of work. Always check industry benchmarks and lead with your technical delivery and contributions."
        else:
            resp = f"That is a great career query, {current_user['name']}. Having {', '.join(current_user['skills'])} is a fantastic foundation. What target role are you looking to achieve?"
        
    return {"response": resp, "timestamp": datetime.utcnow()}

# --- 8. MODULE 7: INDUSTRY TREND ANALYZER ---
@router.get("/trends/report", response_model=TrendReportResponse)
async def get_trends_report(current_user: dict = Depends(get_current_user)):
    validate_profile_complete(current_user)
    return await ai_service.industry_trends_api()

# --- 9. MODULE 8: AI FUTURE CAREER SIMULATOR ---
@router.get("/simulator/simulate", response_model=CareerSimulationResponse)
async def simulate_career(current_user: dict = Depends(get_current_user)):
    validate_profile_complete(current_user)
    scenarios = await ai_service.career_simulation_api(
        current_user.get("skills", []),
        current_user.get("experience", ""),
        current_user.get("resume_text", "")
    )
    return {"scenarios": scenarios}

# --- 14. ADMIN DASHBOARD ---
@router.get("/admin/analytics")
async def get_admin_analytics(current_user: dict = Depends(get_current_user)):
    if current_user["email"] != "admin@aicg.com":
        raise HTTPException(status_code=403, detail="Admin permissions required")
        
    active_users_count = len(DB_USERS)
    db = get_database()
    if db is not None:
        try:
            active_users_count = await db.users.count_documents({})
        except Exception:
            pass
            
    return {
        "active_users": active_users_count,
        "total_jobs_tracked": 1420,
        "total_roadmaps_generated": 850,
        "popular_careers": [
            {"name": "AI Engineer", "count": 240},
            {"name": "Full Stack Developer", "count": 180},
            {"name": "Data Scientist", "count": 145}
        ],
        "top_skills": [
            {"name": "Python", "count": 320},
            {"name": "React", "count": 210},
            {"name": "SQL", "count": 195}
        ]
    }
