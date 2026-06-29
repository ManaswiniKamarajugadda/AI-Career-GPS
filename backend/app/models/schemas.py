from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Optional, Any
from datetime import datetime

# USER & AUTH
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserProfileUpdate(BaseModel):
    education: Optional[str] = None
    skills: Optional[List[str]] = None
    experience: Optional[str] = None
    career_goals: Optional[List[str]] = None

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    education: Optional[str] = None
    skills: Optional[List[str]] = []
    experience: Optional[str] = None
    career_goals: Optional[List[str]] = []
    resume_filename: Optional[str] = None
    has_resume: bool = False
    created_at: datetime

# RESUME INTELLIGENCE
class SkillExtraction(BaseModel):
    name: str
    category: str
    level: str

class ResumeImprovement(BaseModel):
    category: str  # e.g., 'formatting', 'keywords', 'impact'
    description: str
    impact_score: int

class ResumeAnalysisResponse(BaseModel):
    ats_score: int
    skills: List[str]
    projects: List[Dict[str, Any]]
    certifications: List[str]
    experience_level: str
    education: Optional[str] = None
    readiness_score: int
    improvements: List[ResumeImprovement]

# SKILL GAP ANALYZER
class LearningResource(BaseModel):
    title: str
    provider: str
    url: str
    type: str  # 'course', 'video', 'certification'

class SkillRequirement(BaseModel):
    skill: str
    market_demand: str  # 'High', 'Medium', 'Low'
    priority: int  # 1 (Critical) to 3 (Low)

class SkillGapResponse(BaseModel):
    role: str
    match_percentage: int
    missing_skills: List[str]
    priority_skills: List[SkillRequirement]
    learning_recommendations: List[LearningResource]

# CAREER PATH PREDICTOR
class CareerRoadmapNode(BaseModel):
    phase: str
    timeframe: str
    goals: List[str]

class CareerPrediction(BaseModel):
    title: str
    probability: float
    growth_potential: str  # e.g. 'High Growth', 'Stable'
    demand_trend: str
    salary_range: str
    roadmap: List[CareerRoadmapNode]

class CareerPredictionResponse(BaseModel):
    predictions: List[CareerPrediction]

# LEARNING ROADMAP
class WeeklyGoal(BaseModel):
    week: int
    topic: str
    resources: List[str]

class LearningRoadmapResponse(BaseModel):
    duration_months: int
    milestones: List[str]
    weekly_goals: List[WeeklyGoal]
    recommended_projects: List[Dict[str, Any]]

# JOB RECOMMENDATIONS
class JobRecommendation(BaseModel):
    id: str
    title: str
    company: str
    location: str
    salary_range: str
    match_percentage: int
    required_skills: List[str]
    work_mode: str  # 'Remote', 'Hybrid', 'Onsite'
    apply_url: str
    explanation: str
    saved: bool = False

# SALARY PREDICTION
class SalarySimulationScenario(BaseModel):
    upskill_name: str
    salary_projection: int
    multiplier: float

class SalaryPredictionResponse(BaseModel):
    current_market_salary: int
    future_projection_5yr: List[int]
    scenarios: List[SalarySimulationScenario]

# AI MENTOR
class ChatMessage(BaseModel):
    sender: str  # 'user' or 'ai'
    content: str
    timestamp: datetime

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]]



# INDUSTRY TRENDS
class IndustryTrend(BaseModel):
    skill_name: str
    growth_yoy: int
    demand_level: str
    top_employers: List[str]

class EmergingTech(BaseModel):
    name: str
    description: str
    importance_score: int

class TrendReportResponse(BaseModel):
    emerging_technologies: List[EmergingTech]
    top_in_demand_skills: List[IndustryTrend]
    hiring_trends: List[Dict[str, Any]]

# CAREER SIMULATOR
class SimulationResult(BaseModel):
    scenario: str
    description: str
    salary_projection: List[int]
    promotion_chance: int
    job_opportunities_multiplier: float

class CareerSimulationResponse(BaseModel):
    scenarios: List[SimulationResult]


