import { supabase } from "@/lib/supabase";
import {
  architectureData,
  certificatesData,
  educationData,
  integrationsData,
  profileData,
  projectsData,
  techStackData,
  workHistoryData,
} from "@/data";
import type {
  ArchitectureItem,
  Certificate,
  EducationItem,
  IntegrationItem,
  Profile,
  Project,
  SkillItem,
  TechStackData,
  WorkExperience,
} from "@/types/portfolio";

export interface PortfolioData {
  profile: Profile | null;
  projects: Project[];
  works: WorkExperience[];
  educations: EducationItem[];
  techStack: TechStackData;
  integrations: IntegrationItem[];
  certificates: Certificate[];
}

/**
 * Logs a failed query on the server and falls back to `fallback` (default: nothing).
 * The tables added last (architecture, integrations, certificates) fall back to the
 * seed data, so the page still renders them before `seed.sql` has been run.
 */
function unwrap<T>(table: string, res: { data: T[] | null; error: { message: string } | null }, fallback: T[] = []): T[] {
  if (res.error) {
    console.error(`[queries] ${table}: ${res.error.message}`);
    return fallback;
  }
  return res.data ?? [];
}

/** `PORTFOLIO_DATA=local` renders the seed data in src/data instead of Supabase (preview before a reset). */
const useLocalData = process.env.PORTFOLIO_DATA === "local";

function localData(): PortfolioData {
  return {
    profile: profileData,
    projects: projectsData.map((p, i) => ({ ...p, display_order: i })),
    works: workHistoryData,
    educations: educationData,
    techStack: { ...techStackData, architecture: architectureData },
    integrations: integrationsData,
    certificates: certificatesData,
  };
}

/**
 * Loads every section of the portfolio from Supabase (public read via RLS).
 * Hidden rows are returned too; the section components filter them for non-admins.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  if (useLocalData) return localData();
  const [profiles, projects, works, educations, languages, frontend, backend, workflowAi, codingTools, architecture, integrations, certificates] =
    await Promise.all([
      supabase.from("profiles").select("*").order("updated_at", { ascending: false }).limit(1),
      supabase.from("projects").select("*").order("display_order", { ascending: true }),
      supabase.from("work_history").select("*").order("start_date", { ascending: false }),
      supabase.from("education").select("*").order("start_date", { ascending: false }),
      supabase.from("languages").select("*").order("name"),
      supabase.from("frontend").select("*").order("name"),
      supabase.from("backend").select("*").order("name"),
      supabase.from("workflow_ai").select("*").order("name"),
      supabase.from("coding_tools").select("*").order("name"),
      supabase.from("architecture").select("*").order("display_order"),
      getIntegrationsQuery(),
      supabase.from("certificates").select("*").order("display_order"),
    ]);

  return {
    profile: unwrap<Profile>("profiles", profiles)[0] ?? null,
    projects: unwrap<Project>("projects", projects),
    works: unwrap<WorkExperience>("work_history", works),
    educations: unwrap<EducationItem>("education", educations),
    techStack: {
      languages: unwrap<SkillItem>("languages", languages),
      frontend: unwrap<SkillItem>("frontend", frontend),
      backend: unwrap<SkillItem>("backend", backend),
      workflowAi: unwrap<SkillItem>("workflow_ai", workflowAi),
      codingTools: unwrap<SkillItem>("coding_tools", codingTools),
      architecture: unwrap<ArchitectureItem>("architecture", architecture, architectureData),
    },
    integrations: unwrap<IntegrationItem>("integrations", integrations, integrationsData),
    certificates: unwrap<Certificate>("certificates", certificates, certificatesData),
  };
}

function getIntegrationsQuery() {
  return supabase.from("integrations").select("*").order("display_order");
}

/** Third-party services for the /integrations page. */
export async function getIntegrations(): Promise<IntegrationItem[]> {
  if (useLocalData) return integrationsData;
  return unwrap<IntegrationItem>("integrations", await getIntegrationsQuery(), integrationsData);
}
