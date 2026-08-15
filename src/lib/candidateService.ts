import { supabase } from "./supabase";

export interface CandidateDB {
  id?: string;
  name: string;
  title: string;
  location: string;
  email: string;
  experience: number;
  education: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  strengths: string[];
  applied_date: string;
  status: "shortlisted" | "reviewing" | "rejected" | "new";
  resume_text?: string;
  breakdown?: {
    technicalSkills: number;
    experienceDepth: number;
    educationFit: number;
    roleAlignment: number;
  };
  created_at?: string;
}

export interface CandidateApp {
  id: string;
  name: string;
  title: string;
  location: string;
  email: string;
  experience: number;
  education: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  appliedDate: string;
  status: "shortlisted" | "reviewing" | "rejected" | "new";
  resumeText?: string;
  breakdown?: {
    technicalSkills: number;
    experienceDepth: number;
    educationFit: number;
    roleAlignment: number;
  };
}

export function toAppCandidate(db: any): CandidateApp {
  return {
    id: String(db.id),
    name: db.name || "Unnamed Candidate",
    title: db.title || "Software Engineer",
    location: db.location || "Remote",
    email: db.email || "candidate@example.com",
    experience: typeof db.experience === "number" ? db.experience : 3,
    education: db.education || "Degree in Computer Science",
    matchScore: typeof db.match_score === "number" ? db.match_score : (typeof db.matchScore === "number" ? db.matchScore : 80),
    matchedSkills: Array.isArray(db.matched_skills) ? db.matched_skills : (Array.isArray(db.matchedSkills) ? db.matchedSkills : []),
    missingSkills: Array.isArray(db.missing_skills) ? db.missing_skills : (Array.isArray(db.missingSkills) ? db.missingSkills : []),
    strengths: Array.isArray(db.strengths) ? db.strengths : [],
    appliedDate: db.applied_date || db.appliedDate || "Recently",
    status: db.status || "new",
    resumeText: db.resume_text || db.resumeText || "",
    breakdown: db.breakdown || {
      technicalSkills: 85,
      experienceDepth: 80,
      educationFit: 85,
      roleAlignment: 85,
    },
  };
}

export function toDBCandidate(app: CandidateApp) {
  return {
    name: app.name,
    title: app.title,
    location: app.location,
    email: app.email,
    experience: app.experience,
    education: app.education,
    match_score: app.matchScore,
    matched_skills: app.matchedSkills,
    missing_skills: app.missingSkills,
    strengths: app.strengths,
    applied_date: app.appliedDate,
    status: app.status,
    resume_text: app.resumeText || "",
    breakdown: app.breakdown,
  };
}

export async function fetchSupabaseCandidates(): Promise<{ data: CandidateApp[] | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from("candidates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase fetch warning:", error.message);
      return { data: null, error };
    }

    if (data && data.length > 0) {
      return { data: data.map(toAppCandidate), error: null };
    }
    return { data: [], error: null };
  } catch (err) {
    console.error("Supabase connection error:", err);
    return { data: null, error: err };
  }
}

export async function insertSupabaseCandidate(cand: CandidateApp): Promise<{ data: CandidateApp | null; error: any }> {
  try {
    const dbPayload = toDBCandidate(cand);
    const { data, error } = await supabase
      .from("candidates")
      .insert([dbPayload])
      .select()
      .single();

    if (error) {
      console.warn("Supabase insert warning:", error.message);
      return { data: null, error };
    }
    return { data: data ? toAppCandidate(data) : cand, error: null };
  } catch (err) {
    console.error("Supabase insert error:", err);
    return { data: null, error: err };
  }
}

export async function bulkInsertSupabaseCandidates(candidates: CandidateApp[]): Promise<{ data: CandidateApp[] | null; error: any }> {
  try {
    const payloads = candidates.map(toDBCandidate);
    const { data, error } = await supabase
      .from("candidates")
      .insert(payloads)
      .select();

    if (error) {
      console.warn("Supabase bulk insert warning:", error.message);
      return { data: null, error };
    }
    return { data: data ? data.map(toAppCandidate) : candidates, error: null };
  } catch (err) {
    console.error("Supabase bulk insert error:", err);
    return { data: null, error: err };
  }
}

export async function updateSupabaseCandidateStatus(id: string, status: CandidateApp["status"]): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from("candidates")
      .update({ status })
      .eq("id", id);

    if (error) console.warn("Supabase update warning:", error.message);
    return { error };
  } catch (err) {
    console.error("Supabase update error:", err);
    return { error: err };
  }
}

export async function updateSupabaseCandidateResume(id: string, resumeText: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from("candidates")
      .update({ resume_text: resumeText })
      .eq("id", id);

    if (error) console.warn("Supabase resume update warning:", error.message);
    return { error };
  } catch (err) {
    console.error("Supabase resume update error:", err);
    return { error: err };
  }
}

export async function deleteSupabaseCandidate(id: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
      .from("candidates")
      .delete()
      .eq("id", id);

    if (error) console.warn("Supabase delete warning:", error.message);
    return { error };
  } catch (err) {
    console.error("Supabase delete error:", err);
    return { error: err };
  }
}
