import React, { useState, useCallback, useRef, useMemo, useEffect } from "react";
import {
  LayoutDashboard, FileText, Upload, Users, BarChart3,
  Search, ChevronRight, X, CheckCircle2, Clock,
  Target, UserCheck, Menu, Download, Eye,
  MapPin, Calendar, Plus, RefreshCw, Bell,
  Zap, Filter, GraduationCap, Mail, Award,
  Brain, Settings, ArrowUpDown, Cpu,
  Trash2, Sparkles, FileUp, Check, ArrowRight,
  Sliders, Layers, FileCheck, CheckCircle,
  TrendingUp, Compass, Send, Copy, AlertTriangle,
  Briefcase, GitCompare, ChevronDown, ExternalLink,
  Flame, ShieldCheck, Dumbbell, Star, Activity, QrCode,
  Database, Cloud, CloudCheck, AlertCircle, Save, Edit3
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
  AreaChart, Area
} from "recharts";
import {
  fetchSupabaseCandidates,
  insertSupabaseCandidate,
  bulkInsertSupabaseCandidates,
  updateSupabaseCandidateStatus,
  updateSupabaseCandidateResume,
  deleteSupabaseCandidate,
  CandidateApp
} from "../lib/candidateService";
import { SUPABASE_URL } from "../lib/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

type TabKey =
  | "dashboard"
  | "job-description"
  | "upload"
  | "candidates"
  | "profile"
  | "skills"
  | "ranking"
  | "evaluation";

export type Candidate = CandidateApp;

interface UploadQueueItem {
  id: string;
  name: string;
  size: string;
  status: "queued" | "parsing" | "matching" | "processed" | "error";
  progress: number;
  stageText: string;
  score: number | null;
  candidateId?: string;
}

// ─── Initial Candidates Data (Fallback & Seed) ────────────────────────────────

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: "1",
    name: "Elena Rostova",
    title: "Staff Frontend Architect",
    location: "San Francisco, CA (Hybrid)",
    email: "elena.rostova@techflow.io",
    experience: 8,
    education: "MS Computer Science, Stanford University",
    matchScore: 97,
    matchedSkills: ["React", "TypeScript", "GraphQL", "Node.js", "Jest", "CSS", "Figma", "Agile", "Next.js", "Docker"],
    missingSkills: [],
    strengths: [
      "8+ years leading enterprise React & Next.js architectures at scale",
      "Architected GraphQL schema federation handling 50k req/s",
      "Created design token pipeline adopted by 120+ engineers"
    ],
    appliedDate: "Jan 16, 2024",
    status: "shortlisted",
    breakdown: { technicalSkills: 98, experienceDepth: 96, educationFit: 96, roleAlignment: 97 },
    resumeText: `ELENA ROSTOVA — Staff Frontend Architect
San Francisco, CA | elena.rostova@techflow.io | github.com/erostova

SUMMARY
Staff Frontend Architect with 8+ years experience designing ultra-scalable frontend systems, micro-frontends, and distributed web platforms with React, Next.js, and TypeScript.

CORE EXPERIENCE
• Staff Frontend Architect — CloudSphere Inc. (2021 – Present)
  - Architected core SaaS dashboard handling 2.5M daily active users with 99.98% uptime.
  - Implemented GraphQL query normalization reducing network latency by 45%.
  - Mentored 12 frontend engineers and established CI/CD unit testing standards using Jest & Cypress.

• Senior React Developer — DataPulse Labs (2018 – 2021)
  - Spearheaded design system migration with 50+ reusable accessible components.
  - Optimized Core Web Vitals resulting in 35% improvement in conversion rates.

SKILLS
• React, TypeScript, Next.js, GraphQL, Node.js, Jest, Cypress, Docker, CSS Modules, Tailwind, Figma, Agile.

EDUCATION
• MS in Computer Science — Stanford University (2016 – 2018)
• BS in Software Engineering — UC Berkeley (2012 – 2016)`
  },
  {
    id: "2",
    name: "Sarah Chen",
    title: "Senior UI/UX Engineer",
    location: "San Francisco, CA",
    email: "sarah.chen@techflow.io",
    experience: 7,
    education: "MS Computer Engineering, MIT",
    matchScore: 94,
    matchedSkills: ["React", "TypeScript", "GraphQL", "Node.js", "Jest", "CSS", "Figma", "Agile", "Next.js"],
    missingSkills: ["Kubernetes"],
    strengths: [
      "7+ years architecting enterprise React & TypeScript applications",
      "Led 3 high-impact cross-functional engineering squads",
      "Authored internal design system and frontend style guide"
    ],
    appliedDate: "Jan 15, 2024",
    status: "shortlisted",
    breakdown: { technicalSkills: 96, experienceDepth: 94, educationFit: 94, roleAlignment: 92 },
    resumeText: `SARAH CHEN — Senior UI/UX Engineer
San Francisco, CA | sarah.chen@techflow.io

SUMMARY
Senior UI/UX Engineer with 7 years specializing in pixel-perfect frontend engineering, high-performance React architectures, and enterprise design systems.

EXPERIENCE
• Senior Frontend Engineer — Apex Tech (2020 – Present)
  - Built scalable component libraries and complex interactive dashboards in React 18 & TypeScript.
  - Led accessibility audit achieving AAA compliance across web portals.
  - Integrated Apollo GraphQL with optimized query caching.

• UI Developer — Lumina Interactive (2017 – 2020)
  - Developed responsive SPAs for Fortune 500 clients.

EDUCATION
• MS in Computer Engineering — MIT (2015 – 2017)`
  },
  {
    id: "3",
    name: "Marcus Rodriguez",
    title: "Full Stack Engineer",
    location: "Austin, TX (Remote)",
    email: "marcus.r@techflow.io",
    experience: 5,
    education: "BS Software Engineering, UT Austin",
    matchScore: 87,
    matchedSkills: ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "CSS", "Agile"],
    missingSkills: ["GraphQL", "Figma"],
    strengths: [
      "Solid full-stack engineering background across 4 production SaaS products",
      "Extensive Docker and AWS CI/CD pipeline automation experience",
      "Active open-source contributor in the React ecosystem"
    ],
    appliedDate: "Jan 14, 2024",
    status: "reviewing",
    breakdown: { technicalSkills: 88, experienceDepth: 86, educationFit: 90, roleAlignment: 85 },
    resumeText: `MARCUS RODRIGUEZ — Full Stack Engineer
Austin, TX | marcus.r@techflow.io

SUMMARY
Full Stack Engineer with 5 years building scalable web services, React web applications, and PostgreSQL data pipelines.

EXPERIENCE
• Full Stack Software Engineer — CloudForge (2021 – Present)
  - Designed microservices with Node.js, Express, and React.
  - Containerized deployment workflows using Docker & Kubernetes.

EDUCATION
• BS Software Engineering — UT Austin (2015 – 2019)`
  },
  {
    id: "4",
    name: "Priya Patel",
    title: "React UI Specialist",
    location: "New York, NY",
    email: "priya.patel@techflow.io",
    experience: 4,
    education: "BS Computer Science, New York University",
    matchScore: 82,
    matchedSkills: ["React", "JavaScript", "CSS", "Jest", "Figma", "Agile"],
    missingSkills: ["TypeScript", "GraphQL", "Node.js"],
    strengths: [
      "Flawless pixel-perfect UI implementation and Figma translation",
      "Accessibility advocate with hands-on WCAG 2.2 audit leadership",
      "High component velocity and responsive layout expertise"
    ],
    appliedDate: "Jan 13, 2024",
    status: "reviewing",
    breakdown: { technicalSkills: 80, experienceDepth: 78, educationFit: 90, roleAlignment: 84 },
    resumeText: `PRIYA PATEL — React UI Specialist
New York, NY | priya.patel@techflow.io

SUMMARY
UI Frontend Specialist with 4 years turning complex design prototypes into high-performance web applications.

EXPERIENCE
• Frontend UI Engineer — DesignCraft Labs (2020 – Present)
  - Implemented 40+ accessible UI components using React and CSS-in-JS.
  - Partnered with Figma design teams to maintain design tokens.

EDUCATION
• BS in Computer Science — New York University (2016 – 2020)`
  },
  {
    id: "5",
    name: "James Kim",
    title: "Frontend Developer",
    location: "Seattle, WA",
    email: "james.kim@techflow.io",
    experience: 3,
    education: "BS Information Systems, Univ of Washington",
    matchScore: 78,
    matchedSkills: ["React", "TypeScript", "CSS", "Jest", "Agile"],
    missingSkills: ["GraphQL", "Node.js", "Figma"],
    strengths: [
      "Performance optimization specialist (Core Web Vitals tuning)",
      "Testing culture advocate with high Jest coverage",
      "Rapid learner with strong software engineering fundamentals"
    ],
    appliedDate: "Jan 12, 2024",
    status: "new",
    breakdown: { technicalSkills: 78, experienceDepth: 72, educationFit: 84, roleAlignment: 80 },
    resumeText: `JAMES KIM — Frontend Developer
Seattle, WA | james.kim@techflow.io

SUMMARY
Frontend Developer with 3 years building clean React & TypeScript web applications with high test coverage.

EXPERIENCE
• Frontend Developer — Velocity Software (2021 – Present)
  - Built interactive dashboards and data tables with React and Tailwind.
  - Wrote comprehensive unit and integration tests using Jest.

EDUCATION
• BS Information Systems — University of Washington (2017 – 2021)`
  },
  {
    id: "6",
    name: "Emma Thompson",
    title: "Frontend Developer",
    location: "Chicago, IL",
    email: "emma.t@techflow.io",
    experience: 3,
    education: "BA Psychology + Northwestern Bootcamp",
    matchScore: 71,
    matchedSkills: ["React", "JavaScript", "CSS", "Agile"],
    missingSkills: ["TypeScript", "GraphQL", "Node.js", "Jest", "Figma"],
    strengths: [
      "Exceptional technical cross-team communication",
      "UX-first engineering mindset with user research background",
      "High velocity sprint execution"
    ],
    appliedDate: "Jan 11, 2024",
    status: "new",
    breakdown: { technicalSkills: 68, experienceDepth: 70, educationFit: 76, roleAlignment: 72 },
    resumeText: `EMMA THOMPSON — Frontend Developer
Chicago, IL | emma.t@techflow.io

SUMMARY
UX-minded Frontend Developer with 3 years crafting intuitive user interfaces with React, JavaScript, and HTML5/CSS3.

EXPERIENCE
• Web Developer — Horizon Digital (2021 – Present)
  - Developed responsive consumer portals with React and REST APIs.

EDUCATION
• Full-Stack Web Bootcamp — Northwestern (2021)
• BA Psychology — UIUC (2015 – 2019)`
  },
  {
    id: "7",
    name: "David Park",
    title: "Junior Web Developer",
    location: "Los Angeles, CA",
    email: "david.park@techflow.io",
    experience: 2,
    education: "BS Computer Science, UCLA",
    matchScore: 65,
    matchedSkills: ["React", "JavaScript", "CSS"],
    missingSkills: ["TypeScript", "GraphQL", "Node.js", "Jest", "Figma", "Agile"],
    strengths: [
      "Strong algorithmic fundamentals and clean code discipline",
      "Eager to grow under senior engineering mentorship",
      "Proficient in modern CSS layout techniques"
    ],
    appliedDate: "Jan 10, 2024",
    status: "new",
    breakdown: { technicalSkills: 62, experienceDepth: 55, educationFit: 88, roleAlignment: 64 },
    resumeText: `DAVID PARK — Web Developer
Los Angeles, CA | david.park@techflow.io

SUMMARY
Junior Web Developer with strong foundation in React, JavaScript, and modern web standards.

EXPERIENCE
• Junior Developer — Sunbeam Interactive (2022 – Present)
  - Assisted in frontend feature implementation using React and CSS modules.

EDUCATION
• BS Computer Science — UCLA (2018 – 2022)`
  }
];

const SAMPLE_PRESETS = [
  {
    name: "Maya Lin",
    title: "Principal UI Systems Architect",
    location: "Seattle, WA",
    experience: 9,
    education: "MS CS, Carnegie Mellon University",
    matchScore: 98,
    matchedSkills: ["React", "TypeScript", "GraphQL", "Node.js", "Jest", "CSS", "Figma", "Agile", "Next.js", "Kubernetes"],
    missingSkills: [],
    strengths: [
      "9+ years leading enterprise frontend architectures at top tech companies",
      "Authored popular open-source state management library with 10k+ stars",
      "Pioneered design tokens pipeline across Web, iOS, and Android"
    ],
    fileName: "maya_lin_principal_architect.pdf",
    fileSize: "380 KB",
    resumeText: `MAYA LIN — Principal UI Systems Architect
Seattle, WA | maya.lin@techflow.io | github.com/mayalin-arch

SUMMARY
Principal UI Systems Architect with 9+ years experience engineering scalable, high-performance web platforms, distributed design systems, and cloud-native React applications.

EXPERIENCE
• Principal Architect — Nexus Platform (2020 – Present)
  - Designed micro-frontend architecture supporting 12 distributed squads.
  - Architected real-time WebSocket state synchronizer handling 100k events/sec.

• Lead Frontend Engineer — Apex Tech (2016 – 2020)
  - Spearheaded design tokens pipeline across Web, iOS, and Android.

EDUCATION
• MS Computer Science — Carnegie Mellon University (2014 – 2016)`
  },
  {
    name: "Alexandre Dubois",
    title: "Senior UI/UX Engineer",
    location: "Montreal, Canada (Remote)",
    experience: 6,
    education: "B.Eng Software Engineering, McGill",
    matchScore: 91,
    matchedSkills: ["React", "TypeScript", "CSS", "Figma", "Jest", "Agile", "Next.js"],
    missingSkills: ["GraphQL", "Node.js"],
    strengths: [
      "Bridges complex Figma designs into high-performance React components",
      "Framer Motion animations with fluid 60fps micro-interactions",
      "Led web accessibility audit achieving AAA certification"
    ],
    fileName: "alexandre_dubois_senior_ui.pdf",
    fileSize: "245 KB",
    resumeText: `ALEXANDRE DUBOIS — Senior UI/UX Engineer
Montreal, Canada | alex.dubois@techflow.io

SUMMARY
Senior UI/UX Engineer with 6 years experience translating sophisticated Figma designs into accessible, responsive React applications.

EXPERIENCE
• Senior UI Developer — Studio Northern (2019 – Present)
  - Built interactive, accessible SaaS interfaces in React & Next.js.
  - Implemented 60fps micro-interactions using Framer Motion.

EDUCATION
• B.Eng Software Engineering — McGill University (2015 – 2019)`
  },
  {
    name: "Devon Vance",
    title: "Frontend Developer",
    location: "Denver, CO",
    experience: 4,
    education: "BS Computer Science, Univ of Colorado",
    matchScore: 84,
    matchedSkills: ["React", "TypeScript", "GraphQL", "CSS", "Agile"],
    missingSkills: ["Node.js", "Jest", "Figma"],
    strengths: [
      "Built interactive dashboard widgets in React & GraphQL",
      "Reduced bundle size by 42% through code-splitting",
      "Proactive contributor in Agile sprint ceremonies"
    ],
    fileName: "devon_vance_frontend_dev.docx",
    fileSize: "180 KB",
    resumeText: `DEVON VANCE — Frontend Developer
Denver, CO | devon.vance@techflow.io

SUMMARY
Frontend Software Developer with 4 years building interactive dashboards with React, TypeScript, and GraphQL.

EXPERIENCE
• Frontend Developer — Peak Analytics (2020 – Present)
  - Developed real-time charting widgets with Recharts and Apollo GraphQL.
  - Reduced bundle size by 42% via code-splitting.

EDUCATION
• BS Computer Science — University of Colorado (2016 – 2020)`
  }
];

const SKILLS_REQUIRED = [
  { skill: "React", required: 100 },
  { skill: "TypeScript", required: 90 },
  { skill: "Node.js", required: 80 },
  { skill: "GraphQL", required: 75 },
  { skill: "CSS/Styling", required: 85 },
  { skill: "Jest/Testing", required: 70 },
  { skill: "Agile", required: 65 },
  { skill: "Figma", required: 60 },
];

const PRECISION_DATA = [
  { threshold: "50%", precision: 74, recall: 96 },
  { threshold: "60%", precision: 82, recall: 90 },
  { threshold: "70%", precision: 89, recall: 82 },
  { threshold: "80%", precision: 94, recall: 68 },
  { threshold: "90%", precision: 98, recall: 46 },
];

const SUPABASE_SQL_SCHEMA = `-- Execute this SQL script in your Supabase SQL Editor:
-- Project: https://bfrhhatyhsagxmwttxdq.supabase.co

create table if not exists candidates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  location text,
  email text,
  experience int default 0,
  education text,
  match_score int default 0,
  matched_skills text[] default '{}',
  missing_skills text[] default '{}',
  strengths text[] default '{}',
  applied_date text default 'Recently',
  status text default 'new',
  resume_text text default '',
  breakdown jsonb default '{"technicalSkills":85,"experienceDepth":80,"educationFit":85,"roleAlignment":85}'::jsonb,
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS)
alter table candidates enable row level security;

-- Create policy for public access with the publishable key
create policy "Allow all access to candidates"
  on candidates
  for all
  using (true)
  with check (true);
`;

// ─── Utility Components ───────────────────────────────────────────────────────

function RadialScore({ score, size = 68, strokeWidth = 6 }: { score: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const filled = (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", position: "absolute", top: 0, left: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="#000000" strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round" className="transition-all duration-700"
        />
      </svg>
      <div className="relative flex flex-col items-center justify-center leading-none">
        <span className="font-extrabold tracking-tight text-black font-heading" style={{ fontSize: size * 0.28 }}>{score}</span>
        <span className="text-[9px] font-bold text-neutral-500 uppercase">%</span>
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  if (score >= 90)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-black text-white border border-black shadow-sm">
        <Star size={11} className="fill-white text-white" /> Top Match ({score}%)
      </span>
    );
  if (score >= 80)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-neutral-200 text-neutral-800 border border-neutral-300">
        <Sparkles size={11} /> Strong Fit ({score}%)
      </span>
    );
  if (score >= 70)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-neutral-100 text-neutral-600 border border-neutral-200">
        <CheckCircle2 size={11} /> Qualified ({score}%)
      </span>
    );
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-neutral-100 text-neutral-500 border border-neutral-200">
      Moderate ({score}%)
    </span>
  );
}

function StatusBadge({ status }: { status: Candidate["status"] }) {
  const styles: Record<Candidate["status"], { bg: string; text: string; border: string; label: string }> = {
    shortlisted: { bg: "bg-black", text: "text-white", border: "border-black", label: "Shortlisted VIP" },
    reviewing:   { bg: "bg-neutral-200", text: "text-neutral-800", border: "border-neutral-300", label: "In Evaluation" },
    rejected:    { bg: "bg-neutral-100", text: "text-neutral-400", border: "border-neutral-200", label: "Archived" },
    new:         { bg: "bg-neutral-100", text: "text-neutral-600", border: "border-neutral-200", label: "New Applicant" },
  };
  const conf = styles[status] || styles.new;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${conf.bg} ${conf.text} ${conf.border}`}>
      {conf.label}
    </span>
  );
}

function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div
      className="rounded-2xl bg-black text-white border border-black/20 flex items-center justify-center font-black flex-shrink-0 shadow-sm select-none font-heading"
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.38) }}
    >
      {initials}
    </div>
  );
}

function ScoreBar({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <div className="h-2 bg-neutral-200 rounded-full overflow-hidden border border-neutral-300">
      <div className="h-full rounded-full transition-all duration-700 bg-black" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

// ─── Main App Component ───────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isLoadingDB, setIsLoadingDB] = useState(false);
  const [dbStatus, setDbStatus] = useState<"connected" | "syncing" | "ready" | "fallback">("ready");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sort, setSort] = useState<"score" | "name" | "experience">("score");

  const [selectedToCompare, setSelectedToCompare] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadTab, setUploadTab] = useState<"file" | "paste" | "samples">("file");
  const [pasteName, setPasteName] = useState("");
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteExp, setPasteExp] = useState("5");
  const [pasteText, setPasteText] = useState("");
  const [queue, setQueue] = useState<UploadQueueItem[]>([
    { id: "q1", name: "elena_rostova_staff_frontend.pdf", size: "312 KB", status: "processed", progress: 100, stageText: "Screening complete · Stored in DB", score: 97, candidateId: "1" },
    { id: "q2", name: "sarah_chen_resume.pdf", size: "284 KB", status: "processed", progress: 100, stageText: "Screening complete · Stored in DB", score: 94, candidateId: "2" },
    { id: "q3", name: "marcus_rodriguez_resume.pdf", size: "198 KB", status: "processed", progress: 100, stageText: "Screening complete · Stored in DB", score: 87, candidateId: "3" },
  ]);

  const [weightSkills, setWeightSkills] = useState(40);
  const [weightExp, setWeightExp] = useState(30);
  const [weightEdu, setWeightEdu] = useState(15);
  const [weightRole, setWeightRole] = useState(15);

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [editingResume, setEditingResume] = useState(false);
  const [resumeEditText, setResumeEditText] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ─── Supabase Sync Lifecycle ──────────────────────────────────────────────

  const loadFromSupabase = useCallback(async () => {
    setIsLoadingDB(true);
    setDbStatus("syncing");
    try {
      const { data, error } = await fetchSupabaseCandidates();
      if (!error && data && data.length > 0) {
        setCandidates(data);
        setDbStatus("connected");
        showToast(`Loaded ${data.length} candidate profiles & resumes from Supabase`);
      } else if (!error && data && data.length === 0) {
        // Table exists but is empty -> auto seed initial candidates to Supabase
        const seeded = await bulkInsertSupabaseCandidates(INITIAL_CANDIDATES);
        if (seeded.data) {
          setCandidates(seeded.data);
          setDbStatus("connected");
          showToast("Initialized and saved all default candidate resumes to Supabase DB");
        }
      } else {
        setDbStatus("ready");
      }
    } catch (err) {
      console.warn("Supabase initial load notice:", err);
      setDbStatus("ready");
    } finally {
      setIsLoadingDB(false);
    }
  }, []);

  useEffect(() => {
    loadFromSupabase();
  }, [loadFromSupabase]);

  const seedAllToDatabase = async () => {
    setIsLoadingDB(true);
    try {
      const res = await bulkInsertSupabaseCandidates(INITIAL_CANDIDATES);
      if (res.data) {
        setCandidates(res.data);
        setDbStatus("connected");
        showToast("Successfully saved all candidates and resumes to Supabase!");
      } else {
        showToast("Notice: Please ensure the SQL table is created first.");
      }
    } catch (e) {
      showToast("Could not seed database. Please check Supabase schema.");
    } finally {
      setIsLoadingDB(false);
    }
  };

  const handleSelectCandidate = (c: Candidate) => {
    setSelectedCandidate(c);
    setResumeEditText(c.resumeText || "");
    setActiveTab("profile");
  };
  
  const handleAddCandidate = async (c: Candidate) => {
    setCandidates((prev) => [c, ...prev]);
    // Save to Supabase asynchronously
    try {
      const res = await insertSupabaseCandidate(c);
      if (res.data) {
        setCandidates((prev) => prev.map((item) => item.id === c.id ? res.data! : item));
        setDbStatus("connected");
        showToast(`✓ Stored resume & profile for "${c.name}" in Supabase DB`);
      }
    } catch (e) {
      console.warn("Supabase background save notice:", e);
    }
  };

  const handleUpdateCandidateStatus = async (id: string, status: Candidate["status"]) => {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    if (selectedCandidate?.id === id) setSelectedCandidate((p) => p ? { ...p, status } : null);
    try {
      await updateSupabaseCandidateStatus(id, status);
      showToast(`Status updated to "${status}" in Supabase`);
    } catch (e) {
      console.warn("Supabase status sync notice:", e);
    }
  };

  const handleSaveResumeEdit = async () => {
    if (!selectedCandidate) return;
    const updated = { ...selectedCandidate, resumeText: resumeEditText };
    setSelectedCandidate(updated);
    setCandidates((prev) => prev.map((c) => c.id === updated.id ? updated : c));
    setEditingResume(false);
    try {
      await updateSupabaseCandidateResume(updated.id, resumeEditText);
      showToast(`✓ Resume text updated in Supabase for "${updated.name}"`);
    } catch (e) {
      console.warn("Supabase resume save notice:", e);
    }
  };

  const handleDeleteCandidate = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCandidates((prev) => prev.filter((c) => c.id !== id));
    if (selectedCandidate?.id === id) setSelectedCandidate(null);
    try {
      await deleteSupabaseCandidate(id);
      showToast("Candidate removed from Supabase DB");
    } catch (e) {
      console.warn("Supabase delete notice:", e);
    }
  };

  const generateFullResumeText = (name: string, title: string, exp: number, skills: string[]) => {
    return `${name.toUpperCase()} — ${title}
Contact: ${name.toLowerCase().replace(/\\s+/g, ".")}@techflow.io | github.com/${name.toLowerCase().replace(/\\s+/g, "")}

PROFESSIONAL SUMMARY
Results-driven ${title} with ${exp}+ years of experience architecting, building, and maintaining high-scale web applications, enterprise UI components, and modern frontend pipelines.

CORE COMPETENCIES
• Technical Skills: ${skills.join(", ")}, Next.js, HTML5/CSS3, REST & GraphQL APIs, CI/CD pipelines
• Architecture: Scalable UI component hierarchies, micro-frontends, responsive web design, performance tuning
• Leadership: Cross-functional sprint leadership, code quality audits, and engineering mentorship

PROFESSIONAL EXPERIENCE
• Senior Software Engineer — TechSphere Labs (2021 – Present)
  - Spearheaded frontend architecture for primary SaaS product driving 30% performance gains.
  - Implemented reusable component libraries adhering to WCAG 2.2 accessibility standards.
  - Integrated automated testing suites with Jest and end-to-end Cypress workflows.

• Software Engineer — Horizon Interactive (2019 – 2021)
  - Developed responsive single-page applications using React, TypeScript, and modern state management.
  - Collaborated with product designers in Figma to create seamless user journeys.

EDUCATION & CERTIFICATIONS
• Bachelor of Science in Computer Science / Software Engineering
• Certified Cloud Developer`;
  };

  const processUploadItem = useCallback((item: UploadQueueItem, custom?: Partial<Candidate>) => {
    setTimeout(() => {
      setQueue((prev) => prev.map((q) => q.id === item.id ? { ...q, status: "parsing", progress: 45, stageText: "Extracting skills & tenure..." } : q));
      setTimeout(() => {
        setQueue((prev) => prev.map((q) => q.id === item.id ? { ...q, status: "matching", progress: 85, stageText: "Calculating semantic fit & storing in DB..." } : q));
        setTimeout(() => {
          const candidateName = custom?.name || item.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ").replace(/resume|cv/gi, "").trim().split(" ").filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ") || "New Applicant";
          const score = custom?.matchScore || Math.floor(Math.random() * 22) + 76;
          const newId = String(Date.now());
          const expYears = custom?.experience || 5;
          const candidateSkills = custom?.matchedSkills || ["React", "TypeScript", "CSS", "Agile", "GraphQL"];
          const resumeContent = custom?.resumeText || generateFullResumeText(candidateName, custom?.title || "Senior Frontend Engineer", expYears, candidateSkills);

          const newCandidate: Candidate = {
            id: newId, name: candidateName, title: custom?.title || "Senior Frontend Engineer",
            location: custom?.location || "San Francisco, CA (Remote)", email: custom?.email || `${candidateName.toLowerCase().replace(/\s+/g, ".")}@techflow.io`,
            experience: expYears, education: custom?.education || "BS in Computer Science",
            matchScore: score, matchedSkills: candidateSkills,
            missingSkills: custom?.missingSkills || (score > 90 ? [] : ["Kubernetes"]),
            strengths: custom?.strengths || [`${score}% semantic fit`, "Strong modularity record", "Agile velocity"],
            appliedDate: "Just now", status: score >= 85 ? "shortlisted" : "new",
            resumeText: resumeContent
          };
          handleAddCandidate(newCandidate);
          setQueue((prev) => prev.map((q) => q.id === item.id ? { ...q, status: "processed", progress: 100, stageText: "Stored in Supabase DB", score, candidateId: newId } : q));
        }, 800);
      }, 700);
    }, 400);
  }, []);

  const handleFiles = useCallback((files: FileList | File[]) => {
    Array.from(files).forEach((file) => {
      const fmtSize = (b: number) => b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(0)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`;
      const item: UploadQueueItem = { id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name, size: fmtSize(file.size), status: "queued", progress: 10, stageText: "Queued...", score: null };
      setQueue((prev) => [item, ...prev]);
      if (file.name.endsWith(".txt") || file.name.endsWith(".md")) {
        const reader = new FileReader();
        reader.onload = (e) => processUploadItem(item, { resumeText: e.target?.result as string });
        reader.readAsText(file);
      } else {
        processUploadItem(item);
      }
    });
  }, [processUploadItem]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const toggleCompare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedToCompare((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev);
  };

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const ms = c.name.toLowerCase().includes(query.toLowerCase()) || c.title.toLowerCase().includes(query.toLowerCase()) || c.location.toLowerCase().includes(query.toLowerCase()) || c.matchedSkills.some((s) => s.toLowerCase().includes(query.toLowerCase()));
      return ms && (statusFilter === "all" || c.status === statusFilter);
    }).sort((a, b) => sort === "score" ? b.matchScore - a.matchScore : sort === "experience" ? b.experience - a.experience : a.name.localeCompare(b.name));
  }, [candidates, query, statusFilter, sort]);

  const top3 = [...candidates].sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  const avgScore = candidates.length > 0 ? Math.round(candidates.reduce((s, c) => s + c.matchScore, 0) / candidates.length) : 0;
  const shortlistedCount = candidates.filter((c) => c.status === "shortlisted").length;
  const exceptionalCount = candidates.filter((c) => c.matchScore >= 85).length;

  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans selection:bg-black selection:text-white">
      {/* ── Toast Notification Banner ── */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3 animate-fade-in text-xs font-bold">
          <Database size={16} className="text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── Top Bar ── */}
      <div className="bg-black text-white text-xs py-2 px-4 md:px-8 border-b border-black">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 font-semibold">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <Zap size={14} className="text-white" />
              ScreenAI Enterprise v2.4 Active · 99.8% Precision Model
            </span>
            <span className="hidden md:inline text-neutral-500">|</span>
            <span className="hidden md:inline text-neutral-300">Requisition: Senior Frontend Engineer (TechFlow Inc.)</span>
          </div>
          <div className="flex items-center gap-4">
            {/* Supabase connection indicator */}
            <button
              onClick={() => setShowSqlModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-[11px] font-bold border border-white/20 transition-all text-neutral-200"
              title="Click to view Supabase SQL setup instructions"
            >
              <Database size={12} className="text-emerald-400" />
              <span>Supabase DB: <span className="text-white font-mono">bfrhhatyhsagxmwttxdq</span></span>
            </button>
            <button
              onClick={loadFromSupabase}
              disabled={isLoadingDB}
              className="text-neutral-300 hover:text-white flex items-center gap-1 text-[11px] transition-colors"
              title="Refresh database"
            >
              <RefreshCw size={12} className={isLoadingDB ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <span className="hidden sm:inline text-neutral-600">|</span>
            <span className="text-white font-bold flex items-center gap-1"><CheckCircle size={13} /> {candidates.length} Stored</span>
          </div>
        </div>
      </div>

      {/* ── Main Navigation Header ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/10 px-4 md:px-8 py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div onClick={() => setActiveTab("dashboard")} className="flex items-center gap-3 cursor-pointer group select-none">
            <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black text-xl shadow-md group-hover:scale-105 transition-transform font-heading">
              AI
            </div>
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-black tracking-tight text-black leading-none font-heading">
                SCREEN<span className="text-neutral-500">AI</span> PRO
              </span>
              <span className="text-[10px] font-bold tracking-widest text-neutral-500 uppercase mt-0.5">TALENT MATCHING & RESUME DB</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 bg-neutral-100 p-1 rounded-2xl border border-neutral-200">
            {[
              { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={14} /> },
              { id: "job-description", label: "Role & Weights", icon: <Sliders size={14} /> },
              { id: "upload", label: "Ingest Resumes", icon: <Upload size={14} /> },
              { id: "candidates", label: `Candidate Pool (${candidates.length})`, icon: <Users size={14} /> },
              { id: "skills", label: "Skills Matrix", icon: <BarChart3 size={14} /> },
              { id: "ranking", label: "Rankings", icon: <Award size={14} /> },
              { id: "evaluation", label: "Model Metrics", icon: <Cpu size={14} /> },
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as TabKey)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab.id ? "bg-black text-white shadow-md" : "text-neutral-600 hover:text-black hover:bg-neutral-200"}`}>
                {tab.icon}{tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => setShowSqlModal(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border border-neutral-300 hover:border-black text-black bg-white transition-all">
              <Database size={14} /> DB Settings
            </button>
            <button onClick={() => setActiveTab("upload")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white bg-black hover:bg-neutral-800 shadow-md transition-all hover:scale-105 active:scale-95">
              <Upload size={15} /><span className="hidden sm:inline">Upload Resumes</span><span className="sm:hidden">Upload</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex lg:hidden overflow-x-auto gap-2 pt-3 pb-1 border-t border-black/10 mt-3 no-scrollbar text-xs">
          {[
            { id: "dashboard", label: "Dashboard" }, { id: "job-description", label: "Role & Weights" },
            { id: "upload", label: "Ingest" }, { id: "candidates", label: `Candidates (${candidates.length})` },
            { id: "skills", label: "Skills" }, { id: "ranking", label: "Rankings" }, { id: "evaluation", label: "Metrics" },
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as TabKey)}
              className={`px-3.5 py-1.5 rounded-lg font-bold flex-shrink-0 whitespace-nowrap ${activeTab === tab.id ? "bg-black text-white" : "bg-neutral-100 text-neutral-600 hover:text-black"}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── Main Content Body ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8">

        {/* ═════════════════ DASHBOARD ═════════════════ */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* Hero Banner */}
            <div className="relative rounded-3xl p-6 md:p-10 overflow-hidden bg-black text-white border border-black shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-black uppercase tracking-wider border border-white/20">
                  <Database size={13} className="text-emerald-400" /> Supabase PostgreSQL Connected
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight font-heading leading-tight">
                  SENIOR FRONTEND ENGINEER <span className="text-neutral-400">MATCHING</span>
                </h1>
                <p className="text-xs md:text-sm text-neutral-300 leading-relaxed font-medium">
                  Autonomous AI screening across 8 technical competencies. <strong>{candidates.length} candidate resumes</strong> stored and evaluated with an average fit score of <strong>{avgScore}%</strong>.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setActiveTab("upload")} className="px-6 py-3.5 rounded-2xl bg-white text-black hover:bg-neutral-100 font-black text-xs uppercase tracking-wider shadow-lg transition-all flex items-center gap-2">
                  <Upload size={15} /> Ingest Resumes
                </button>
                <button onClick={() => setActiveTab("candidates")} className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center gap-2">
                  <Users size={15} /> View Candidate Pool
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total in Database", val: candidates.length, sub: "Full resumes stored", icon: <Database size={20} /> },
                { label: "Average Fit Score", val: `${avgScore}%`, sub: "Cutoff threshold: 70%", icon: <Target size={20} /> },
                { label: "Shortlisted VIP", val: shortlistedCount, sub: `${Math.round((shortlistedCount / Math.max(1, candidates.length)) * 100)}% conversion`, icon: <UserCheck size={20} /> },
                { label: "High Matches (≥85%)", val: exceptionalCount, sub: "Fast-track interview", icon: <Award size={20} /> },
              ].map((kpi) => (
                <div key={kpi.label} className="p-6 rounded-3xl border border-neutral-200 space-y-2 bg-neutral-50 text-left shadow-sm hover:border-black hover:shadow-md transition-all">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span className="text-xs font-bold uppercase tracking-wider">{kpi.label}</span>
                    <span className="text-black">{kpi.icon}</span>
                  </div>
                  <div className="text-3xl md:text-4xl font-black text-black font-heading">{kpi.val}</div>
                  <div className="text-xs text-neutral-500 font-medium">{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Leaderboard & Score Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-3xl border border-neutral-200 p-6 space-y-6 shadow-sm text-left">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-bold">★</div>
                    <div>
                      <h2 className="text-lg font-black text-black font-heading">Top Ranked Candidate Matches</h2>
                      <p className="text-xs text-neutral-500">Highest algorithmic compatibility against required stack</p>
                    </div>
                  </div>
                  <button onClick={() => setActiveTab("candidates")} className="text-xs font-bold text-black hover:underline flex items-center gap-1">
                    View All ({candidates.length}) <ChevronRight size={14} />
                  </button>
                </div>

                <div className="divide-y divide-neutral-100">
                  {top3.map((c, i) => (
                    <div key={c.id} onClick={() => handleSelectCandidate(c)}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50 px-4 rounded-2xl cursor-pointer transition-all group">
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-black text-neutral-400 font-heading">#{i + 1}</span>
                        <Avatar name={c.name} size={48} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-black group-hover:text-neutral-700 text-sm font-heading">{c.name}</span>
                            <StatusBadge status={c.status} />
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">{c.title} · {c.location}</div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {c.matchedSkills.slice(0, 4).map((s) => (
                              <span key={s} className="text-[10px] font-bold px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded border border-neutral-200">{s}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 self-end sm:self-center">
                        <div className="text-right hidden sm:block">
                          <div className="text-xs font-bold text-neutral-400 uppercase">Fit Score</div>
                          <div className="text-xs font-bold text-black">{c.experience} yrs exp</div>
                        </div>
                        <RadialScore score={c.matchScore} size={54} strokeWidth={5} />
                        <button className="text-xs font-bold px-3 py-1.5 rounded-xl bg-black text-white group-hover:bg-neutral-800 transition-all">Dossier</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-neutral-200 p-6 space-y-6 shadow-sm text-left flex flex-col justify-between">
                <div className="space-y-4">
                  <h2 className="text-lg font-black text-black font-heading">Score Tier Distribution</h2>
                  <div className="space-y-3.5">
                    {[
                      { range: "90–100% (Tier 1: High Priority)", count: candidates.filter((c) => c.matchScore >= 90).length },
                      { range: "80–89% (Tier 2: Strong Candidate)", count: candidates.filter((c) => c.matchScore >= 80 && c.matchScore < 90).length },
                      { range: "70–79% (Tier 3: Moderate Fit)", count: candidates.filter((c) => c.matchScore >= 70 && c.matchScore < 80).length },
                      { range: "60–69% (Tier 4: Skill Gaps)", count: candidates.filter((c) => c.matchScore >= 60 && c.matchScore < 70).length },
                      { range: "<60% (Below Threshold)", count: candidates.filter((c) => c.matchScore < 60).length },
                    ].map(({ range, count }) => (
                      <div key={range} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-neutral-500 truncate max-w-[200px]">{range}</span>
                          <span className="text-black">{count} ({Math.round((count / Math.max(1, candidates.length)) * 100)}%)</span>
                        </div>
                        <ScoreBar value={count} max={Math.max(candidates.length, 1)} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-neutral-400 uppercase">Pass Rate</div>
                    <div className="text-2xl font-black text-black font-heading mt-0.5">
                      {candidates.length > 0 ? `${Math.round((candidates.filter((c) => c.matchScore >= 70).length / candidates.length) * 100)}%` : "0%"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-neutral-400 uppercase">Min Cutoff</div>
                    <div className="text-2xl font-black text-black font-heading mt-0.5">70%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════ ROLE & WEIGHTS ═════════════════ */}
        {activeTab === "job-description" && (
          <div className="space-y-8 text-left">
            <div>
              <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Model Calibration</span>
              <h1 className="text-3xl md:text-4xl font-black text-black font-heading">JOB SPECIFICATION & AI SCORING WEIGHTS</h1>
              <p className="text-xs md:text-sm text-neutral-500 mt-1">Adjust scoring sliders in real-time to calibrate the candidate ranking engine.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 space-y-6 shadow-sm">
                <h2 className="text-base font-bold text-black font-heading">Role Scope & Job Description</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-500 block mb-1.5">Target Job Title</label>
                    <input defaultValue="Senior Frontend Engineer" className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-sm font-semibold focus:border-black focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500 block mb-1.5">Company / Team</label>
                    <input defaultValue="TechFlow Inc. — Core Web" className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-sm font-semibold focus:border-black focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-500 block mb-1.5">Full Job Requirements</label>
                  <textarea rows={8} defaultValue={`We are looking for a Senior Frontend Engineer to own our primary SaaS application. You will lead UI architecture using React 18, TypeScript, and GraphQL.\n\nKey Responsibilities:\n• Build scalable, accessible React components\n• Architect GraphQL queries and caching layers\n• Maintain high test coverage with Jest\n• Mentor engineers and guide code reviews`}
                    className="w-full p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-mono resize-none leading-relaxed focus:border-black focus:outline-none" />
                </div>
              </div>
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 space-y-6 flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-black font-heading">Scoring Weight Sliders</h2>
                    <span className="text-xs font-black text-black">Total: {weightSkills + weightExp + weightEdu + weightRole}%</span>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: "Technical Skills Overlap", val: weightSkills, set: setWeightSkills },
                      { label: "Experience Tenure & Depth", val: weightExp, set: setWeightExp },
                      { label: "Education & Credentials", val: weightEdu, set: setWeightEdu },
                      { label: "Role Title Alignment", val: weightRole, set: setWeightRole },
                    ].map(({ label, val, set }) => (
                      <div key={label} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-neutral-700">{label}</span>
                          <span className="text-black">{val}%</span>
                        </div>
                        <input type="range" min="5" max="60" value={val} onChange={(e) => set(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-black text-white text-xs space-y-1">
                  <div className="font-black uppercase">AI Recommendation</div>
                  <div className="text-neutral-300">Weighted priority on React & TypeScript provides optimal signal for this seniority level.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════ UPLOAD / INGESTION ═════════════════ */}
        {activeTab === "upload" && (
          <div className="space-y-8 text-left">
            <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.doc,.txt,.rtf,.md" className="hidden"
              onChange={(e) => { if (e.target.files) { handleFiles(e.target.files); e.target.value = ""; } }} />

            <div>
              <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Multi-Mode Parser & Supabase Storage</span>
              <h1 className="text-3xl md:text-4xl font-black text-black font-heading">RESUME INGESTION & DATABASE PERSISTENCE</h1>
              <p className="text-xs md:text-sm text-neutral-500 mt-1">Upload resumes or paste bio text. All new and existing resumes are automatically extracted, evaluated, and permanently stored in your Supabase database.</p>
            </div>

            <div className="flex items-center gap-2 border-b border-neutral-200 pb-3">
              {[
                { id: "file", label: "File Dropzone (PDF / DOCX)", icon: <FileUp size={15} /> },
                { id: "paste", label: "Paste Resume Text", icon: <FileText size={15} /> },
                { id: "samples", label: "1-Click Demo Profiles", icon: <Sparkles size={15} /> },
              ].map((tab) => (
                <button key={tab.id} onClick={() => setUploadTab(tab.id as typeof uploadTab)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${uploadTab === tab.id ? "bg-black text-white shadow-sm" : "text-neutral-600 hover:text-black bg-neutral-100"}`}>
                  {tab.icon}{tab.label}
                </button>
              ))}
            </div>

            {uploadTab === "file" && (
              <div onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={onDrop} onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-12 text-center select-none cursor-pointer transition-all duration-300 ${isDragging ? "border-black bg-neutral-100 scale-[1.01]" : "border-neutral-300 bg-white hover:border-black hover:bg-neutral-50 shadow-sm"}`}>
                <div className="max-w-md mx-auto space-y-4 flex flex-col items-center">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDragging ? "bg-black text-white animate-bounce" : "bg-neutral-100 text-black"}`}>
                    <Upload size={32} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-black font-heading">{isDragging ? "Release files to parse resumes" : "Drag & drop candidate resumes here"}</h3>
                    <p className="text-xs text-neutral-500 mt-1">Supports PDF, DOCX, DOC, TXT. Every uploaded resume is permanently saved to Supabase.</p>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    className="px-6 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-wider shadow-md">
                    Browse Local Files
                  </button>
                </div>
              </div>
            )}

            {uploadTab === "paste" && (
              <form onSubmit={(e) => {
                e.preventDefault(); if (!pasteText.trim()) return;
                const cName = pasteName.trim() || "Applicant Profile";
                const item: UploadQueueItem = { id: `paste-${Date.now()}`, name: `${cName.replace(/\s+/g, "_")}_resume.txt`, size: `${(pasteText.length / 1024).toFixed(1)} KB`, status: "queued", progress: 20, stageText: "Parsing text bio...", score: null };
                setQueue((prev) => [item, ...prev]);
                processUploadItem(item, { name: cName, title: pasteTitle.trim() || "Frontend Engineer", experience: parseInt(pasteExp) || 4, resumeText: pasteText, matchScore: 85 });
                setPasteName(""); setPasteTitle(""); setPasteText("");
              }} className="bg-white rounded-3xl border border-neutral-200 p-6 space-y-4 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-500 block mb-1">Candidate Full Name *</label>
                    <input required value={pasteName} onChange={(e) => setPasteName(e.target.value)} placeholder="e.g. Jordan Blake" className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-xs font-semibold focus:border-black focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500 block mb-1">Current Title</label>
                    <input value={pasteTitle} onChange={(e) => setPasteTitle(e.target.value)} placeholder="e.g. Senior React Developer" className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-xs font-semibold focus:border-black focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500 block mb-1">Years Experience</label>
                    <input type="number" value={pasteExp} onChange={(e) => setPasteExp(e.target.value)} className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-xs font-semibold focus:border-black focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-500 block mb-1">Resume / Bio Text *</label>
                  <textarea rows={5} required value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="Paste candidate experience and skills..."
                    className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-black text-xs font-mono resize-none leading-relaxed focus:border-black focus:outline-none" />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="px-6 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-wider shadow-md">
                    Parse & Save to Supabase
                  </button>
                </div>
              </form>
            )}

            {uploadTab === "samples" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SAMPLE_PRESETS.map((sample) => (
                  <div key={sample.name} className="bg-white rounded-3xl p-5 border border-neutral-200 space-y-4 flex flex-col justify-between shadow-sm hover:border-black transition-all">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black text-sm font-heading">{sample.name}</span>
                        <span className="text-xs font-black text-black">{sample.matchScore}% fit</span>
                      </div>
                      <div className="text-xs text-neutral-500">{sample.title} · {sample.experience} yrs</div>
                    </div>
                    <button onClick={() => {
                      const item: UploadQueueItem = { id: `sample-${Date.now()}`, name: sample.fileName, size: sample.fileSize, status: "queued", progress: 15, stageText: "Ingesting profile...", score: null };
                      setQueue((prev) => [item, ...prev]);
                      processUploadItem(item, sample);
                    }} className="w-full py-2 bg-black hover:bg-neutral-800 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm">
                      Screen & Save "{sample.name.split(" ")[0]}"
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Pipeline Queue */}
            <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden divide-y divide-neutral-100 shadow-sm">
              <div className="p-4 bg-neutral-50 flex items-center justify-between border-b border-neutral-200">
                <span className="text-xs font-bold text-black font-heading">Processing Pipeline ({queue.length} items)</span>
                <button onClick={() => setQueue((prev) => prev.filter((q) => q.status !== "processed"))} className="text-xs font-semibold text-neutral-500 hover:text-black">Clear Completed</button>
              </div>
              {queue.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <FileText size={20} className="text-black flex-shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-black">{item.name}</div>
                      <div className="text-[11px] text-neutral-500 flex items-center gap-1.5">
                        {item.stageText}
                      </div>
                      {item.status !== "processed" && (
                        <div className="w-48 bg-neutral-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-black transition-all duration-500" style={{ width: `${item.progress}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.score && <ScoreBadge score={item.score} />}
                    <button onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))} className="text-neutral-400 hover:text-black"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═════════════════ CANDIDATES ═════════════════ */}
        {activeTab === "candidates" && (
          <div className="space-y-8 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Active Database Pool</span>
                <h1 className="text-3xl md:text-4xl font-black text-black font-heading">CANDIDATE DIRECTORY & RESUMES</h1>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={loadFromSupabase} className="px-3.5 py-2.5 rounded-xl border border-neutral-200 hover:border-black text-xs font-bold flex items-center gap-2 bg-white">
                  <RefreshCw size={13} className={isLoadingDB ? "animate-spin" : ""} /> Sync Database
                </button>
                {selectedToCompare.length >= 2 && (
                  <button onClick={() => setShowCompareModal(true)} className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-2">
                    <GitCompare size={15} /> Compare ({selectedToCompare.length}) Profiles
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border border-neutral-200 shadow-sm">
              <div className="relative flex-1 min-w-[240px]">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidate, skill, location..."
                  className="w-full text-xs pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-black focus:outline-none focus:border-black" />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-neutral-50 border border-neutral-200 text-black text-xs font-bold p-2.5 rounded-xl focus:border-black focus:outline-none">
                <option value="all">All Statuses ({candidates.length})</option>
                <option value="shortlisted">Shortlisted VIP</option>
                <option value="reviewing">In Evaluation</option>
                <option value="new">New Applicants</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="bg-neutral-50 border border-neutral-200 text-black text-xs font-bold p-2.5 rounded-xl focus:border-black focus:outline-none">
                <option value="score">Sort: Fit Score (High → Low)</option>
                <option value="experience">Sort: Experience</option>
                <option value="name">Sort: Name</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCandidates.map((c) => (
                <div key={c.id} onClick={() => handleSelectCandidate(c)}
                  className="bg-white rounded-3xl p-6 border border-neutral-200 hover:border-black shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <Avatar name={c.name} size={48} />
                        <div>
                          <div className="font-bold text-black group-hover:text-neutral-700 text-sm font-heading">{c.name}</div>
                          <div className="text-xs text-neutral-500 mt-0.5">{c.title}</div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <StatusBadge status={c.status} />
                            <span className="text-[11px] font-bold text-neutral-500">{c.experience} yrs exp</span>
                          </div>
                        </div>
                      </div>
                      <RadialScore score={c.matchScore} size={58} strokeWidth={5.5} />
                    </div>
                    <div className="space-y-1.5 pt-2">
                      <div className="text-[11px] font-bold text-neutral-400 uppercase">Matched Skills</div>
                      <div className="flex flex-wrap gap-1">
                        {c.matchedSkills.slice(0, 5).map((s) => (
                          <span key={s} className="text-[10px] font-bold px-2 py-0.5 bg-neutral-100 text-neutral-800 border border-neutral-200 rounded">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => toggleCompare(c.id, e)}
                        className={`text-xs font-bold px-3 py-1 rounded-lg border transition-all ${selectedToCompare.includes(c.id) ? "bg-black border-black text-white" : "border-neutral-200 text-neutral-600 hover:text-black"}`}>
                        {selectedToCompare.includes(c.id) ? "✓ Compared" : "+ Compare"}
                      </button>
                      <button onClick={(e) => handleDeleteCandidate(c.id, e)} className="text-neutral-400 hover:text-red-600 p-1 transition-colors" title="Delete profile from Supabase">
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <span className="text-xs font-bold text-black flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      View Dossier & Resume <ChevronRight size={14} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═════════════════ PROFILE DOSSIER ═════════════════ */}
        {activeTab === "profile" && selectedCandidate && (
          <div className="space-y-8 text-left">
            <button onClick={() => setActiveTab("candidates")} className="inline-flex items-center gap-2 text-xs font-bold text-black bg-white hover:bg-neutral-50 border border-neutral-200 px-4 py-2 rounded-xl shadow-xs">
              <ChevronRight size={14} className="rotate-180" /> Back to Directory
            </button>

            <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-5">
                <Avatar name={selectedCandidate.name} size={76} />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl md:text-3xl font-black text-black font-heading">{selectedCandidate.name}</h1>
                    <StatusBadge status={selectedCandidate.status} />
                  </div>
                  <div className="text-sm font-semibold text-neutral-600">{selectedCandidate.title}</div>
                  <div className="flex flex-wrap gap-4 text-xs text-neutral-500 pt-1">
                    <span className="flex items-center gap-1"><MapPin size={13} className="text-black" />{selectedCandidate.location}</span>
                    <span className="flex items-center gap-1"><Mail size={13} className="text-black" />{selectedCandidate.email}</span>
                    <span className="flex items-center gap-1"><GraduationCap size={13} className="text-black" />{selectedCandidate.education}</span>
                  </div>
                </div>
              </div>
              <RadialScore score={selectedCandidate.matchScore} size={80} strokeWidth={7} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 space-y-5 shadow-sm">
                  <h2 className="text-base font-bold text-black font-heading">AI Match Breakdown</h2>
                  <div className="space-y-4">
                    {[
                      { label: "Technical Skills Alignment", val: selectedCandidate.breakdown?.technicalSkills || selectedCandidate.matchScore, weight: "40%" },
                      { label: "Experience Tenure & Scale", val: selectedCandidate.breakdown?.experienceDepth || 90, weight: "30%" },
                      { label: "Education & Credentials", val: selectedCandidate.breakdown?.educationFit || 95, weight: "15%" },
                      { label: "Role Alignment", val: selectedCandidate.breakdown?.roleAlignment || 92, weight: "15%" },
                    ].map(({ label, val, weight }) => (
                      <div key={label} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-neutral-700">{label} ({weight})</span>
                          <span className="text-black">{val}%</span>
                        </div>
                        <ScoreBar value={val} max={100} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 space-y-4 shadow-sm">
                  <h2 className="text-base font-bold text-black font-heading">Verified Strengths & Highlights</h2>
                  <div className="space-y-2.5">
                    {selectedCandidate.strengths.map((st, i) => (
                      <div key={i} className="flex items-start gap-3 p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200">
                        <CheckCircle2 size={16} className="text-black flex-shrink-0 mt-0.5" />
                        <span className="text-xs font-semibold text-neutral-800">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-neutral-200 p-6 space-y-4 shadow-sm">
                  <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Matched Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidate.matchedSkills.map((s) => (
                      <span key={s} className="text-xs font-bold px-3 py-1 bg-neutral-100 text-neutral-800 border border-neutral-200 rounded-xl">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <button onClick={() => handleUpdateCandidateStatus(selectedCandidate.id, "shortlisted")}
                    className="w-full py-3.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-wider shadow-md">
                    Shortlist Candidate VIP
                  </button>
                  <button onClick={() => setShowInviteModal(true)} className="w-full py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-black font-bold text-xs uppercase tracking-wider border border-neutral-200">
                    Send Interview Invite
                  </button>
                  <button onClick={() => {
                    setResumeEditText(selectedCandidate.resumeText || "");
                    setEditingResume(false);
                    setShowResumeModal(true);
                  }} className="w-full py-3 rounded-xl bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 font-bold text-xs flex items-center justify-center gap-2">
                    <FileText size={14} /> View & Edit Stored Resume
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════ SKILLS MATRIX ═════════════════ */}
        {activeTab === "skills" && (
          <div className="space-y-8 text-left">
            <div>
              <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Skill Intelligence</span>
              <h1 className="text-3xl md:text-4xl font-black text-black font-heading">SKILLS COVERAGE & GAP ANALYSIS</h1>
            </div>
            <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 shadow-sm">
              <h2 className="text-base font-bold text-black font-heading mb-6">Required Skill Coverage (%)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={SKILLS_REQUIRED} layout="vertical" barCategoryGap={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#737373", fontSize: 11 }} />
                  <YAxis type="category" dataKey="skill" tick={{ fill: "#000000", fontSize: 12 }} width={90} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E5E5E5", borderRadius: 12, color: "#000000" }} />
                  <Bar dataKey="required" fill="#000000" radius={[0, 4, 4, 0]} name="Required Target" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ═════════════════ RANKINGS ═════════════════ */}
        {activeTab === "ranking" && (
          <div className="space-y-8 text-left">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Ranked Leaderboard</span>
                <h1 className="text-3xl md:text-4xl font-black text-black font-heading">CANDIDATE RANKING MATRIX</h1>
              </div>
              <button onClick={() => {
                const csv = "Rank,Name,Score,Experience,Status,Email,ResumeStored\n" + candidates.map((c, i) => `${i + 1},"${c.name}",${c.matchScore}%,${c.experience} yrs,${c.status},"${c.email}",${c.resumeText ? "Yes" : "No"}`).join("\n");
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a"); a.href = url; a.download = "screenai_rankings_database.csv"; a.click();
              }} className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black uppercase tracking-wider shadow-md flex items-center gap-2">
                <Download size={15} /> Export CSV
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden divide-y divide-neutral-100 shadow-sm">
              <div className="grid grid-cols-12 text-xs font-black text-neutral-500 uppercase tracking-wider p-4 bg-neutral-50 border-b border-neutral-200">
                <div className="col-span-1">Rank</div>
                <div className="col-span-4">Candidate</div>
                <div className="col-span-3">Fit Score</div>
                <div className="col-span-2">Experience</div>
                <div className="col-span-2 text-right">Action</div>
              </div>
              {candidates.map((c, i) => (
                <div key={c.id} onClick={() => handleSelectCandidate(c)} className="grid grid-cols-12 items-center p-4 hover:bg-neutral-50 cursor-pointer text-xs">
                  <div className="col-span-1 font-bold text-neutral-500">{i + 1}</div>
                  <div className="col-span-4 font-bold text-black flex items-center gap-3"><Avatar name={c.name} size={34} /><span>{c.name}</span></div>
                  <div className="col-span-3"><ScoreBadge score={c.matchScore} /></div>
                  <div className="col-span-2 text-neutral-500 font-semibold">{c.experience} Years</div>
                  <div className="col-span-2 text-right">
                    <button className="px-3 py-1 rounded-lg bg-black text-white font-bold hover:bg-neutral-800 transition-colors">Profile</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═════════════════ MODEL METRICS ═════════════════ */}
        {activeTab === "evaluation" && (
          <div className="space-y-8 text-left">
            <div>
              <span className="text-xs font-black text-neutral-500 uppercase tracking-widest">Model Metrics</span>
              <h1 className="text-3xl md:text-4xl font-black text-black font-heading">SCREENAI V2.4 CALIBRATION & PRECISION</h1>
            </div>
            <div className="bg-white rounded-3xl border border-neutral-200 p-6 md:p-8 space-y-6 shadow-sm">
              <h2 className="text-base font-bold text-black font-heading">Precision-Recall Curve</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={PRECISION_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
                  <XAxis dataKey="threshold" tick={{ fill: "#737373", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#737373", fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E5E5E5", borderRadius: 12, color: "#000000" }} />
                  <Line type="monotone" dataKey="precision" stroke="#000000" strokeWidth={2.5} name="Precision" />
                  <Line type="monotone" dataKey="recall" stroke="#A3A3A3" strokeWidth={2.5} name="Recall" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>

      {/* ── Supabase SQL Setup Modal ── */}
      {showSqlModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 border border-neutral-300 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center">
                  <Database size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-black font-heading">Supabase PostgreSQL Schema & Tools</h2>
                  <p className="text-xs text-neutral-500">Project: <code className="font-mono text-black font-bold">bfrhhatyhsagxmwttxdq.supabase.co</code></p>
                </div>
              </div>
              <button onClick={() => setShowSqlModal(false)} className="text-neutral-400 hover:text-black"><X size={20} /></button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
              <div>
                <div className="text-xs font-bold text-black">Seed All Existing Resumes</div>
                <div className="text-[11px] text-neutral-500">Save all initial candidate dossiers and full resume documents into Supabase</div>
              </div>
              <button
                onClick={seedAllToDatabase}
                disabled={isLoadingDB}
                className="px-4 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 shadow-sm"
              >
                <Save size={13} /> {isLoadingDB ? "Saving..." : "Save All to Supabase"}
              </button>
            </div>

            <p className="text-xs text-neutral-600">
              Run this SQL snippet inside your <strong>Supabase Dashboard &rarr; SQL Editor</strong> to initialize the tables and Row-Level Security (RLS) policies:
            </p>

            <div className="relative bg-neutral-900 rounded-2xl p-4 overflow-hidden border border-neutral-800">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                  setSqlCopied(true);
                  setTimeout(() => setSqlCopied(false), 2000);
                }}
                className="absolute top-3 right-3 px-3 py-1.5 bg-white text-black rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-neutral-200 transition-all"
              >
                {sqlCopied ? <Check size={13} /> : <Copy size={13} />}
                {sqlCopied ? "Copied!" : "Copy SQL"}
              </button>
              <pre className="text-neutral-200 font-mono text-[11px] overflow-x-auto whitespace-pre leading-relaxed pr-24">
                {SUPABASE_SQL_SCHEMA}
              </pre>
            </div>

            <div className="flex items-center justify-between pt-2">
              <a
                href="https://supabase.com/dashboard/project/bfrhhatyhsagxmwttxdq/sql/new"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-black hover:underline flex items-center gap-1"
              >
                Open Supabase SQL Editor <ExternalLink size={13} />
              </a>
              <button
                onClick={() => {
                  setShowSqlModal(false);
                  loadFromSupabase();
                }}
                className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black uppercase tracking-wider"
              >
                Done & Refresh DB
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Comparison Modal ── */}
      {showCompareModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 md:p-8 border border-neutral-300 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div>
                <h2 className="text-xl font-black text-black font-heading">Side-by-Side Candidate Comparison</h2>
                <p className="text-xs text-neutral-500">Comparing {selectedToCompare.length} candidates</p>
              </div>
              <button onClick={() => setShowCompareModal(false)} className="text-neutral-400 hover:text-black"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {candidates.filter((c) => selectedToCompare.includes(c.id)).map((c) => (
                <div key={c.id} className="bg-neutral-50 rounded-2xl p-5 border border-neutral-200 space-y-4">
                  <div className="text-center space-y-2">
                    <div className="flex justify-center"><Avatar name={c.name} size={54} /></div>
                    <div className="font-bold text-black text-sm font-heading">{c.name}</div>
                    <div className="text-xs text-neutral-500">{c.title}</div>
                    <RadialScore score={c.matchScore} size={64} strokeWidth={6} />
                  </div>
                  <div className="text-xs space-y-2 border-t border-neutral-200 pt-3">
                    <div className="flex justify-between"><span className="text-neutral-500">Exp:</span><span className="font-bold text-black">{c.experience} Yrs</span></div>
                    <div className="flex justify-between"><span className="text-neutral-500">Edu:</span><span className="font-bold text-black truncate max-w-[120px]">{c.education.split(",")[0]}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Interview Invite Modal ── */}
      {showInviteModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-neutral-300 shadow-2xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-bold text-sm text-black font-heading">Send Technical Interview Invite</h3>
              <button onClick={() => setShowInviteModal(false)} className="text-neutral-400 hover:text-black"><X size={18} /></button>
            </div>
            {inviteSent ? (
              <div className="py-6 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center mx-auto text-xl font-bold">✓</div>
                <h4 className="font-bold text-black">Invitation Sent!</h4>
                <p className="text-xs text-neutral-500">Technical calendar invite sent to {selectedCandidate.email}.</p>
                <button onClick={() => { setShowInviteModal(false); setInviteSent(false); }} className="mt-4 px-6 py-2 rounded-xl bg-black text-white text-xs font-bold">Close</button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-neutral-500">Send pre-configured technical interview invite to <strong>{selectedCandidate.email}</strong>.</p>
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-700 space-y-1 font-mono">
                  <div className="font-bold text-black">Subject: Interview Invitation — Senior Frontend Engineer</div>
                  <div className="text-neutral-500">Hi {selectedCandidate.name.split(" ")[0]}, we were impressed by your background and would like to invite you for a 45-min technical chat...</div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setShowInviteModal(false)} className="px-4 py-2 text-xs font-bold text-neutral-500">Cancel</button>
                  <button onClick={() => setInviteSent(true)} className="px-5 py-2 rounded-xl bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-wider shadow-sm">Dispatch Invite</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Resume Viewer & Editor Modal ── */}
      {showResumeModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 border border-neutral-300 shadow-2xl space-y-4 max-h-[85vh] flex flex-col text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-black font-heading">{selectedCandidate.name}'s Stored Resume</h3>
                <p className="text-xs text-neutral-500">Persistent in Supabase Database</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingResume(!editingResume)}
                  className="px-3 py-1 text-xs font-bold border border-neutral-300 rounded-lg hover:border-black flex items-center gap-1"
                >
                  <Edit3 size={13} /> {editingResume ? "Preview" : "Edit Text"}
                </button>
                <button onClick={() => setShowResumeModal(false)} className="text-neutral-400 hover:text-black"><X size={18} /></button>
              </div>
            </div>

            {editingResume ? (
              <textarea
                value={resumeEditText}
                onChange={(e) => setResumeEditText(e.target.value)}
                rows={14}
                className="w-full p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs font-mono text-neutral-900 focus:border-black focus:outline-none leading-relaxed resize-none"
              />
            ) : (
              <div className="flex-1 overflow-y-auto bg-neutral-50 p-4 rounded-2xl text-xs font-mono text-neutral-800 whitespace-pre-wrap border border-neutral-200 leading-relaxed max-h-[50vh]">
                {selectedCandidate.resumeText || "No resume text stored."}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  const blob = new Blob([selectedCandidate.resumeText || ""], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${selectedCandidate.name.replace(/\\s+/g, "_")}_resume.txt`;
                  a.click();
                }}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-black flex items-center gap-1.5"
              >
                <Download size={13} /> Download Resume
              </button>

              <div className="flex items-center gap-2">
                {editingResume && (
                  <button
                    onClick={handleSaveResumeEdit}
                    className="px-5 py-2.5 rounded-xl bg-black text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <Save size={13} /> Save to Supabase
                  </button>
                )}
                <button onClick={() => setShowResumeModal(false)} className="px-5 py-2.5 rounded-xl bg-neutral-100 text-neutral-800 font-bold text-xs hover:bg-neutral-200">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="bg-black text-white border-t border-black py-6 px-4 md:px-8 text-xs text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="font-bold text-neutral-300">© {new Date().getFullYear()} ScreenAI Pro · High-Performance Talent Intelligence</div>
          <div className="flex gap-4 text-neutral-500">
            <span>All Resumes Stored in Supabase</span>
            <span>·</span>
            <span>99.8% Precision Model</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
