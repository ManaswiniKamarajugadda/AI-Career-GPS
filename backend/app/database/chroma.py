import os
import logging
import chromadb
from chromadb.utils import embedding_functions

logger = logging.getLogger(__name__)

# Resolve persistent directory path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PERSIST_DIR = os.path.join(BASE_DIR, "chroma_db")

# Setup default SentenceTransformers embedding function
embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")

# Global variables
chroma_client = None
jobs_collection = None

def get_chroma_client():
    global chroma_client
    if chroma_client is None:
        try:
            chroma_client = chromadb.PersistentClient(path=PERSIST_DIR)
            logger.info(f"Initialized ChromaDB persistent client at: {PERSIST_DIR}")
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB client: {e}")
            raise e
    return chroma_client

def get_jobs_collection():
    global jobs_collection
    if jobs_collection is None:
        client = get_chroma_client()
        try:
            jobs_collection = client.get_or_create_collection(
                name="jobs",
                embedding_function=embedding_fn,
                metadata={"hnsw:space": "cosine"}
            )
        except Exception as e:
            logger.error(f"Failed to get/create jobs collection: {e}")
            raise e
    return jobs_collection

def init_chroma_db(force_reseed=False):
    """Initializes and seeds the ChromaDB jobs collection if empty."""
    collection = get_jobs_collection()
    
    # Check if collection is already populated
    count = collection.count()
    if count > 0 and not force_reseed:
        logger.info(f"ChromaDB jobs collection already has {count} entries. Skipping seeding.")
        return
        
    logger.info("ChromaDB jobs collection is empty. Seeding job postings...")
    
    # Representative Indian tech jobs corpus
    jobs_seed_data = [
        {
            "id": "job-seed-1",
            "title": "AI Engineer",
            "company": "TechNova Solutions",
            "location": "Bengaluru, India",
            "salary_range": "₹12 LPA - ₹18 LPA",
            "work_mode": "Hybrid",
            "required_skills": ["Python", "PyTorch", "LangChain", "SQL", "Git", "Machine Learning"],
            "description": "Join our core AI engineering team to build scalable RAG systems, orchestrate LangGraph agent workflows, and optimize LLM pipelines."
        },
        {
            "id": "job-seed-2",
            "title": "Software Engineer",
            "company": "Wipro",
            "location": "Hyderabad, India",
            "salary_range": "₹8 LPA - ₹12 LPA",
            "work_mode": "Onsite",
            "required_skills": ["Java", "Spring Boot", "SQL", "AWS", "Git"],
            "description": "Backend developer responsible for building scalable RESTful microservices, managing relational databases, and deploying on AWS cloud infrastructure."
        },
        {
            "id": "job-seed-3",
            "title": "Full Stack Developer",
            "company": "Infosys",
            "location": "Pune, India",
            "salary_range": "₹9 LPA - ₹14 LPA",
            "work_mode": "Remote",
            "required_skills": ["React", "Node.js", "Express", "MongoDB", "HTML", "CSS", "JavaScript", "Git"],
            "description": "Design and develop modern web interfaces with React, integrate with Node.js/Express backend APIs, and manage document-based databases in MongoDB."
        },
        {
            "id": "job-seed-4",
            "title": "SRE Engineer",
            "company": "Jio Platforms",
            "location": "Mumbai, India",
            "salary_range": "₹14 LPA - ₹22 LPA",
            "work_mode": "Hybrid",
            "required_skills": ["Docker", "Kubernetes", "Linux", "AWS", "Bash", "Git", "Terraform"],
            "description": "Site reliability engineer responsible for maintaining high availability of containerized platforms, configuring CI/CD pipelines, and writing infrastructure as code."
        },
        {
            "id": "job-seed-5",
            "title": "Cloud Engineer",
            "company": "Paytm",
            "location": "Noida, India",
            "salary_range": "₹10 LPA - ₹16 LPA",
            "work_mode": "Remote",
            "required_skills": ["AWS", "Docker", "Linux", "Terraform", "Python", "Git"],
            "description": "Manage scalable cloud architectures, optimize AWS cost vectors, deploy container infrastructure, and enforce cloud security parameters."
        },
        {
            "id": "job-seed-6",
            "title": "Data Scientist",
            "company": "TCS Research",
            "location": "Chennai, India",
            "salary_range": "₹11 LPA - ₹17 LPA",
            "work_mode": "Onsite",
            "required_skills": ["Python", "Pandas", "Scikit-Learn", "SQL", "Data Visualization", "Jupyter", "Machine Learning"],
            "description": "Research-oriented position focusing on building statistical models, processing large data arrays in Pandas, and training regression/classification models."
        },
        {
            "id": "job-seed-7",
            "title": "DevOps Engineer",
            "company": "Cognizant",
            "location": "Bengaluru, India",
            "salary_range": "₹11 LPA - ₹16 LPA",
            "work_mode": "Hybrid",
            "required_skills": ["Docker", "Kubernetes", "Jenkins", "Git", "Linux", "Bash", "AWS"],
            "description": "Build and maintain continuous integration and continuous deployment pipelines, automate environment provisioning, and manage container orchestrators."
        },
        {
            "id": "job-seed-8",
            "title": "Frontend Developer",
            "company": "TechCorp India",
            "location": "Pune, India",
            "salary_range": "₹6 LPA - ₹10 LPA",
            "work_mode": "Hybrid",
            "required_skills": ["React", "JavaScript", "HTML", "CSS", "TypeScript", "Git"],
            "description": "Develop responsive, fluid web applications using React and TailwindCSS. Integrate third-party API web services and maintain state alignment."
        },
        {
            "id": "job-seed-9",
            "title": "Backend Developer",
            "company": "HCLTech",
            "location": "Gurgaon, India",
            "salary_range": "₹7 LPA - ₹11 LPA",
            "work_mode": "Onsite",
            "required_skills": ["Python", "FastAPI", "SQL", "PostgreSQL", "Docker", "Git"],
            "description": "Design RESTful backend APIs in FastAPI, write optimized SQL queries, and manage relational database models."
        },
        {
            "id": "job-seed-10",
            "title": "UI/UX Designer",
            "company": "Jio Platforms",
            "location": "Mumbai, India",
            "salary_range": "₹8 LPA - ₹13 LPA",
            "work_mode": "Onsite",
            "required_skills": ["Figma", "UI Design", "Prototyping", "Wireframing", "HTML", "CSS"],
            "description": "Create user journeys, wireframes, high-fidelity prototypes, and collaborate with frontend developers to implement interactive interfaces."
        },
        {
            "id": "job-seed-11",
            "title": "React Developer",
            "company": "Infosys",
            "location": "Bengaluru, India",
            "salary_range": "₹7 LPA - ₹11 LPA",
            "work_mode": "Remote",
            "required_skills": ["React", "JavaScript", "HTML", "CSS", "Git", "Redux"],
            "description": "Frontend developer focusing on modular React component styling, client state management, and high-performance dashboard interfaces."
        },
        {
            "id": "job-seed-12",
            "title": "Machine Learning Engineer",
            "company": "Tata Elxsi",
            "location": "Thiruvananthapuram, India",
            "salary_range": "₹10 LPA - ₹16 LPA",
            "work_mode": "Hybrid",
            "required_skills": ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "Machine Learning", "Git"],
            "description": "Train and optimize computer vision models, deploy machine learning graphs on edge hardware, and perform data pre-processing scripts."
        }
    ]
    
    documents = []
    metadatas = []
    ids = []
    
    for job in jobs_seed_data:
        # Create semantic document representation
        doc_str = (
            f"Job Title: {job['title']}\n"
            f"Company: {job['company']}\n"
            f"Location: {job['location']}\n"
            f"Work Mode: {job['work_mode']}\n"
            f"Skills: {', '.join(job['required_skills'])}\n"
            f"Description: {job['description']}"
        )
        documents.append(doc_str)
        
        # Save raw fields in metadata to reconstruct object easily
        metadatas.append({
            "title": job["title"],
            "company": job["company"],
            "location": job["location"],
            "salary_range": job["salary_range"],
            "work_mode": job["work_mode"],
            "required_skills": ",".join(job["required_skills"]),
            "description": job["description"]
        })
        ids.append(job["id"])
        
    try:
        collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        logger.info(f"Successfully seeded {len(ids)} job postings into ChromaDB.")
    except Exception as e:
        logger.error(f"Failed to seed ChromaDB: {e}")
        raise e

def search_jobs_semantic(skills: list, role: str, limit: int = 4) -> list:
    """Performs semantic search query on ChromaDB jobs collection."""
    collection = get_jobs_collection()
    
    # Formulate search query emphasizing the target dream role
    query = f"Target Role: {role}. Target Position: {role}. Role: {role}. Required Skills: {', '.join(skills)}."
    
    try:
        results = collection.query(
            query_texts=[query],
            n_results=limit
        )
        
        jobs = []
        if results and "documents" in results and len(results["documents"]) > 0:
            docs = results["documents"][0]
            metas = results["metadatas"][0]
            ids = results["ids"][0]
            distances = results["distances"][0] if "distances" in results else [0.5] * len(docs)
            
            for i in range(len(docs)):
                meta = metas[i]
                # Cosine distance returns 0 for identical, 1 for orthogonal.
                # Convert distance to a match percentage: match% = int((1 - distance) * 100)
                distance = distances[i]
                match_pct = int((1.0 - max(0.0, min(1.0, distance))) * 100)
                # Map scale to look like realistic match index (60 - 98)
                match_pct = int(60 + (match_pct * 0.38))
                match_pct = min(98, max(50, match_pct))
                
                req_skills = meta.get("required_skills", "").split(",")
                
                from urllib.parse import quote
                search_terms = f"{meta.get('title')} {meta.get('company')}"
                apply_url = f"https://www.linkedin.com/jobs/search/?keywords={quote(search_terms)}"
                
                jobs.append({
                    "id": ids[i],
                    "title": meta.get("title"),
                    "company": meta.get("company"),
                    "location": meta.get("location"),
                    "salary_range": meta.get("salary_range"),
                    "match_percentage": match_pct,
                    "required_skills": req_skills,
                    "work_mode": meta.get("work_mode"),
                    "apply_url": apply_url,
                    "description": meta.get("description", ""),
                    "explanation": f"Semantic match score in ChromaDB. Aligning details of {meta.get('title')} with your profile."
                })
        return jobs
    except Exception as e:
        logger.error(f"Error searching jobs in ChromaDB: {e}")
        return []
