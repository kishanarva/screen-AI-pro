# ScreenAI Pro ⚡

> **Next-generation AI resume screening platform that parses, evaluates, and ranks candidate resumes with semantic precision, skill gap analysis, and real-time Supabase PostgreSQL cloud storage.**

---

## 🚀 Overview

**ScreenAI Pro** is an AI-powered talent intelligence and candidate evaluation platform designed to automate and accelerate recruitment workflows. The system parses multi-format resumes, calculates multi-factor compatibility scores against target job specifications, identifies skill matches and gaps, and permanently stores candidate dossiers in a live Supabase PostgreSQL database.

---

## ✨ Features

- 🎯 **Multi-Mode Ingestion**: Supports drag-and-drop file uploads (PDF, DOCX, TXT), paste-in resume text bio, and 1-click demo profiles.
- ⚡ **AI Semantic Matching Engine**: Evaluates candidates against 4 customizable scoring dimensions:
  - *Technical Skills Overlap*
  - *Experience Tenure & Scale*
  - *Education & Credentials*
  - *Role Title Alignment*
- 🗄️ **Supabase Cloud Persistence**: Automatic cloud storage for all parsed candidate profiles and full resume text.
- 📊 **Visual Talent Intelligence**: SVG radial compatibility gauges, tier distribution metrics, and interactive Recharts skill coverage charts.
- ⚖️ **Side-by-Side Comparison**: Compare up to 3 candidates simultaneously across scores, education, and experience.
- 📝 **Live Resume Viewer & Editor**: In-place resume text viewer, editor, and download options.
- 📤 **1-Click Export**: Instant CSV export of rankings and candidate metrics.
- 🖤 **Luxury Monochrome Aesthetic**: High-contrast black & white interface designed with typography from *Bricolage Grotesque* and *Plus Jakarta Sans*.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Custom Monochrome Design System
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`)
- **Charts & Visualizations**: Recharts
- **Icons**: Lucide React

---

## 📦 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/kishanarva/screen-AI-pro.git
cd screen-AI-pro
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

---

## 🗄️ Supabase Setup (Optional)

Run the following SQL snippet inside your **Supabase Dashboard &rarr; SQL Editor**:

```sql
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

alter table candidates enable row level security;

create policy "Allow all access to candidates"
  on candidates
  for all
  using (true)
  with check (true);
```

---

## 📄 Documentation

For full system architecture, working mechanics, and model specifications, check [ScreenAI_Pro_Project_Documentation.pdf](./ScreenAI_Pro_Project_Documentation.pdf).

---

## 👤 Author

Developed by **[Kishan Arva](https://github.com/kishanarva)**