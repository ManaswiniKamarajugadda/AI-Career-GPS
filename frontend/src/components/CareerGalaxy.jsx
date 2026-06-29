import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars, Html } from '@react-three/drei'
import * as THREE from 'three'
import {
  ArrowRight,
  Compass,
  RotateCcw,
  Coins,
  Terminal,
  TrendingUp
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

// Detailed roadmap data for each career planet domain
const DOMAINS_DATA = {
  ai: {
    id: 'ai',
    title: 'AI & Machine Learning Engineer',
    salary: '₹12 LPA - ₹30 LPA',
    demand: 'Surging (+45% YoY)',
    color: '#8B5CF6',
    accentColor: 'text-violet-700 dark:text-violet-400 border-violet-300 dark:border-violet-500/30 bg-violet-100 dark:bg-violet-500/10',
    btnColor: 'bg-violet-600 hover:bg-violet-500 shadow-violet-500/20',
    skills: ['Python', 'PyTorch', 'Transformers', 'LangChain', 'Vector Databases', 'LLM Fine-tuning'],
    milestones: [
      { phase: 'Month 1', title: 'ML Math & Foundations', desc: 'Linear algebra, probability, calculus, Pandas & Numpy' },
      { phase: 'Month 2', title: 'Deep Learning Basics', desc: 'Neural Networks, PyTorch syntax, and backpropagation models' },
      { phase: 'Month 3', title: 'Natural Language & CV', desc: 'Transformers, HuggingFace, tokenizers, CNNs and RNNs' },
      { phase: 'Month 4', title: 'LLMs & RAG Architectures', desc: 'LangChain, LlamaIndex, vector indexing, prompt engineering' },
      { phase: 'Month 5', title: 'Agentic workflows', desc: 'LangGraph, tool use, state machines, multi-agent frameworks' },
      { phase: 'Month 6', title: 'Model Scaling & Production', desc: 'vLLM, model quantization, Docker & Triton inference servers' }
    ]
  },
  datascience: {
    id: 'datascience',
    title: 'Data Scientist & Analytics Pro',
    salary: '₹6 LPA - ₹15 LPA',
    demand: 'Steady (+18% YoY)',
    color: '#06B6D4',
    accentColor: 'text-cyan-700 dark:text-cyan-400 border-cyan-300 dark:border-cyan-500/30 bg-cyan-100 dark:bg-cyan-500/10',
    btnColor: 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-500/20',
    skills: ['SQL', 'Python Pandas', 'Scikit-Learn', 'PowerBI / Tableau', 'Statistics', 'A/B Testing'],
    milestones: [
      { phase: 'Month 1', title: 'Advanced SQL & Excel', desc: 'Window functions, joins, schemas, aggregation, pivot tables' },
      { phase: 'Month 2', title: 'Exploratory Data Analysis', desc: 'Matplotlib, Seaborn, cleaning techniques, outliers detection' },
      { phase: 'Month 3', title: 'BI & Interactive Dashboards', desc: 'Building premium telemetry inside Tableau or PowerBI' },
      { phase: 'Month 4', title: 'Predictive Modeling', desc: 'Regressions, decision trees, random forests using Scikit-Learn' },
      { phase: 'Month 5', title: 'Statistics & A/B Experiments', desc: 'Hypothesis testing, p-values, sample sizing, cohort analysis' },
      { phase: 'Month 6', title: 'Big Data Fundamentals', desc: 'Introduction to Spark, Databricks, and SQL warehouse scaling' }
    ]
  },
  cloud: {
    id: 'cloud',
    title: 'Cloud Architect & DevOps Engineer',
    salary: '₹8 LPA - ₹20 LPA',
    demand: 'Increasing (+22% YoY)',
    color: '#3B82F6',
    accentColor: 'text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-500/30 bg-blue-100 dark:bg-blue-500/10',
    btnColor: 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20',
    skills: ['AWS / Azure', 'Docker', 'Kubernetes', 'Terraform (IaC)', 'CI/CD Pipelines', 'Linux Shell'],
    milestones: [
      { phase: 'Month 1', title: 'Linux Core & Bash Scripting', desc: 'Permissions, processes, network commands, scripting utility' },
      { phase: 'Month 2', title: 'AWS Cloud Fundamentals', desc: 'EC2, VPC, S3, IAM, Lambda, RDS configuration' },
      { phase: 'Month 3', title: 'Containerization (Docker)', desc: 'Writing Dockerfiles, multi-stage builds, volumes & compose' },
      { phase: 'Month 4', title: 'Infrastructure as Code (IaC)', desc: 'Terraform syntax, modules, states, configuring AWS resources' },
      { phase: 'Month 5', title: 'CI/CD Automated Pipelines', desc: 'GitHub Actions, Jenkins, automated testing and deployments' },
      { phase: 'Month 6', title: 'Kubernetes Orchestration', desc: 'Pods, deployments, services, ingress, Helm charts scale' }
    ]
  },
  cybersecurity: {
    id: 'cybersecurity',
    title: 'Cybersecurity & Security Specialist',
    salary: '₹7 LPA - ₹18 LPA',
    demand: 'Critical (+32% YoY)',
    color: '#EF4444',
    accentColor: 'text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/30 bg-red-100 dark:bg-red-500/10',
    btnColor: 'bg-red-600 hover:bg-red-500 shadow-red-500/20',
    skills: ['Network Security', 'Penetration Testing', 'Cryptography', 'SIEM Tools', 'Linux/Windows Security', 'OWASP Top 10'],
    milestones: [
      { phase: 'Month 1', title: 'Networking Fundamentals', desc: 'TCP/IP layers, routing, subnetting, Wireshark packet audits' },
      { phase: 'Month 2', title: 'System Security Hardening', desc: 'Configuring firewall rules, SSH security, IAM policies' },
      { phase: 'Month 3', title: 'Ethical Hacking Intro', desc: 'Nmap scanning, vulnerability assessment, OWASP fundamentals' },
      { phase: 'Month 4', title: 'Penetration Testing Tools', desc: 'Metasploit framework, SQL injection, XSS vectors, BurpSuite' },
      { phase: 'Month 5', title: 'SIEM & Incident Monitoring', desc: 'Splunk basics, log analysis, threat intelligence setups' },
      { phase: 'Month 6', title: 'Certifications Prep', desc: 'Studying CompTIA Security+ or CEH concepts, final challenge' }
    ]
  },
  fullstack: {
    id: 'fullstack',
    title: 'Full Stack Web Developer',
    salary: '₹6 LPA - ₹16 LPA',
    demand: 'High Demand (+15% YoY)',
    color: '#10B981',
    accentColor: 'text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/30 bg-emerald-100 dark:bg-emerald-500/10',
    btnColor: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20',
    skills: ['HTML/CSS/JS', 'TypeScript', 'React.js', 'Node.js / Express', 'Next.js', 'PostgreSQL / MongoDB'],
    milestones: [
      { phase: 'Month 1', title: 'Semantic UI & Modern CSS', desc: 'Flexbox, Grid, responsive viewports, Tailwind framework utility' },
      { phase: 'Month 2', title: 'JS ES6+ & TypeScript', desc: 'Asynchronous actions, API fetch, strict typing, modules' },
      { phase: 'Month 3', title: 'React Core Applications', desc: 'Props, hooks (useState, useEffect), global state (Zustand)' },
      { phase: 'Month 4', title: 'Backend Servers & DBs', desc: 'Node.js REST API with Express, SQL schema query optimization' },
      { phase: 'Month 5', title: 'Next.js & SSR Production', desc: 'Server components, server actions, route handlers deployment' },
      { phase: 'Month 6', title: 'Testing & Cloud Launch', desc: 'Jest unit tests, JWT auth integration, Vercel & Render host' }
    ]
  },
  product: {
    id: 'product',
    title: 'AI Product Manager (PM)',
    salary: '₹10 LPA - ₹25 LPA',
    demand: 'Premium (+20% YoY)',
    color: '#F59E0B',
    accentColor: 'text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-500/30 bg-amber-100 dark:bg-amber-500/10',
    btnColor: 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/20',
    skills: ['Product Strategy', 'Agile Roadmaps', 'User Research', 'Figma Wireframing', 'Data Telemetry', 'PRD Authoring'],
    milestones: [
      { phase: 'Month 1', title: 'Product Life Cycle Intro', desc: 'Understanding Agile methodologies, sprint cycles, role scopes' },
      { phase: 'Month 2', title: 'User Research & Personas', desc: 'Writing survey sheets, conducting interviews, identifying pain points' },
      { phase: 'Month 3', title: 'Wireframing & Prototyping', desc: 'Using Figma for clickable UX logic, MVP flow mapping' },
      { phase: 'Month 4', title: 'Writing PRDs & Specifications', desc: 'Defining clear user stories, acceptance criteria, and constraints' },
      { phase: 'Month 5', title: 'Data Analytics & Telemetry', desc: 'Tracking conversion loops, bounce rates, A/B funnel tests' },
      { phase: 'Month 6', title: 'Roadmap Execution & Launch', desc: 'Prioritizing features (RICE scoring), coordinate launch events' }
    ]
  }
}

// Dynamic procedural canvas texture generator for planets
const generatePlanetTexture = (colorHex, type) => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Base fill
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (type === 'ai') {
    // Cyber data network grids
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    // High-tech circuit nodes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 60; i++) {
      const px = Math.random() * canvas.width;
      const py = Math.random() * canvas.height;
      ctx.beginPath();
      ctx.arc(px, py, Math.random() * 2 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'gas') {
    // Jovian/gas bands
    for (let y = 0; y < canvas.height; y++) {
      const factor = Math.sin(y * 0.06) * Math.cos(y * 0.025);
      if (factor > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${factor * 0.22})`;
      } else {
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.abs(factor) * 0.18})`;
      }
      ctx.fillRect(0, y, canvas.width, 1);
    }
    // Spot storms
    for (let i = 0; i < 3; i++) {
      const sx = Math.random() * canvas.width;
      const sy = Math.random() * canvas.height;
      const rx = Math.random() * 30 + 10;
      const ry = rx * 0.5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Rocky planet with organic continent noise/craters
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let i = 0; i < 30; i++) {
      const cx = Math.random() * canvas.width;
      const cy = Math.random() * canvas.height;
      const r = Math.random() * 60 + 20;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 20; i++) {
      const cx = Math.random() * canvas.width;
      const cy = Math.random() * canvas.height;
      const r = Math.random() * 40 + 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// Radial gradient ring texture for gas giants
const generateRingTexture = (colorHex) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.1, colorHex + '22');
  grad.addColorStop(0.3, 'rgba(0,0,0,0)');
  grad.addColorStop(0.45, colorHex + 'cc');
  grad.addColorStop(0.6, colorHex + 'aa');
  grad.addColorStop(0.75, 'rgba(0,0,0,0)');
  grad.addColorStop(0.9, colorHex + 'ee');
  grad.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

// Custom Camera Controller that smooth-zooms onto selected planets
function CameraRig({ selectedPlanet, planetRefs, controlsRef }) {
  const { camera } = useThree()
  const defaultPos = useMemo(() => new THREE.Vector3(0, 10, 18), [])
  const defaultLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), [])
  const lastSelected = useRef(null)
  const transitionActive = useRef(false)
  const prevWorldPos = useRef(new THREE.Vector3())

  useEffect(() => {
    if (selectedPlanet) {
      transitionActive.current = true
    } else {
      transitionActive.current = false
    }
  }, [selectedPlanet])

  useFrame(() => {
    if (!controlsRef.current) return

    if (selectedPlanet && planetRefs.current[selectedPlanet]) {
      const mesh = planetRefs.current[selectedPlanet]
      const worldPos = new THREE.Vector3()
      mesh.getWorldPosition(worldPos)

      // If we are currently transitioning to a newly selected planet
      if (transitionActive.current) {
        // Calculate a viewpoint offset relative to the planet's position
        const viewOffset = new THREE.Vector3(0.6, 0.8, 2.5)
        const targetPos = new THREE.Vector3().copy(worldPos).add(viewOffset)
        
        camera.position.lerp(targetPos, 0.08)
        controlsRef.current.target.lerp(worldPos, 0.08)
        
        if (camera.position.distanceTo(targetPos) < 0.2) {
          transitionActive.current = false // Transition finished, track delta orbit
        }
      } else {
        // Translate the camera position by the planet's orbital delta to avoid zoom fights
        const delta = new THREE.Vector3().copy(worldPos).sub(prevWorldPos.current)
        camera.position.add(delta)
        controlsRef.current.target.copy(worldPos)
      }
      
      prevWorldPos.current.copy(worldPos)
    } else {
      // Transitioning back to default overview
      controlsRef.current.target.lerp(defaultLookAt, 0.08)
      camera.position.lerp(defaultPos, 0.08)
      lastSelected.current = null
    }

    controlsRef.current.update()
  })

  return null
}

// Glowing Core Market Star component
function MarketCoreHub({ theme }) {
  const meshRef = useRef(null)
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.2
      meshRef.current.rotation.x = clock.getElapsedTime() * 0.1
    }
  })

  const color = theme === 'light' ? '#A78BFA' : '#8B5CF6'

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <icosahedronGeometry args={[1.5, 2]} />
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={0.65}
      />
      <pointLight color={color} intensity={3.5} distance={20} decay={1.5} />
    </mesh>
  )
}

// Individual Planet Component that revolves around the core
function OrbitingPlanet({ id, radius, orbitRadius, speed, color, ring = false, wireMesh = false, onSelect, registerPlanet, angleOffset = 0, label, planetType = 'rocky' }) {
  const meshRef = useRef(null)
  const cloudsRef = useRef(null)
  const angle = useRef(angleOffset)

  // Use procedural texture generation to create unique surfaces
  const texture = useMemo(() => generatePlanetTexture(color, planetType), [color, planetType])
  const ringTexture = useMemo(() => (ring ? generateRingTexture(color) : null), [ring, color])

  useFrame((_, delta) => {
    if (meshRef.current) {
      // Calculate next orbit angle position
      angle.current += speed * delta
      const x = Math.cos(angle.current) * orbitRadius
      const z = Math.sin(angle.current) * orbitRadius
      
      meshRef.current.position.set(x, 0, z)
      meshRef.current.rotation.y += delta * 0.4 // Slow realistic rotation
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.15
      cloudsRef.current.rotation.x += delta * 0.05
    }
  })

  // Store mesh reference inside parent object for camera target logic
  useEffect(() => {
    if (meshRef.current) {
      registerPlanet(id, meshRef.current)
    }
  }, [id, registerPlanet])

  return (
    <group>
      {/* Orbit path ring visualizer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[orbitRadius - 0.02, orbitRadius + 0.02, 128]} />
        <meshBasicMaterial color="var(--theme-border)" transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>

      {/* Planet Mesh Group */}
      <group ref={meshRef} onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}>
        {/* Core sphere */}
        <mesh>
          <sphereGeometry args={[radius, 64, 64]} />
          <meshStandardMaterial
            map={texture}
            roughness={planetType === 'gas' ? 0.9 : 0.6}
            metalness={planetType === 'ai' ? 0.95 : 0.1}
          />
        </mesh>

        {/* Dynamic revolving clouds for realism */}
        {planetType !== 'ai' && (
          <mesh ref={cloudsRef}>
            <sphereGeometry args={[radius * 1.03, 32, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {/* 3D Projected Name Tag */}
        <Html distanceFactor={12} position={[0, radius + 0.6, 0]} center>
          <div className="px-3 py-1 rounded-xl bg-[var(--theme-glass-bg)] border border-[var(--theme-glass-border)] text-[9px] font-bold text-[var(--theme-text-primary)] font-space whitespace-nowrap pointer-events-none shadow-xl backdrop-blur-md transition-all hover:scale-105">
            {label}
          </div>
        </Html>

        {/* Ambient point light */}
        <pointLight color={color} intensity={1.2} distance={5} decay={2} />

        {/* Textured rings */}
        {ring && ringTexture && (
          <mesh rotation={[Math.PI / 2.6, 0, 0]}>
            <ringGeometry args={[radius * 1.35, radius * 2.25, 64]} />
            <meshStandardMaterial 
              map={ringTexture} 
              transparent 
              opacity={0.6} 
              side={THREE.DoubleSide}
              roughness={0.8}
            />
          </mesh>
        )}

        {/* Optional cybersecurity outer shielding grid */}
        {wireMesh && (
          <mesh>
            <sphereGeometry args={[radius * 1.3, 24, 24]} />
            <meshBasicMaterial color={color} wireframe transparent opacity={0.15} />
          </mesh>
        )}
      </group>
    </group>
  )
}

export default function CareerGalaxy() {
  const [selectedPlanet, setSelectedPlanet] = useState(null)
  const planetRefs = useRef({})
  const controlsRef = useRef(null)
  const token = useAuthStore((state) => state.token)
  const theme = useAuthStore((state) => state.theme)
  const navigate = useNavigate()

  const getThemeColor = (colorHex) => {
    if (theme === 'light') {
      switch (colorHex.toUpperCase()) {
        case '#8B5CF6': return '#C084FC'; // Pastel purple/violet
        case '#06B6D4': return '#67E8F9'; // Pastel cyan/teal
        case '#3B82F6': return '#93C5FD'; // Pastel blue
        case '#EF4444': return '#FCA5A5'; // Pastel red/rose
        case '#10B981': return '#6EE7B7'; // Pastel green/emerald
        case '#F59E0B': return '#FCD34D'; // Pastel amber/yellow
        default: return colorHex;
      }
    }
    return colorHex;
  };

  // Use useCallback to pass register function to avoid lint warnings about mutating ref props
  const registerPlanet = useCallback((id, mesh) => {
    planetRefs.current[id] = mesh
  }, [])

  // Click handler
  const handleSelectPlanet = (id) => {
    setSelectedPlanet(id)
  }

  const handleReset = () => {
    setSelectedPlanet(null)
  }

  // Auto-redirect helper
  const handleNextStep = () => {
    if (!selectedPlanet || !DOMAINS_DATA[selectedPlanet]) return
    const targetRole = DOMAINS_DATA[selectedPlanet].title
    if (token) {
      navigate(`/modules/roadmaps?role=${encodeURIComponent(targetRole)}`)
    } else {
      navigate(`/register?role=${encodeURIComponent(targetRole)}`)
    }
  }

  return (
    <div className="relative w-full h-[600px] md:h-[700px] rounded-3xl overflow-hidden glass border border-[var(--theme-glass-border)] bg-[var(--theme-bg-secondary)]/50 shadow-2xl">
      
      {/* 3D R3F Canvas Container */}
      <div className="w-full h-full cursor-grab active:cursor-grabbing">
        <Canvas camera={{ position: [0, 10, 18], fov: 50 }}>
          <ambientLight intensity={theme === 'light' ? 0.45 : 0.25} />
          
          {/* Main sun PointLight at the center */}
          <pointLight position={[0, 0, 0]} intensity={theme === 'light' ? 5.5 : 4.5} distance={35} decay={1.5} color="#ffffff" />
          
          {/* Subtle directional light for rim highlights */}
          <directionalLight position={[5, 15, 5]} intensity={theme === 'light' ? 1.0 : 0.7} />
          
          {/* Moving background stars */}
          <Stars 
            radius={100} 
            depth={50} 
            count={theme === 'dark' ? 3500 : 800} 
            factor={theme === 'dark' ? 6 : 1.5} 
            saturation={0.5} 
            fade 
            speed={1.5} 
          />
          
          {/* Central AI market hub */}
          <MarketCoreHub theme={theme} />

          {/* Planets: revolving domain nodes */}
          {/* AI Planet */}
          <OrbitingPlanet
            id="ai"
            radius={0.8}
            orbitRadius={4.2}
            speed={0.25}
            color={getThemeColor('#8B5CF6')}
            label="AI & ML"
            planetType="ai"
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={0}
          />

          {/* Data Science Planet (with ring) */}
          <OrbitingPlanet
            id="datascience"
            radius={0.72}
            orbitRadius={6.6}
            speed={0.20}
            color={getThemeColor('#06B6D4')}
            label="Data Science"
            planetType="gas"
            ring
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={Math.PI / 3}
          />

          {/* Cloud Planet */}
          <OrbitingPlanet
            id="cloud"
            radius={0.75}
            orbitRadius={9.0}
            speed={0.15}
            color={getThemeColor('#3B82F6')}
            label="Cloud & DevOps"
            planetType="rocky"
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={(Math.PI * 2) / 3}
          />

          {/* Cybersecurity Planet (with wire field) */}
          <OrbitingPlanet
            id="cybersecurity"
            radius={0.7}
            orbitRadius={11.4}
            speed={0.11}
            color={getThemeColor('#EF4444')}
            label="Cybersecurity"
            planetType="rocky"
            wireMesh
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={Math.PI}
          />

          {/* Full Stack Planet */}
          <OrbitingPlanet
            id="fullstack"
            radius={0.73}
            orbitRadius={13.8}
            speed={0.08}
            color={getThemeColor('#10B981')}
            label="Full Stack"
            planetType="rocky"
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={(Math.PI * 4) / 3}
          />

          {/* Product Management Planet */}
          <OrbitingPlanet
            id="product"
            radius={0.68}
            orbitRadius={16.2}
            speed={0.06}
            color={getThemeColor('#F59E0B')}
            label="Product PM"
            planetType="gas"
            ring
            onSelect={handleSelectPlanet}
            registerPlanet={registerPlanet}
            angleOffset={(Math.PI * 5) / 3}
          />

          {/* Camera Controls */}
          <OrbitControls
            ref={controlsRef}
            enableZoom={true}
            zoomSpeed={0.8}
            maxPolarAngle={Math.PI / 2 - 0.05} // don't go below ground
            minDistance={3}
            maxDistance={35}
            enablePan={false}
          />

          {/* Smooth zoom script */}
          <CameraRig selectedPlanet={selectedPlanet} planetRefs={planetRefs} controlsRef={controlsRef} />
        </Canvas>
      </div>

      {/* Floating Space Core Badge */}
      <div className="absolute top-6 left-6 p-4 glass rounded-2xl border border-[var(--theme-glass-border)] bg-[var(--theme-glass-bg)] pointer-events-none select-none max-w-xs hidden sm:block">
        <span className="text-[10px] font-bold tracking-widest text-brand-primary uppercase flex items-center mb-1">
          <Compass className="w-3.5 h-3.5 mr-1.5 animate-spin-slow" />
          Interactive 3D Galaxy
        </span>
        <h4 className="text-[var(--theme-text-primary)] font-bold text-sm font-poppins mb-1">AI Career Grid</h4>
        <p className="text-[var(--theme-text-secondary)] text-[11px] leading-relaxed">
          Hover and click on target planet cores to fly into domain specific roadmap nodes. Drag cursor to rotate camera vectors.
        </p>
      </div>

      {/* Reset view control button */}
      {selectedPlanet && (
        <button
          onClick={handleReset}
          className="absolute top-6 right-6 flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-hover)] text-[var(--theme-text-primary)] border border-[var(--theme-border)] transition-all text-xs font-semibold shadow-lg backdrop-blur-md cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Orbit Camera</span>
        </button>
      )}

      {/* Bottom sliding detailed roadmap drawer */}
      <div
        className={`absolute bottom-0 inset-x-0 glass border-t border-[var(--theme-glass-border)] p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-10 transition-all duration-500 ease-out z-20 ${
          selectedPlanet
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        {selectedPlanet && DOMAINS_DATA[selectedPlanet] && (
          <>
            {/* Drawer Left Details */}
            <div className="md:w-1/3 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2.5 mb-2">
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${DOMAINS_DATA[selectedPlanet].accentColor}`}>
                    {DOMAINS_DATA[selectedPlanet].id.toUpperCase()} DOMAIN
                  </span>
                  <span className="text-xs text-[var(--theme-text-secondary)] font-bold uppercase tracking-wider flex items-center">
                    <TrendingUp className="w-3.5 h-3.5 text-brand-accent mr-1" />
                    {DOMAINS_DATA[selectedPlanet].demand}
                  </span>
                </div>
                
                <h3 className="text-xl md:text-2xl font-extrabold font-poppins text-[var(--theme-text-primary)] leading-tight">
                  {DOMAINS_DATA[selectedPlanet].title}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 py-2 border-y border-[var(--theme-border)]">
                <div>
                  <span className="text-[10px] text-[var(--theme-text-muted)] block uppercase font-bold tracking-widest">Expected Payout</span>
                  <span className="text-base font-extrabold text-emerald-500 dark:text-emerald-400 font-poppins flex items-center">
                    <Coins className="w-4 h-4 mr-1 text-emerald-500" />
                    {DOMAINS_DATA[selectedPlanet].salary}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[var(--theme-text-muted)] block uppercase font-bold tracking-widest">Core Tech Stack</span>
                  <span className="text-xs text-[var(--theme-text-primary)] font-semibold truncate block">
                    {DOMAINS_DATA[selectedPlanet].skills.slice(0, 3).join(', ')}
                  </span>
                </div>
              </div>

              <button
                onClick={handleNextStep}
                className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center space-x-2 shadow-lg cursor-pointer ${
                  DOMAINS_DATA[selectedPlanet].btnColor
                }`}
              >
                <span>Jump to Interactive Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Right Timeline Milestones */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden select-text flex items-center pt-2">
              <div className="flex space-x-4 min-w-[600px] pb-3 pr-4">
                {DOMAINS_DATA[selectedPlanet].milestones.map((m, idx) => (
                  <div key={idx} className="w-48 shrink-0 bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 rounded-2xl relative group/card hover:bg-[var(--theme-surface-hover)] hover:border-brand-primary/20 transition-all">
                    {/* Glowing index connector */}
                    <div className="absolute top-4 right-4 text-[10px] font-bold text-[var(--theme-text-muted)] uppercase tracking-widest">
                      {m.phase}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-[var(--theme-bg)] border border-[var(--theme-border)] flex items-center justify-center mb-4 group-hover/card:border-brand-primary/45 transition-colors">
                      <Terminal className="w-3.5 h-3.5 text-brand-accent" />
                    </div>

                    <h4 className="text-xs font-bold text-[var(--theme-text-primary)] mb-1 leading-snug">
                      {m.title}
                    </h4>
                    <p className="text-[10px] text-[var(--theme-text-secondary)] leading-relaxed font-medium">
                      {m.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
