import { extractTextFromPDF } from "./pdfParser";
import { extractTextFromDOCX } from "./docxParser";

const KNOWN_SKILLS = [
  "React", "Next.js", "Node.js", "TypeScript", "JavaScript", "Python", "PyTorch", "TensorFlow",
  "LLMs", "RAG", "Vector Databases", "LangChain", "LlamaIndex", "PostgreSQL", "MySQL", "MongoDB",
  "Redis", "Kafka", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Terraform", "CI/CD",
  "Golang", "Java", "Spring Boot", "C++", "System Design", "Microservices", "REST APIs",
  "GraphQL", "Figma", "Design Systems", "UI/UX Architecture", "Prototyping", "User Research",
  "Interaction Design", "Product Roadmapping", "PRD Writing", "Data Analytics", "Agile", "Scrum",
  "SQL", "Git", "Tailwind CSS", "HTML", "CSS", "FastAPI", "vLLM", "OpenAI API", "Hugging Face"
];

const KNOWN_COMPANIES = [
  "Razorpay", "Swiggy", "Zomato", "PhonePe", "Flipkart", "Paytm", "Postman", "Groww",
  "Freshworks", "Zoho", "Cred", "Ola", "Fractal Analytics", "Infosys", "TCS", "Wipro",
  "Cognizant", "Accenture", "Microsoft", "Google", "Amazon", "Uber", "Atlassian"
];

export async function parseResumeFile(file) {
  let rawText = "";

  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    rawText = await extractTextFromPDF(file);
  } else if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.name.endsWith(".docx")
  ) {
    rawText = await extractTextFromDOCX(file);
  } else {
    rawText = await file.text();
  }

  return extractEntitiesFromText(rawText, file.name);
}

export function extractEntitiesFromText(rawText, fallbackFileName = "") {
  const text = rawText || "";
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // 1. Extract Email
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[1].toLowerCase() : `candidate.${Date.now().toString().slice(-4)}@example.com`;

  // 2. Extract Phone
  const phoneRegex = /(?:(?:\+91[\s-]?)?(?:[6789]\d{9}|[6789]\d{4}[\s-]?\d{5})|\+?[1-9]\d{1,14})/g;
  const phoneMatch = text.match(phoneRegex);
  const phone = phoneMatch ? phoneMatch[0].trim() : "+91 98" + Math.floor(10000000 + Math.random() * 90000000);

  // 3. Extract Name
  let name = "";
  if (lines.length > 0) {
    // Top non-empty line often contains candidate's name if short and clean
    const candidateTop = lines[0];
    if (candidateTop.length < 40 && !candidateTop.includes("@") && !candidateTop.toLowerCase().includes("resume") && !candidateTop.toLowerCase().includes("curriculum")) {
      name = candidateTop.replace(/[^a-zA-Z\s.]/g, "").trim();
    }
  }

  if (!name && fallbackFileName) {
    // Derive name from filename (e.g. "Rahul_Verma_Resume.pdf" -> "Rahul Verma")
    const cleanName = fallbackFileName
      .replace(/\.(pdf|docx|txt)$/i, "")
      .replace(/[-_]?(resume|cv|profile|202[0-9]|latest)[-_]?/gi, " ")
      .replace(/[_-]/g, " ")
      .trim();
    if (cleanName.length > 2) {
      name = cleanName
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    }
  }

  if (!name) {
    name = "Candidate " + Math.floor(1000 + Math.random() * 9000);
  }

  // 4. Extract Skills
  const detectedSkills = [];
  const lowerText = text.toLowerCase();
  KNOWN_SKILLS.forEach((skill) => {
    const sLower = skill.toLowerCase();
    // Word boundary check
    const regex = new RegExp(`\\b${sLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (regex.test(lowerText) || lowerText.includes(sLower)) {
      detectedSkills.push(skill);
    }
  });

  // Ensure unique skills
  const skills = Array.from(new Set(detectedSkills));
  if (skills.length === 0) {
    skills.push("Software Engineering", "Problem Solving", "Git");
  }

  // 5. Extract Years of Experience
  let yearsOfExperience = 4.0;
  const expRegex = /(\d+(?:\.\d+)?)\s*(?:\+?\s*(?:years?|yrs?)(?:\s*of\s*experience)?)/i;
  const expMatch = text.match(expRegex);
  if (expMatch && expMatch[1]) {
    const parsedExp = parseFloat(expMatch[1]);
    if (parsedExp > 0 && parsedExp < 35) {
      yearsOfExperience = parsedExp;
    }
  } else {
    // Heuristic: estimate from dates
    const yearMatches = text.match(/\b(20[0-2][0-9]|199[0-9])\b/g);
    if (yearMatches && yearMatches.length >= 2) {
      const years = yearMatches.map(Number).sort((a, b) => a - b);
      const span = years[years.length - 1] - years[0];
      if (span > 0 && span < 25) {
        yearsOfExperience = Math.min(12, Math.max(1.5, span));
      }
    }
  }

  // 6. Extract Current Company & Role
  let currentCompany = null;
  
  // Check for "at <Company>" or "<Role> - <Company>" patterns first
  const companyRolePatterns = [
    /(?:software\s+engineer|developer|intern|engineer|lead|architect)\s*[-–—|@]\s*([a-zA-Z0-9\s&.]+?)(?:,|\s+Remote|\s+Jul|\s+Jan|\s+Feb|\s+Mar|\s+Apr|\s+May|\s+Jun|\s+Aug|\s+Sep|\s+Oct|\s+Nov|\s+Dec|\d{4}|$)/i,
    /(?:at|@)\s+([A-Z][a-zA-Z0-9&.\s]{2,25})/
  ];
  for (const pattern of companyRolePatterns) {
    const match = text.match(pattern);
    if (match && match[1] && match[1].trim().length > 2) {
      currentCompany = match[1].trim().replace(/\s+(Remote|Hybrid|Onsite|Full-time|Contract)$/i, "");
      break;
    }
  }

  if (!currentCompany) {
    for (const comp of KNOWN_COMPANIES) {
      // Word boundary match to prevent "Razorpay" mentioned as project payment gateway matching as employer
      const compRegex = new RegExp(`(?:at|employer|experience|company)\\s+${comp}\\b|\\b${comp}\\b`, "i");
      if (compRegex.test(text)) {
        currentCompany = comp;
        break;
      }
    }
  }
  if (!currentCompany) {
    currentCompany = "Independent / Stealth";
  }

  let currentRole = "Software Engineer";
  const roleKeywords = [
    "Founding Software Engineering Intern", "Founding Engineer", "Lead Product Designer",
    "Senior Full-Stack Engineer", "Staff AI / ML Engineer", "Staff Software Engineer",
    "Frontend Development Intern", "Software Engineering Intern", "DevOps Engineer",
    "Cloud Architect", "Product Manager", "Backend Engineer", "Frontend Engineer",
    "Data Scientist", "Software Engineer"
  ];
  for (const rk of roleKeywords) {
    if (lowerText.includes(rk.toLowerCase())) {
      currentRole = rk;
      break;
    }
  }

  // 7. Extract Location
  let location = "India";
  const explicitLocMatch = text.match(/([A-Z][a-zA-Z\s]+,\s*[A-Z][a-zA-Z\s]+,\s*India)/i) ||
                           text.match(/([A-Z][a-zA-Z\s]+,\s*Uttarakhand|\s*Karnataka|\s*Maharashtra|\s*Telangana|\s*Delhi|\s*Tamil Nadu)/i);
  if (explicitLocMatch) {
    location = explicitLocMatch[0].trim();
  } else {
    const locations = [
      "Roorkee, Uttarakhand", "Bengaluru, Karnataka", "Mumbai, Maharashtra", "Hyderabad, Telangana",
      "Gurugram, Haryana", "Pune, Maharashtra", "Chennai, Tamil Nadu", "Delhi NCR", "Noida, Uttar Pradesh"
    ];
    for (const loc of locations) {
      const city = loc.split(",")[0].toLowerCase();
      if (lowerText.includes(city)) {
        location = loc;
        break;
      }
    }
  }

  // 8. Extract Education
  const education = [];
  const collegeMatch = text.match(/([A-Z][a-zA-Z\s&]+(?:University|Institute|College)[a-zA-Z\s,]*)/i);
  const degreeMatch = text.match(/(B\.Tech|B\.E\.|M\.Tech|M\.E\.|BCA|MCA|B\.Sc|M\.Sc)[a-zA-Z\s&()]+/i);
  
  if (collegeMatch || degreeMatch) {
    education.push({
      degree: degreeMatch ? degreeMatch[0].trim() : "B.Tech in Computer Science & Engineering",
      institution: collegeMatch ? collegeMatch[0].trim().replace(/\n/g, " ") : "University Institute",
      year: text.match(/\b(20\d\d\s*[-–—]\s*(?:20\d\d|Present))\b/i)?.[0] || "2023 - 2027",
    });
  } else if (lowerText.includes("iit") || lowerText.includes("indian institute of technology")) {
    education.push({
      degree: "B.Tech / M.Tech in Computer Science",
      institution: "Indian Institute of Technology (IIT)",
      year: "2016 - 2020",
    });
  } else if (lowerText.includes("nit") || lowerText.includes("national institute of technology")) {
    education.push({
      degree: "B.Tech in Computer Science",
      institution: "National Institute of Technology (NIT)",
      year: "2017 - 2021",
    });
  } else if (lowerText.includes("bits") || lowerText.includes("pilani")) {
    education.push({
      degree: "B.E. in Computer Science",
      institution: "BITS Pilani",
      year: "2016 - 2020",
    });
  } else {
    education.push({
      degree: "Bachelor of Engineering (B.E. / B.Tech)",
      institution: "State Technological University",
      year: "2017 - 2021",
    });
  }

  // 9. Summary
  const summary = lines.slice(1, 4).join(" ") ||
    `${currentRole} with ${yearsOfExperience} years of experience specializing in ${skills.slice(0, 4).join(", ")}. Proven track record delivering production systems.`;

  return {
    name,
    email,
    phone,
    location,
    currentRole,
    currentCompany,
    yearsOfExperience,
    skills,
    education,
    summary,
    rawText: text.slice(0, 10000),
  };
}

