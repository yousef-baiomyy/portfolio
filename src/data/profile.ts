/* ─────────────────────────────────────────────────────────────
   PROFILE  —  your name, texts, numbers, links.
   Change any text between the quotes and save.
   The "projects" and "certificates" numbers are counted
   automatically from projects.ts and certificates.ts.
───────────────────────────────────────────────────────────── */

import { PROJECTS } from './projects';
import { CERTIFICATES } from './certificates';

export const PROFILE = {
  /* ── Hero (first screen) ── */
  firstName: 'YOUSEF',
  lastName: 'BAIOMY',
  label: 'DATA ENGINEER / DATA ANALYST',
  roles: ['Data Engineering', 'ETL & Data Warehousing', 'Analytics & BI', 'Production Backends'],
  typingWords: [
    'ETL Pipelines', 'SSIS', 'T-SQL', 'Data Warehousing', 'Star Schema Modeling', 'Data Quality Checks',
    'SQL Server', 'PostgreSQL', 'Python', 'Pandas', 'Power BI', 'DAX', 'Dashboards & KPIs', 'Supabase', 'n8n',
  ],
  heroSubtitle:
    'I build the pipelines and warehouses that turn raw, messy sources into data a business can trust, then analyze it into the KPIs and dashboards behind real decisions. Engineering first, analytics always.',

  /* ── Files & links ── */
  // Resume chooser in the hero: put each PDF in /public with this name. First one is the main version.
  resumes: [
    {
      label: 'Data Analytics & Engineering',
      roles: 'Data Analyst · BI Analyst · Junior Data Engineer',
      file: '/Yousef_Mohamed_Baiomy_Data_Analytics_and_Engineering_CV.pdf',
      primary: true,
    },
    {
      label: 'Full-Stack Developer',
      roles: 'Full-Stack · Frontend · Backend Developer',
      file: '/Yousef_Mohamed_Baiomy_Full_Stack_Developer_CV.pdf',
      primary: false,
    },
  ],
  email: 'yousefbaiomy7@gmail.com',

  /* ── About section ── */
  aboutHeading: 'I BUILD SYSTEMS THAT TALK',
  aboutParagraphs: [
    "I'm Yousef Mohamed Baiomy. I work across data engineering and data analytics, and I study Computer Science & AI at the Faculty of Computers and Artificial Intelligence, Cairo University. I've been doing hands-on data work since December 2025: freelance client projects, independent analyses and full business systems.",
    'Engineering is my main track. I build ETL pipelines in SSIS and T-SQL, design Kimball star-schema warehouses on SQL Server, and treat data quality as part of the pipeline: profile the sources, quarantine bad rows, and reconcile totals with the source before anything is loaded.',
    'Analytics is how the data pays off. I use Python, SQL, Power BI and DAX on datasets of 500,000+ rows to find the KPIs, segments and trends people decide with. I also ship the backends around data, like Yousef Academy: a live Google Play app on a 30+ table PostgreSQL database with row-level security and 900+ automated tests. Cloud platforms and orchestration are next.',
  ],

  /* ── Experience & education (About section) ── */
  timeline: [
    {
      period: 'Dec 2025 — Present',
      title: 'Freelance Data Analyst & Systems Developer',
      place: 'Self-Employed · Cairo, Egypt (Remote)',
      note: 'Paid client projects since March 2026',
    },
    {
      period: '2025 — 2029 (Expected)',
      title: 'B.Sc. Computer Science & Artificial Intelligence',
      place: 'FCAI, Cairo University',
    },
  ],
};

/* ── Stats shown in the About section ──
   value: a number (animates counting up) — suffix is added after it. */
export const STATS = [
  { value: PROJECTS.length, suffix: '', label: 'Projects' },
  { value: CERTIFICATES.length, suffix: '', label: 'Certifications' },
  { value: 500, suffix: 'K+', label: 'Rows per dataset' },
  { value: 2025, suffix: '', label: 'Freelancing since', plain: true },
];
