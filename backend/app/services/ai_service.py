import os
import json
import logging
import io
import httpx
import asyncio
from dotenv import load_dotenv
from pypdf import PdfReader
import docx

load_dotenv()

logger = logging.getLogger(__name__)

# Providers setup
groq_client = None

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
APP_MODE = os.getenv("APP_MODE", "mock").lower()

if APP_MODE == "api":
    if GROQ_API_KEY:
        try:
            from groq import Groq
            # Force IPv4 using local_address binding to avoid slow IPv6 DNS resolution/handshake timeouts on dual-stack networks
            ipv4_transport = httpx.HTTPTransport(local_address="0.0.0.0")
            ipv4_client = httpx.Client(transport=ipv4_transport)
            groq_client = Groq(api_key=GROQ_API_KEY, http_client=ipv4_client)
            logger.info("Groq client initialized successfully with IPv4 transport.")
        except Exception as e:
            logger.error(f"Failed to initialize Groq: {e}")

async def call_llm(prompt: str, system_prompt: str = "You are a professional career coach and AI Career Advisor.") -> str:
    """Helper to query the active LLM with fallback, or return a stub if in mock mode."""
    if APP_MODE == "mock" or not groq_client:
        # Fallback to local intelligence / stubs
        return "MOCK_RESPONSE"
        
    try:
        if groq_client:
            chat_completion = await asyncio.to_thread(
                groq_client.chat.completions.create,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                model="llama-3.1-8b-instant",
                temperature=0.3,
                max_tokens=4096,
            )
            return chat_completion.choices[0].message.content
    except Exception as e:
        logger.error(f"LLM API Call failed: {e}. Falling back to default.")
    
    return "MOCK_RESPONSE"

def extract_text_from_pdf(content_bytes: bytes) -> str:
    """Extract text from PDF with improved layout handling."""
    import re
    try:
        pdf_file = io.BytesIO(content_bytes)
        reader = PdfReader(pdf_file)
        pages_text = []
        for page in reader.pages:
            try:
                page_text = page.extract_text(extraction_mode="layout")
            except Exception as e:
                logger.warning(f"Failed page layout extraction: {e}, falling back to standard.")
                try:
                    page_text = page.extract_text()
                except Exception as e2:
                    logger.error(f"Failed standard page extraction: {e2}")
                    page_text = ""
            if not page_text:
                page_text = ""
            # Normalize whitespace while preserving line breaks
            page_text = re.sub(r'[ \t]+', ' ', page_text)  # collapse spaces/tabs
            page_text = re.sub(r'\n{3,}', '\n\n', page_text)  # collapse excessive newlines
            # Remove non-printable control characters (keep newlines/tabs)
            page_text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', page_text)
            pages_text.append(page_text.strip())
        full_text = "\n\n--- PAGE BREAK ---\n\n".join(p for p in pages_text if p)
        logger.info(f"PDF extracted: {len(full_text)} characters from {len(pages_text)} pages")
        return full_text.strip()
    except Exception as e:
        logger.error(f"Error parsing PDF: {e}")
        return ""

def calculate_ats_score(text: str) -> int:
    """Algorithmic evaluation to determine a highly realistic, content-based ATS score."""
    if not text or len(text.strip()) < 20:
        return 0
    
    score = 0
    text_lower = text.lower()
    
    # 1. Contact Information Present (Max 15 points)
    if "@" in text_lower or "email" in text_lower:
        score += 5
    # Look for digits resembling a phone number
    import re
    if re.search(r'\+?\d[\d\s\(\)-]{8,15}\d', text_lower):
        score += 5
    if "linkedin.com" in text_lower or "github.com" in text_lower:
        score += 5
        
    # 2. Key Section Headings (Max 25 points)
    sections = ["experience", "work", "employment", "education", "skills", "projects", "certifications", "summary"]
    section_count = 0
    for sec in sections:
        if sec in text_lower:
            section_count += 1
    score += min(section_count * 4, 25)
    
    # 3. Core Tech Skills & Keywords Density (Max 30 points)
    tech_keywords = [
        "python", "javascript", "typescript", "react", "node", "html", "css", 
        "sql", "nosql", "mongodb", "postgres", "docker", "kubernetes", "aws", 
        "azure", "gcp", "git", "ci/cd", "machine learning", "artificial intelligence",
        "deep learning", "nlp", "fastapi", "flask", "django", "java", "c++", "c#",
        "pandas", "scikit", "numpy", "powerbi", "excel", "agile", "scrum", "vue"
    ]
    matched_skills = [skill for skill in tech_keywords if skill in text_lower]
    score += min(len(matched_skills) * 3, 30)
    
    # 4. Standard Structure/Formatting indicators (Max 15 points)
    lines = text_lower.split('\n')
    if len(lines) > 8:
        score += 10
    words = text_lower.split()
    if len(words) > 50:
        score += 5
        
    # 5. Length/Word Count Optimality (Max 15 points)
    word_count = len(words)
    if 250 <= word_count <= 900:
        score += 15
    elif 100 <= word_count < 250 or 900 < word_count <= 1600:
        score += 10
    else:
        score += 5
        
    return min(score, 100)

def extract_text_from_docx(content_bytes: bytes) -> str:
    """Extract text from DOCX including tables, headers and footers."""
    try:
        docx_file = io.BytesIO(content_bytes)
        doc = docx.Document(docx_file)
        sections = []
        
        # Extract paragraphs (preserving heading styles for structure)
        for para in doc.paragraphs:
            text = para.text.strip()
            if not text:
                continue
            if para.style.name.startswith('Heading'):
                sections.append(f"\n## {text}")
            else:
                sections.append(text)
        
        # Extract table content (often contains skills, education, experience)
        for table in doc.tables:
            for row in table.rows:
                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_texts:
                    sections.append(" | ".join(row_texts))
        
        full_text = "\n".join(sections)
        logger.info(f"DOCX extracted: {len(full_text)} characters")
        return full_text.strip()
    except Exception as e:
        logger.error(f"Error parsing DOCX: {e}")
        return ""

async def call_llm_json(prompt: str, system_prompt: str) -> dict:
    """Helper to query LLM and parse the result as JSON, with error-tolerant cleaning."""
    response_text = await call_llm(prompt, system_prompt)
    if response_text == "MOCK_RESPONSE":
        return None
    try:
        if "```json" in response_text:
            json_str = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            json_str = response_text.split("```")[1].split("```")[0].strip()
        else:
            json_str = response_text.strip()
        
        start_obj = json_str.find('{')
        start_arr = json_str.find('[')
        
        if start_obj != -1 and (start_arr == -1 or start_obj < start_arr):
            start_idx = start_obj
            end_idx = json_str.rfind('}')
        elif start_arr != -1:
            start_idx = start_arr
            end_idx = json_str.rfind(']')
        else:
            start_idx = -1
            end_idx = -1
            
        if start_idx != -1 and end_idx != -1:
            json_str = json_str[start_idx:end_idx+1]
            
        return json.loads(json_str)
    except Exception as e:
        logger.error(f"JSON parsing of LLM response failed: {e}. Output was: {response_text}")
        return None

# ----------------- MODULE SPECIFIC MOCK DATA GENERATION -----------------
# This ensures that even if APP_MODE=mock, the frontend gets detailed, beautifully
# structured data that matches the complex radar, timeline, and scenario UI requirements.

def mock_analyze_resume(filename: str, file_content: str = "") -> dict:
    """Generates detailed mock analytics for Resume Intelligence Engine (Module 1)."""
    score = calculate_ats_score(file_content) if file_content else 78
    
    # Simple extraction of skills if present in text
    skills = ["Python", "SQL", "HTML/CSS", "JavaScript", "Git", "React (Basic)"]
    if file_content:
        all_possible_skills = ["python", "javascript", "typescript", "react", "node", "html", "css", "sql", "mongodb", "postgres", "docker", "kubernetes", "aws", "git"]
        found_skills = [s.capitalize() if s != 'sql' and s != 'html' and s != 'css' else s.upper() for s in all_possible_skills if s in file_content.lower()]
        if found_skills:
            skills = list(set(skills + found_skills))
            
    # Simple extraction of education if present in text
    education = "B.S. in Computer Science"
    if file_content:
        edu_keywords = ["b.tech", "b.s.", "m.s.", "m.tech", "bachelor", "master", "ph.d", "computer science", "engineering", "degree", "diploma"]
        for line in file_content.split('\n'):
            if any(k in line.lower() for k in edu_keywords):
                cleaned_line = line.strip()
                if cleaned_line and len(cleaned_line) > 5 and len(cleaned_line) < 100:
                    education = cleaned_line
                    break

    return {
        "ats_score": score,
        "skills": skills,
        "projects": [
            {
                "title": "E-Commerce Dashboard",
                "description": "Built a responsive sales visualization application using Python Flask and ChartJS.",
                "tech_used": ["Python", "Flask", "JavaScript", "HTML/CSS"]
            },
            {
                "title": "Portfolio Website",
                "description": "Personal website designed and hosted on Netlify.",
                "tech_used": ["HTML", "CSS", "Vanilla JS"]
            }
        ],
        "certifications": [
            "Google Data Analytics Certificate",
            "Responsive Web Design - freeCodeCamp"
        ],
        "experience_level": "Entry Level (0-2 years)",
        "education": education,
        "readiness_score": min(score + 5, 95),
        "improvements": [
            {
                "category": "Quantify Achievements",
                "description": "Add metrics to project descriptions (e.g. 'improved page load times by 20%').",
                "impact_score": 15
            },
            {
                "category": "Skills Alignment",
                "description": "Increase frequency of Cloud Computing / AWS keywords to align with modern Dev roles.",
                "impact_score": 10
            },
            {
                "category": "Formatting",
                "description": "Remove multi-column layout to ensure ATS compatibility.",
                "impact_score": 8
            }
        ]
    }

def mock_skill_gap(role: str) -> dict:
    """Computes a detailed skill gap analysis based on typical market requirements (Module 2)."""
    role_requirements = {
        "Software Engineer": {
            "required": ["React", "Node.js", "Docker", "Algorithms & DS", "TypeScript"],
            "missing": ["Docker", "TypeScript", "Algorithms & DS"],
            "match_percent": 60,
            "priority": [
                {"skill": "Algorithms & DS", "market_demand": "High", "priority": 1},
                {"skill": "TypeScript", "market_demand": "High", "priority": 2},
                {"skill": "Docker", "market_demand": "Medium", "priority": 3}
            ]
        },
        "Data Scientist": {
            "required": ["Pandas", "Scikit-Learn", "Machine Learning", "Data Visualization", "Deep Learning"],
            "missing": ["Machine Learning", "Scikit-Learn", "Deep Learning"],
            "match_percent": 55,
            "priority": [
                {"skill": "Machine Learning", "market_demand": "High", "priority": 1},
                {"skill": "Scikit-Learn", "market_demand": "High", "priority": 2},
                {"skill": "Deep Learning", "market_demand": "Medium", "priority": 3}
            ]
        },
        "AI Engineer": {
            "required": ["PyTorch", "Transformers", "LangChain", "Vector Databases", "Prompt Engineering"],
            "missing": ["PyTorch", "Transformers", "LangChain", "Vector Databases"],
            "match_percent": 40,
            "priority": [
                {"skill": "Transformers & LLMs", "market_demand": "High", "priority": 1},
                {"skill": "PyTorch", "market_demand": "High", "priority": 1},
                {"skill": "LangChain & Vector DBs", "market_demand": "High", "priority": 2}
            ]
        },
        "Product Manager": {
            "required": ["Product Strategy", "User Research", "Agile Roadmap", "Data Analytics", "UX Design"],
            "missing": ["Product Strategy", "User Research", "Agile Roadmap"],
            "match_percent": 50,
            "priority": [
                {"skill": "Product Strategy", "market_demand": "High", "priority": 1},
                {"skill": "Agile Roadmap", "market_demand": "Medium", "priority": 2},
                {"skill": "User Research", "market_demand": "Medium", "priority": 3}
            ]
        },
        "Cloud Engineer": {
            "required": ["AWS", "Terraform", "Kubernetes", "Linux", "CI/CD Pipelines"],
            "missing": ["AWS", "Terraform", "Kubernetes", "CI/CD Pipelines"],
            "match_percent": 30,
            "priority": [
                {"skill": "AWS Core Services", "market_demand": "High", "priority": 1},
                {"skill": "Kubernetes", "market_demand": "High", "priority": 2},
                {"skill": "Terraform (IaC)", "market_demand": "Medium", "priority": 3}
            ]
        }
    }
    
    # default fallback
    info = role_requirements.get(role, {
        "required": ["Advanced Programming", "System Design", "Cloud Infrastructure"],
        "missing": ["System Design", "Cloud Infrastructure"],
        "match_percent": 50,
        "priority": [
            {"skill": "System Design", "market_demand": "High", "priority": 1},
            {"skill": "Cloud Infrastructure", "market_demand": "Medium", "priority": 2}
        ]
    })
    
    return {
        "role": role,
        "match_percentage": info["match_percent"],
        "missing_skills": info["missing"],
        "priority_skills": info["priority"],
        "learning_recommendations": [
            {
                "title": f"Mastering {info['missing'][0] if info['missing'] else 'Advanced Tech'}",
                "provider": "Udemy",
                "url": "https://www.udemy.com",
                "type": "course"
            },
            {
                "title": f"Hands-on {info['missing'][-1] if info['missing'] else 'DevOps'}",
                "provider": "Coursera",
                "url": "https://www.coursera.org",
                "type": "certification"
            },
            {
                "title": f"Crash Course on {info['missing'][0] if info['missing'] else 'Core Fundamentals'}",
                "provider": "YouTube",
                "url": "https://www.youtube.com",
                "type": "video"
            }
        ]
    }

def mock_career_predictions(skills: list) -> list:
    """Predicts suitable careers based on current skills (Module 3)."""
    return [
        {
            "title": "Full Stack Developer",
            "probability": 0.85,
            "growth_potential": "High Growth",
            "demand_trend": "Increasing (+18% YoY)",
            "salary_range": "₹8 LPA - ₹18 LPA",
            "roadmap": [
                {"phase": "Phase 1: Deep Dive React & State Management", "timeframe": "Month 1-2", "goals": ["Zustand / Redux", "Tailwind styling masterclass"]},
                {"phase": "Phase 2: Backend & Database Integration", "timeframe": "Month 3-4", "goals": ["Node.js with Express", "MongoDB aggregation pipelines"]},
                {"phase": "Phase 3: Deployment & Cloud Fundamentals", "timeframe": "Month 5-6", "goals": ["Vercel and AWS EC2 deployments", "Docker containers"]}
            ]
        },
        {
            "title": "Data Analyst",
            "probability": 0.78,
            "growth_potential": "Stable",
            "demand_trend": "Steady (+12% YoY)",
            "salary_range": "₹6 LPA - ₹12 LPA",
            "roadmap": [
                {"phase": "Phase 1: Advanced Analytics & PowerBI", "timeframe": "Month 1-2", "goals": ["DAX Formulas", "Interactive Dashboard Design"]},
                {"phase": "Phase 2: Python Advanced Pandas & SQL", "timeframe": "Month 3-4", "goals": ["Complex query optimization", "Automating workflows with Python"]}
            ]
        },
        {
            "title": "AI Engineer",
            "probability": 0.62,
            "growth_potential": "Exponential Growth",
            "demand_trend": "Surging (+45% YoY)",
            "salary_range": "₹12 LPA - ₹30 LPA",
            "roadmap": [
                {"phase": "Phase 1: Python ML Frameworks", "timeframe": "Month 1-3", "goals": ["Scikit-Learn", "Neural Networks Intro"]},
                {"phase": "Phase 2: GenAI & RAG Orchestration", "timeframe": "Month 4-6", "goals": ["LangChain/LlamaIndex", "ChromaDB vector embedding pipeline"]}
            ]
        },
        {
            "title": "Solutions Architect",
            "probability": 0.55,
            "growth_potential": "High Growth",
            "demand_trend": "Increasing (+15% YoY)",
            "salary_range": "₹15 LPA - ₹35 LPA",
            "roadmap": [
                {"phase": "Phase 1: Cloud Provider Certification", "timeframe": "Month 1-4", "goals": ["AWS Solutions Architect Associate", "Terraform fundamentals"]}
            ]
        },
        {
            "title": "QA Automation Engineer",
            "probability": 0.50,
            "growth_potential": "Stable",
            "demand_trend": "Moderate (+8% YoY)",
            "salary_range": "₹5 LPA - ₹10 LPA",
            "roadmap": [
                {"phase": "Phase 1: Automation frameworks", "timeframe": "Month 1-2", "goals": ["Selenium with Python", "Playwright basics"]}
            ]
        }
    ]

def mock_learning_roadmap(months: int, goal_role: str) -> dict:
    """Generates learning plan roadmap for a specified duration (Module 4)."""
    weeks = months * 4
    weekly_goals = []
    
    topics = [
        "Language Syntax & Fundamentals",
        "Data Structures & Collections",
        "Control Flows, Loops & Error Handling",
        "Database SQL Syntax & Relational Design",
        "Intro to Web Architecture & HTTP",
        "Frontend Basics (HTML/CSS layout patterns)",
        "JavaScript ES6+ & DOM Operations",
        "React core concepts: Props & State",
        "Hooks & Component lifecycle methods",
        "API Integration using Fetch/Axios",
        "Backend Routing & Controller patterns",
        "ORM/ODM Database integration",
        "Authentication using JWT & Cookies",
        "Testing: Unit & Integration tests",
        "CI/CD basics & GitHub Actions",
        "Docker & Containerization fundamentals"
    ]
    
    for i in range(1, weeks + 1):
        topic_idx = (i - 1) % len(topics)
        weekly_goals.append({
            "week": i,
            "topic": topics[topic_idx],
            "resources": [
                f"Coursera Video: {topics[topic_idx]} Explained",
                f"Udemy Exercise: Build a {topics[topic_idx].split(' ')[0]} script"
            ]
        })
        
    return {
        "duration_months": months,
        "milestones": [
            f"Month 1: Command of core syntax and scripting flow",
            f"Month {months // 2 if months > 2 else 2}: Full integration of UI and database components",
            f"Month {months}: Production grade project creation and cloud deployment"
        ],
        "weekly_goals": weekly_goals,
        "recommended_projects": [
            {
                "title": f"{goal_role} Portal Project",
                "description": f"Build a multi-tier client-server application showing {goal_role} skills.",
                "difficulty": "Medium"
            }
        ]
    }

def mock_job_recommendations(skills: list, role: str = "Software Engineer", location: str = "", work_mode: str = "") -> list:
    """Fetches job recommendations based on skills and target role in India (Module 5)."""
    import random
    
    # Clean role to make sure it's capitalized nicely
    role = role.strip() if role else "Software Engineer"
    
    # Generate 4 dynamic job titles based on the user's dream job / role
    titles = [
        f"Junior {role}",
        f"{role}",
        f"Senior {role}" if "Senior" not in role else f"Lead {role}",
        f"Associate {role}"
    ]
    
    companies = [
        "TechNova Solutions India",
        "Wipro",
        "Infosys",
        "TCS Research",
        "Cognizant",
        "HCLTech",
        "Jio Platforms",
        "Paytm"
    ]
    selected_companies = random.sample(companies, min(len(companies), 4))
    while len(selected_companies) < 4:
        selected_companies.append("TechCorp India")
    
    salaries = [
        "₹6 LPA - ₹9 LPA",
        "₹10 LPA - ₹15 LPA",
        "₹16 LPA - ₹25 LPA",
        "₹8 LPA - ₹12 LPA"
    ]
    
    # Let's derive required skills from user's skills and some general skills
    cleaned_skills = [s.capitalize() for s in skills]
    
    # Let's construct a list of standard tech skills
    base_skills = ["Python", "SQL", "Git", "Docker", "Java", "React", "AWS"]
    
    locations = [
        "Bengaluru, India",
        "Hyderabad, India",
        "Pune, India",
        "Mumbai, India",
        "Gurgaon, India",
        "Noida, India",
        "Chennai, India"
    ]
    
    jobs = []
    for i in range(4):
        # Dynamically create required skills using some user skills and base skills
        sample_size_skills = min(len(cleaned_skills), 3)
        sampled_user_skills = random.sample(cleaned_skills, sample_size_skills) if sample_size_skills > 0 else []
        sampled_base_skills = random.sample(base_skills, 2)
        req_skills = list(set(sampled_user_skills + sampled_base_skills))
        if not req_skills:
            req_skills = ["Python", "SQL"]
            
        # Calculate match percentage
        cand_skills_set = set(s.lower() for s in skills)
        req_skills_set = set(s.lower() for s in req_skills)
        overlap = cand_skills_set.intersection(req_skills_set)
        match_pct = 50 + int((len(overlap) / max(len(req_skills_set), 1)) * 45)
        match_pct = min(match_pct, 98)
        
        work_modes = ["Remote", "Hybrid", "Onsite", "Remote"]
        loc = random.choice(locations) if work_modes[i] != "Remote" else "Remote (India)"
        
        from urllib.parse import quote
        search_terms = f"{titles[i]} {selected_companies[i]}"
        apply_url = f"https://www.linkedin.com/jobs/search/?keywords={quote(search_terms)}"
        
        jobs.append({
            "id": f"job-{i+1}-{role.lower().replace(' ', '-')}",
            "title": titles[i],
            "company": selected_companies[i],
            "location": loc,
            "salary_range": salaries[i],
            "match_percentage": match_pct,
            "required_skills": req_skills,
            "work_mode": work_modes[i],
            "apply_url": apply_url,
            "explanation": f"Strong alignment with your profile. Your matching capability in {', '.join(overlap) if overlap else 'core technical stacks'} makes you a prime candidate for this vacancy in India."
        })
        
    if work_mode and work_mode != "All":
        jobs = [j for j in jobs if j["work_mode"].lower() == work_mode.lower()]
        
    return jobs


def mock_salary_prediction(skills: list, experience: str) -> dict:
    """Predicts salary trends and provides 'what-if' skill upgrades scenarios (Module 6)."""
    current = 550000  # Default ₹5.5 LPA
    
    if "Python" in skills or "SQL" in skills:
        current = 650000
    if len(skills) > 5:
        current = 800000
        
    # future 5 years
    future = [current]
    for i in range(1, 6):
        growth = 1.10 + (i * 0.02) # 10% then 12%, etc
        future.append(int(future[-1] * growth))
        
    return {
        "current_market_salary": current,
        "future_projection_5yr": future[1:],
        "scenarios": [
            {
                "upskill_name": "Learn AWS / Cloud Dev",
                "salary_projection": int(current * 1.35),
                "multiplier": 1.35
            },
            {
                "upskill_name": "Learn Generative AI & Agents",
                "salary_projection": int(current * 1.65),
                "multiplier": 1.65
            },
            {
                "upskill_name": "Learn System Design & Architecture",
                "salary_projection": int(current * 1.45),
                "multiplier": 1.45
            }
        ]
    }



def mock_industry_trends() -> dict:
    """Exposes real-time emerging technology and hot skills statistics (Module 9)."""
    return {
        "emerging_technologies": [
            {"name": "Agentic AI & LangGraph", "description": "AI systems capable of task planning, multi-step orchestration, and tool use.", "importance_score": 98},
            {"name": "MCP (Model Context Protocol)", "description": "Standardized protocol connecting LLMs to local context tools and data.", "importance_score": 94},
            {"name": "AI Application Security", "description": "Guarding agent workflows against prompt injections and supply chain vectors.", "importance_score": 91},
            {"name": "WebGPU Engine Dev", "description": "Direct access to local acceleration inside clients for high-performance rendering.", "importance_score": 85}
        ],
        "top_in_demand_skills": [
            {"skill_name": "Agentic AI / LangGraph", "growth_yoy": 350, "demand_level": "Critical", "top_employers": ["OpenAI", "Google", "Anthropic", "Stripe"]},
            {"skill_name": "Cloud Native (Kubernetes, AWS)", "growth_yoy": 45, "demand_level": "High", "top_employers": ["Amazon", "Microsoft", "TCS", "Infosys"]},
            {"skill_name": "Next.js / TypeScript Web Dev", "growth_yoy": 35, "demand_level": "High", "top_employers": ["Vercel", "Meta", "Linear", "Netflix"]},
            {"skill_name": "Vector DB / RAG Tuning", "growth_yoy": 120, "demand_level": "Critical", "top_employers": ["Pinecone", "Chroma", "Deloitte", "PwC"]}
        ],
        "hiring_trends": [
            {"month": "Jan", "job_postings": 4500},
            {"month": "Feb", "job_postings": 5100},
            {"month": "Mar", "job_postings": 6200},
            {"month": "Apr", "job_postings": 7800},
            {"month": "May", "job_postings": 8500},
            {"month": "Jun", "job_postings": 9200}
        ]
    }

def mock_career_simulation(skills: list, goal: str = "") -> list:
    """Flagship AI Career Simulation paths mapping projections (Module 10)."""
    current_val = 600000
    
    return [
        {
            "scenario": "Scenario A: Specialize in Generative AI / Agents",
            "description": "Dedicate next 6 months to LangGraph, LLM fine-tuning, and RAG architectures.",
            "salary_projection": [current_val, int(current_val * 1.5), int(current_val * 2.2), int(current_val * 3.5)],
            "promotion_chance": 85,
            "job_opportunities_multiplier": 2.5
        },
        {
            "scenario": "Scenario B: Shift to Cloud Native Architecture & Devops",
            "description": "Focussed certification track for AWS Architect Associate, Kubernetes, and IaC (Terraform).",
            "salary_projection": [current_val, int(current_val * 1.25), int(current_val * 1.7), int(current_val * 2.4)],
            "promotion_chance": 70,
            "job_opportunities_multiplier": 1.8
        },
        {
            "scenario": "Scenario C: Steady state (No upskilling)",
            "description": "Maintain current skills without adding new domain stacks.",
            "salary_projection": [current_val, int(current_val * 1.05), int(current_val * 1.15), int(current_val * 1.25)],
            "promotion_chance": 30,
            "job_opportunities_multiplier": 0.8
        }
    ]



# ----------------- DYNAMIC DYNAMIC AI SERVICES (LLM POWERED) -----------------

async def analyze_resume_api(filename: str, text: str) -> dict:
    if APP_MODE == "mock" or not groq_client:
        return mock_analyze_resume(filename, text)
    
    if not text or len(text.strip()) < 50:
        logger.warning(f"Resume text too short ({len(text)} chars) - returning mock data")
        return mock_analyze_resume(filename, text)

    # Truncate to avoid token limits but keep most of the resume
    resume_snippet = text[:6000] if len(text) > 6000 else text
    
    system_prompt = (
        "You are an expert ATS (Applicant Tracking System) resume parser and career coach. "
        "Your job is to carefully read the ENTIRE resume text provided and extract accurate information. "
        "You MUST return ONLY a valid JSON object — no explanation, no markdown fences, no extra text. "
        "Extract the REAL data from the resume, do NOT make up or hallucinate information."
    )
    
    prompt = f"""Parse the following resume and return a JSON object with EXACTLY these keys:

{{
  "ats_score": <integer 0-100 reflecting ATS keyword density and format quality>,
  "skills": [<list all technical and soft skills you find in the resume>],
  "projects": [
    {{
      "title": "<actual project name from resume>",
      "description": "<brief description of what was built>",
      "tech_used": ["<technologies actually used>"]
    }}
  ],
  "certifications": ["<list every certification, course or credential mentioned>"],
  "experience_level": "<Fresher (0 years) | Entry Level (0-2 years) | Mid Level (3-5 years) | Senior Level (5+ years)>",
  "education": "<university name, major, degree like B.Tech in Computer Science, or similar>",
  "readiness_score": <integer 0-100 reflecting overall job market readiness>,
  "improvements": [
    {{
      "category": "<improvement area>",
      "description": "<specific actionable advice based on what's actually in the resume>",
      "impact_score": <integer 1-20>
    }}
  ]
}}

IMPORTANT RULES:
- Extract REAL information from the resume text only.
- skills must include every programming language, framework, tool, library, database, and soft skill you find.
- If a section is not present (e.g., no projects), return an empty array [].
- Provide at least 3 improvements based on actual gaps you see.
- Return ONLY the JSON object. No markdown, no explanation text.

RESUME TEXT TO PARSE:
---
{resume_snippet}
---"""
    
    res = await call_llm_json(prompt, system_prompt)
    if res and isinstance(res, dict):
        logger.info(f"Successfully parsed resume via LLM: {len(res.get('skills', []))} skills found")
        
        # Robust schema validation and default population
        try:
            res["ats_score"] = int(res.get("ats_score", 70))
        except (ValueError, TypeError):
            res["ats_score"] = 70

        res["skills"] = [str(s) for s in res.get("skills", []) if s]
        
        raw_projects = res.get("projects", [])
        clean_projects = []
        if isinstance(raw_projects, list):
            for proj in raw_projects:
                if isinstance(proj, dict):
                    clean_projects.append({
                        "title": str(proj.get("title", "Project")),
                        "description": str(proj.get("description", "")),
                        "tech_used": [str(t) for t in proj.get("tech_used", []) if t]
                    })
        res["projects"] = clean_projects
        
        res["certifications"] = [str(c) for c in res.get("certifications", []) if c]
        res["experience_level"] = str(res.get("experience_level", "Fresher (0 years)"))
        res["education"] = str(res.get("education", "B.S. in Computer Science"))
        
        try:
            res["readiness_score"] = int(res.get("readiness_score", 75))
        except (ValueError, TypeError):
            res["readiness_score"] = 75
            
        raw_improvements = res.get("improvements", [])
        clean_improvements = []
        if isinstance(raw_improvements, list):
            for imp in raw_improvements:
                if isinstance(imp, dict):
                    try:
                        impact = int(imp.get("impact_score", 10))
                    except (ValueError, TypeError):
                        impact = 10
                    clean_improvements.append({
                        "category": str(imp.get("category", "General")),
                        "description": str(imp.get("description", "Improve resume details.")),
                        "impact_score": impact
                    })
        res["improvements"] = clean_improvements
        
        # Calculate algorithmic ATS score to calibrate LLM score
        alg_score = calculate_ats_score(text)
        llm_score = res["ats_score"]
        calibrated_score = int(0.4 * alg_score + 0.6 * llm_score)
        res["ats_score"] = calibrated_score
        
        return res
        
    logger.warning("LLM resume parsing failed or returned invalid JSON, falling back to mock")
    return mock_analyze_resume(filename, text)

async def skill_gap_api(skills: list, role: str) -> dict:
    if APP_MODE == "mock" or not groq_client:
        return mock_skill_gap(role)
    
    prompt = (
        f"Perform a skill gap analysis for a user with skills: {skills}.\n"
        f"The target role is '{role}'.\n"
        f"Identify missing skills, priority skills matching the gap, and course recommendations.\n"
        f"Return ONLY a JSON object conforming exactly to this schema:\n"
        f"{{\n"
        f"  \"role\": \"{role}\",\n"
        f"  \"match_percentage\": 65,\n"
        f"  \"missing_skills\": [\"Docker\", \"Kubernetes\"],\n"
        f"  \"priority_skills\": [{{\n"
        f"    \"skill\": \"Docker\",\n"
        f"    \"market_demand\": \"High\",\n"
        f"    \"priority\": 1\n"
        f"  }}],\n"
        f"  \"learning_recommendations\": [{{\n"
        f"    \"title\": \"Docker Mastery\",\n"
        f"    \"provider\": \"Udemy\",\n"
        f"    \"url\": \"https://www.udemy.com\",\n"
        f"    \"type\": \"course\"\n"
        f"  }}]\n"
        f"}}\n"
    )
    res = await call_llm_json(prompt, "You are an expert skill gap analysis engine.")
    if res and "missing_skills" in res:
        return res
    return mock_skill_gap(role)

async def career_prediction_api(skills: list, experience: str, education: str) -> list:
    if APP_MODE == "mock" or not groq_client:
        return mock_career_predictions(skills)
    
    prompt = (
        f"Based on user profile (Education: {education}, Experience: {experience}, Skills: {skills}), "
        f"predict exactly 5 suitable career paths.\n"
        f"For each path, provide a probability, growth, trend, and a 3-phase roadmap.\n"
        f"Return ONLY a JSON object containing a 'predictions' key with an array of 5 objects:\n"
        f"{{\n"
        f"  \"predictions\": [\n"
        f"    {{\n"
        f"      \"title\": \"Full Stack Developer\",\n"
        f"      \"probability\": 0.85,\n"
        f"      \"growth_potential\": \"High Growth\",\n"
        f"      \"demand_trend\": \"Increasing (+18% YoY)\",\n"
        f"      \"salary_range\": \"₹8 LPA - ₹18 LPA\",\n"
        f"      \"roadmap\": [\n"
        f"        {{\n"
        f"          \"phase\": \"Phase 1: React & State Management\",\n"
        f"          \"timeframe\": \"Month 1-2\",\n"
        f"          \"goals\": [\"Zustand / Redux\", \"Tailwind Masterclass\"]\n"
        f"        }}\n"
        f"      ]\n"
        f"    }}\n"
        f"  ]\n"
        f"}}\n"
    )
    res = await call_llm_json(prompt, "You are a career forecasting advisor.")
    if res and "predictions" in res and len(res["predictions"]) > 0:
        return res["predictions"]
    return mock_career_predictions(skills)

async def learning_roadmap_api(skills: list, role: str, duration: int) -> dict:
    if APP_MODE == "mock" or not groq_client:
        return mock_learning_roadmap(duration, role)
    
    prompt = (
        f"Create a week-by-week learning roadmap for duration {duration} months (which is {duration * 4} weeks) "
        f"to help a user upskill from {skills} to '{role}'.\n"
        f"Include major milestones and recommended projects.\n"
        f"Return ONLY a JSON object conforming exactly to this schema:\n"
        f"{{\n"
        f"  \"duration_months\": {duration},\n"
        f"  \"milestones\": [\"Month 1: Fundamentals\", \"Month 2: Advance\"],\n"
        f"  \"weekly_goals\": [\n"
        f"    {{\n"
        f"      \"week\": 1,\n"
        f"      \"topic\": \"Syntax & Basics\",\n"
        f"      \"resources\": [\"Coursera Course: Python\"]\n"
        f"    }}\n"
        f"  ],\n"
        f"  \"recommended_projects\": [{{\n"
        f"    \"title\": \"Portfolio\",\n"
        f"    \"description\": \"Personal site\",\n"
        f"    \"difficulty\": \"Medium\"\n"
        f"  }}]\n"
        f"}}\n"
        f"Create entries for all {duration * 4} weeks."
    )
    res = await call_llm_json(prompt, "You are a curriculum design specialist.")
    if res and "weekly_goals" in res:
        return res
    return mock_learning_roadmap(duration, role)

async def fetch_real_jobs() -> list:
    """Fetches active job openings from The Muse's public API."""
    url = "https://www.themuse.com/api/public/jobs"
    params = [
        ("category", "Software Engineering"),
        ("category", "Data Science"),
        ("category", "Product Management"),
        ("page", "1")
    ]
    try:
        async with httpx.AsyncClient(transport=httpx.AsyncHTTPTransport(local_address="0.0.0.0"), timeout=3.0) as client:
            response = await client.get(url, params=params)
            if response.status_code == 200:
                data = response.json()
                return data.get("results", [])
    except Exception as e:
        logger.error(f"Error fetching real jobs: {e}")
        return []

async def job_recommendations_api(skills: list, experience: str, work_mode: str, role: str = "Software Engineer") -> list:
    # Use ChromaDB to perform local dense semantic search for the best job matches in India
    from app.database import chroma
    
    # Retrieve candidates semantically, then filter by work mode and slice
    try:
        jobs = chroma.search_jobs_semantic(skills, role, limit=15)
    except Exception as e:
        logger.error(f"ChromaDB search failed: {e}. Falling back to mock generator.")
        jobs = []
        
    # If Chroma search yielded nothing, fallback to mock generator
    if not jobs:
        return mock_job_recommendations(skills, role=role, work_mode=work_mode)
        
    # Filter by work mode if specified
    if work_mode and work_mode != "All":
        jobs = [j for j in jobs if j["work_mode"].lower() == work_mode.lower()]
        
    # Prioritize and re-rank jobs whose titles overlap with the target dream role
    role_words = set(w.lower() for w in role.replace("/", " ").replace("-", " ").split() if len(w) > 2)
    if role_words:
        def get_re_rank_score(job):
            title_lower = job["title"].lower()
            score = job["match_percentage"]
            
            # Substantial boost for direct keyword overlap
            overlap_count = sum(1 for w in role_words if w in title_lower)
            if overlap_count > 0:
                score += 100 * overlap_count
                
            # Extra boost for exact phrase match
            if role.lower() in title_lower:
                score += 200
                
            return score
            
        jobs = sorted(jobs, key=get_re_rank_score, reverse=True)
        
    # Slice to top 4 recommendations
    jobs = jobs[:4]
    
    # If filters left us with no jobs, fallback to mock to guarantee response
    if not jobs:
        return mock_job_recommendations(skills, role=role, work_mode=work_mode)
        
    # For each job, if in API mode and Groq is active, generate a custom explanation
    if APP_MODE == "api" and groq_client:
        for job in jobs:
            explanation_prompt = (
                f"Candidate profile details:\n"
                f"- Selected Target Role: {role}\n"
                f"- Candidate Skills: {skills}\n"
                f"- Candidate Experience Level: {experience}\n\n"
                f"Job posting details:\n"
                f"- Title: {job['title']}\n"
                f"- Company: {job['company']}\n"
                f"- Location: {job['location']}\n"
                f"- Required Skills: {job['required_skills']}\n"
                f"- Job Description: {job.get('description', '')}\n\n"
                f"Write a concise, professional 1-2 sentence explanation tailored specifically to the candidate. "
                f"Explain why their skills make them a strong match for this position in India. Do not return any JSON or markdown, just the text explanation."
            )
            try:
                explanation = await call_llm(explanation_prompt, "You are a professional recruiting coordinator.")
                if explanation and explanation != "MOCK_RESPONSE":
                    job["explanation"] = explanation.strip()
            except Exception as e:
                logger.error(f"Failed to generate LLM explanation: {e}")
                
    return jobs

async def salary_prediction_api(skills: list, experience: str) -> dict:
    if APP_MODE == "mock" or not groq_client:
        return mock_salary_prediction(skills, experience)
    
    prompt = (
        f"Predict current and 5-year future market salaries (in INR) based on skills: {skills} "
        f"and experience: {experience}. Provide 3 what-if scenarios for upskilling.\n"
        f"Return ONLY a JSON object conforming exactly to this schema:\n"
        f"{{\n"
        f"  \"current_market_salary\": 650000,\n"
        f"  \"future_projection_5yr\": [715000, 786000, 865000, 951000, 1046000],\n"
        f"  \"scenarios\": [\n"
        f"    {{\n"
        f"      \"upskill_name\": \"Learn Generative AI & Agents\",\n"
        f"      \"salary_projection\": 1072500,\n"
        f"      \"multiplier\": 1.65\n"
        f"    }}\n"
        f"  ]\n"
        f"}}"
    )
    res = await call_llm_json(prompt, "You are a tech industry compensation analyst.")
    if res and "current_market_salary" in res:
        return res
    return mock_salary_prediction(skills, experience)



async def industry_trends_api() -> dict:
    if APP_MODE == "mock" or not groq_client:
        return mock_industry_trends()
    
    prompt = (
        f"Generate a tech hiring industry trends report focusing on emerging technologies, "
        f"top in-demand skills, and hiring volumes for the last 6 months.\n"
        f"Return ONLY a JSON object conforming exactly to this schema:\n"
        f"{{\n"
        f"  \"emerging_technologies\": [{{\n"
        f"    \"name\": \"Agentic AI\",\n"
        f"    \"description\": \"Planning LLMs\",\n"
        f"    \"importance_score\": 95\n"
        f"  }}],\n"
        f"  \"top_in_demand_skills\": [{{\n"
        f"    \"skill_name\": \"LangGraph\",\n"
        f"    \"growth_yoy\": 250,\n"
        f"    \"demand_level\": \"Critical\",\n"
        f"    \"top_employers\": [\"Google\", \"Stripe\"]\n"
        f"  }}],\n"
        f"  \"hiring_trends\": [{{\n"
        f"    \"month\": \"Jan\",\n"
        f"    \"job_postings\": 4500\n"
        f"  }}]\n"
        f"}}"
    )
    res = await call_llm_json(prompt, "You are a tech hiring market intelligence researcher.")
    if res and "emerging_technologies" in res:
        return res
    return mock_industry_trends()

async def career_simulation_api(skills: list, experience: str, resume_text: str) -> list:
    if APP_MODE == "mock" or not groq_client:
        return mock_career_simulation(skills)
    
    prompt = (
        f"Simulate three different career tracks (Generative AI/Agents, Cloud/DevOps, and Steady State) "
        f"for a candidate with skills: {skills}, experience: {experience}, and resume: {resume_text}.\n"
        f"For each track, estimate 4-year salary projections, promotion probability, and opportunities multiplier.\n"
        f"Return ONLY a JSON object containing a 'scenarios' key with an array of 3 objects conforming exactly to this schema:\n"
        f"{{\n"
        f"  \"scenarios\": [\n"
        f"    {{\n"
        f"      \"scenario\": \"Scenario A: Specialize in Generative AI / Agents\",\n"
        f"      \"description\": \"Dedicate next 6 months to LangGraph, LLM fine-tuning, and RAG.\",\n"
        f"      \"salary_projection\": [600000, 900000, 1320000, 2100000],\n"
        f"      \"promotion_chance\": 85,\n"
        f"      \"job_opportunities_multiplier\": 2.5\n"
        f"    }}\n"
        f"  ]\n"
        f"}}"
    )
    res = await call_llm_json(prompt, "You are a career path simulator.")
    if res and "scenarios" in res and len(res["scenarios"]) > 0:
        return res["scenarios"]
    return mock_career_simulation(skills)


