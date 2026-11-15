/**
 * Deterministic & Heuristic AI Screening Engine
 * Evaluates candidates against specific job requirements using weighted metrics,
 * fuzzy skill normalization, experience analysis, and domain relevance.
 */

// Skill aliases & normalization map
const SKILL_ALIASES = {
  "react.js": "react",
  "reactjs": "react",
  "node.js": "node.js",
  "nodejs": "node.js",
  "next.js": "next.js",
  "nextjs": "next.js",
  "ts": "typescript",
  "js": "javascript",
  "golang": "golang",
  "go": "golang",
  "postgres": "postgresql",
  "postgres sql": "postgresql",
  "k8s": "kubernetes",
  "aws": "aws",
  "amazon web services": "aws",
  "gcp": "gcp",
  "google cloud": "gcp",
  "llm": "llms",
  "large language models": "llms",
  "rag": "rag",
  "retrieval augmented generation": "rag",
  "system design": "system design",
  "distributed systems": "distributed systems",
  "figma": "figma",
  "ui/ux": "ui/ux architecture",
  "ui/ux architecture": "ui/ux architecture",
  "design system": "design systems",
  "design systems": "design systems",
  "kafka": "kafka",
  "apache kafka": "kafka",
  "docker": "docker",
  "ci/cd": "ci/cd pipelines",
  "cicd": "ci/cd pipelines",
};

function normalizeSkill(skill) {
  if (!skill) return "";
  const cleaned = skill.toLowerCase().trim().replace(/[^a-z0-9.+/ ]/g, "");
  return SKILL_ALIASES[cleaned] || cleaned;
}

/**
 * Screen candidate against job
 */
export function screenCandidate(candidate, job, weights) {
  if (!candidate || !job) return null;

  const candidateSkills = (candidate.skills || []).map(normalizeSkill);
  const requiredSkills = job.requiredSkills || [];
  const optionalSkills = job.optionalSkills || [];

  // 1. Skill Matching
  const matchedRequired = [];
  const missingRequired = [];

  requiredSkills.forEach((req) => {
    const normReq = normalizeSkill(req);
    const hasSkill = candidateSkills.some(
      (cSkill) =>
        cSkill === normReq ||
        cSkill.includes(normReq) ||
        normReq.includes(cSkill)
    );
    if (hasSkill) {
      matchedRequired.push(req);
    } else {
      missingRequired.push(req);
    }
  });

  const matchedOptional = [];
  optionalSkills.forEach((opt) => {
    const normOpt = normalizeSkill(opt);
    const hasSkill = candidateSkills.some(
      (cSkill) =>
        cSkill === normOpt ||
        cSkill.includes(normOpt) ||
        normOpt.includes(cSkill)
    );
    if (hasSkill) {
      matchedOptional.push(opt);
    }
  });

  const requiredSkillRatio = requiredSkills.length > 0 ? (matchedRequired.length / requiredSkills.length) : 1;
  const optionalBonus = optionalSkills.length > 0 ? (matchedOptional.length / optionalSkills.length) * 15 : 0;
  const skillsScore = Math.min(100, Math.round((requiredSkillRatio * 85) + optionalBonus));

  // 2. Experience Matching
  const candidateExp = Number(candidate.yearsOfExperience) || 0;
  const expMin = Number(job.experienceMin) || 0;
  const expMax = Number(job.experienceMax) || 10;
  let experienceScore = 100;

  if (candidateExp < expMin) {
    const deficit = expMin - candidateExp;
    experienceScore = Math.max(30, Math.round(100 - deficit * 20));
  } else if (candidateExp > expMax + 3) {
    experienceScore = 90; // slightly overqualified
  } else {
    experienceScore = 95; // optimal sweet spot
  }

  // 3. Domain / Role Relevance
  let domainScore = 75;
  const candidateText = [
    candidate.currentRole || "",
    candidate.summary || "",
    ...(candidate.experience || []).flatMap((e) => [e.role, ...(e.highlights || [])]),
  ].join(" ").toLowerCase();

  const jobKeywords = [
    job.title,
    job.department,
    ...(job.requiredSkills || []),
  ].map((k) => k.toLowerCase());

  let matchesCount = 0;
  jobKeywords.forEach((kw) => {
    if (candidateText.includes(kw)) matchesCount++;
  });

  const relevanceRatio = jobKeywords.length > 0 ? matchesCount / jobKeywords.length : 0.5;
  domainScore = Math.min(100, Math.round(60 + (relevanceRatio * 40)));

  // 4. Education Matching
  let educationScore = 80;
  const eduText = (candidate.education || [])
    .map((e) => `${e.degree || ""} ${e.institution || ""}`)
    .join(" ")
    .toLowerCase();

  if (
    eduText.includes("ph.d") ||
    eduText.includes("phd") ||
    eduText.includes("iit") ||
    eduText.includes("nit") ||
    eduText.includes("bits") ||
    eduText.includes("iim")
  ) {
    educationScore = 95;
  } else if (eduText.includes("b.tech") || eduText.includes("m.tech") || eduText.includes("b.e") || eduText.includes("m.des") || eduText.includes("mba")) {
    educationScore = 88;
  } else if (eduText.length > 5) {
    educationScore = 78;
  }

  // Configurable Weights Calculation
  const wSkills = (weights?.skillsWeight ?? 40) / 100;
  const wExp = (weights?.experienceWeight ?? 30) / 100;
  const wDomain = (weights?.domainWeight ?? 20) / 100;
  const wEdu = (weights?.educationWeight ?? 10) / 100;

  const totalScore = Math.round(
    skillsScore * wSkills +
    experienceScore * wExp +
    domainScore * wDomain +
    educationScore * wEdu
  );

  // Recommendations
  let recommendation = "Potential Hire";
  if (totalScore >= 88) {
    recommendation = "Strong Hire";
  } else if (totalScore >= 75) {
    recommendation = "Hire";
  } else if (totalScore < 65) {
    recommendation = "Do Not Proceed";
  }

  // Generate Editorial AI Assessment Narrative
  const strengths = [];
  const concerns = [];

  if (matchedRequired.length === requiredSkills.length) {
    strengths.push(`Direct 100% coverage of core required skills (${matchedRequired.join(", ")}).`);
  } else if (matchedRequired.length > 0) {
    strengths.push(`Strong proficiency in key stack elements: ${matchedRequired.slice(0, 4).join(", ")}.`);
  }

  if (candidateExp >= expMin && candidateExp <= expMax) {
    strengths.push(`Experience level (${candidateExp} yrs) matches target tenure (${expMin}-${expMax} yrs) perfectly.`);
  } else if (candidateExp > expMax) {
    strengths.push(`Brings senior industry seasoning (${candidateExp} yrs) exceeding minimum requirements.`);
  }

  if (missingRequired.length > 0) {
    concerns.push(`Missing verification for core skill(s): ${missingRequired.join(", ")}.`);
  }

  if (candidateExp < expMin) {
    concerns.push(`Tenure (${candidateExp} yrs) is under required threshold of ${expMin} yrs.`);
  }

  const rationale = generateRationale({
    candidateName: candidate.name,
    jobTitle: job.title,
    totalScore,
    matchedCount: matchedRequired.length,
    requiredCount: requiredSkills.length,
    experience: candidateExp,
    recommendation,
  });

  return {
    matchScore: totalScore,
    recommendation,
    matchedSkills: matchedRequired,
    missingSkills: missingRequired,
    matchedOptional,
    scoreBreakdown: {
      skills: skillsScore,
      experience: experienceScore,
      education: educationScore,
      domainRelevance: domainScore,
      overall: totalScore,
    },
    strengths,
    concerns,
    rationale,
    isDemoRuleEngine: true,
  };
}

function generateRationale({ candidateName, jobTitle, totalScore, matchedCount, requiredCount, experience, recommendation }) {
  if (totalScore >= 88) {
    return `${candidateName} demonstrates exceptional alignment for ${jobTitle} with ${matchedCount}/${requiredCount} core skills verified and ${experience} years of domain experience. Profile shows proven ownership in production architectures. Recommended for accelerated interview scheduling.`;
  }
  if (totalScore >= 75) {
    return `${candidateName} presents a solid match (${totalScore}%) for ${jobTitle}. Strong foundation in primary competencies with minor gaps that can be evaluated during technical screening.`;
  }
  if (totalScore >= 65) {
    return `${candidateName} exhibits relevant peripheral background (${totalScore}%) but lacks direct coverage on several mandatory requirements. Suitable as a secondary backup or lateral role consideration.`;
  }
  return `${candidateName} does not currently meet the baseline technical or tenure prerequisites for ${jobTitle} (${totalScore}% alignment). Recommend archiving application for more aligned future vacancies.`;
}

