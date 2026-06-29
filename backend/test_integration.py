import httpx
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_flow():
    # Use a client with a 60s timeout to allow Groq LLM generations to finish
    with httpx.Client(timeout=60.0) as client:
        # 1. Register a new user
        print("Testing Registration...")
        import time
        email = f"test_user_{int(time.time())}@aicg.com"
        reg_data = {
            "name": "Integration Test User",
            "email": email,
            "password": "password123"
        }
        
        # Check if register is successful
        reg_res = client.post(f"{BASE_URL}/auth/register", json=reg_data)
        if reg_res.status_code == 400 and "Email already registered" in reg_res.text:
            print("User already registered, attempting login instead...")
        elif reg_res.status_code != 200:
            print("Registration failed:", reg_res.status_code, reg_res.text)
            return
        else:
            print("Registration successful!")
            
        # 2. Login
        print("\nTesting Login...")
        login_data = {
            "email": email,
            "password": "password123"
        }
        login_res = client.post(f"{BASE_URL}/auth/login", json=login_data)
        if login_res.status_code != 200:
            print("Login failed:", login_res.status_code, login_res.text)
            return
            
        token = login_res.json()["access_token"]
        print("Login successful! Token acquired.")
        headers = {"Authorization": f"Bearer {token}"}
        
        # 3. Get profile
        print("\nFetching user profile...")
        me_res = client.get(f"{BASE_URL}/auth/me", headers=headers)
        print("Profile fields:", json.dumps(me_res.json(), indent=2))
        
        # 4. Update profile parameter setup (simulates ProfileSetup.jsx)
        print("\nSetting up profile parameters...")
        setup_data = {
            "education": "B.Tech in Computer Science",
            "experience": "Entry Level (0-2 years)",
            "skills": ["Python", "SQL", "HTML"],
            "career_goals": ["AI Engineer"]
        }
        setup_res = client.put(f"{BASE_URL}/auth/profile", json=setup_data, headers=headers)
        if setup_res.status_code != 200:
            print("Profile setup failed:", setup_res.text)
            return
        print("Profile setup successful:", json.dumps(setup_res.json(), indent=2))
        
        # 5. Upload resume with custom text content
        print("\nUploading mock resume content to verify parsing, dynamic ATS scoring, and profile auto-completion...")
        resume_content = (
            "John Doe\n"
            "Email: johndoe@gmail.com\n"
            "Phone: +1 555-0199\n"
            "LinkedIn: linkedin.com/in/johndoe\n\n"
            "Education:\n"
            "Master of Science in Artificial Intelligence, Stanford University, 2025\n\n"
            "Skills:\n"
            "Python, PyTorch, React, SQL, Git, Docker, Kubernetes, AWS, FastAPI, Machine Learning\n\n"
            "Experience:\n"
            "Intern AI Developer at OpenAI (6 months)\n"
            "- Optimized transformer modeling layouts and latency by 15%\n"
            "- Implemented robust data loading pipelines"
        )
        
        files = {"file": ("resume.txt", resume_content, "text/plain")}
        upload_res = client.post(f"{BASE_URL}/resume/upload", files=files, headers=headers)
        if upload_res.status_code != 200:
            print("Resume upload failed:", upload_res.status_code, upload_res.text)
            return
            
        analysis = upload_res.json()
        print("Resume analysis result:")
        print("  ATS Score (calibrated):", analysis.get("ats_score"))
        print("  Extracted Skills:", analysis.get("skills"))
        print("  Extracted Education:", analysis.get("education"))
        print("  Experience Level:", analysis.get("experience_level"))
        
        # Check if user profile was automatically updated with parsed education & experience
        print("\nChecking if profile updated automatically...")
        me_after = client.get(f"{BASE_URL}/auth/me", headers=headers).json()
        print("  Profile Education:", me_after.get("education"))
        print("  Profile Experience Level:", me_after.get("experience"))
        print("  Profile Skills:", me_after.get("skills"))
        
        # 6. Test skill gap analyzer
        print("\nTesting Skill Gap Analyzer...")
        gap_res = client.get(f"{BASE_URL}/skills/gap?role=AI Engineer", headers=headers)
        print("  Skill Gap Match:", gap_res.json().get("match_percentage"), "%")
        print("  Missing Skills:", gap_res.json().get("missing_skills"))
        
        # 7. Test career path predictor
        print("\nTesting Career Path Predictor...")
        pred_res = client.get(f"{BASE_URL}/careers/predict", headers=headers)
        print("  Careers predicted count:", len(pred_res.json().get("predictions", [])))
        
        # 8. Test learning roadmap generator
        print("\nTesting Learning Roadmap Generator...")
        roadmap_res = client.get(f"{BASE_URL}/roadmaps/generate?role=AI Engineer", headers=headers)
        print("  Roadmap duration:", roadmap_res.json().get("duration_months"), "months")
        print("  Milestones count:", len(roadmap_res.json().get("milestones", [])))
        
        # 9. Test job recommendations
        print("\nTesting Job Recommendations (with real LinkedIn query urls)...")
        jobs_res = client.get(f"{BASE_URL}/jobs/recommend", headers=headers)
        print("  Recommended jobs count:", len(jobs_res.json()))
        for j in jobs_res.json()[:2]:
            print(f"    - Title: {j.get('title')}, Company: {j.get('company')}, Apply URL: {j.get('apply_url')}")
            
        print("\nAll integration test cases executed successfully!")

if __name__ == "__main__":
    test_flow()
