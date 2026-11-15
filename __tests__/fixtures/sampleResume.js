/**
 * Synthetic resume fixtures for unit and integration testing.
 * These are realistic but entirely fictitious candidate profiles.
 */

export const SENIOR_ENGINEER_RESUME_TEXT = `
Arjun Sharma
Senior Software Engineer
Email: arjun.sharma@gmail.com
Phone: 9845211983
Location: Bangalore, Karnataka

PROFESSIONAL SUMMARY
Senior Software Engineer with 7 years of experience building distributed systems and cloud-native applications. Expertise in React, Node.js, TypeScript, AWS, and PostgreSQL. Led engineering teams at mid-size product startups.

SKILLS
React, Node.js, TypeScript, JavaScript, PostgreSQL, AWS, Docker, Kubernetes, Redis, System Design, REST APIs, GraphQL, CI/CD Pipelines, Terraform

WORK EXPERIENCE
Senior Software Engineer — Razorpay (Jan 2021 - Present)
- Architected and owned payment gateway microservices processing 2M+ daily transactions
- Reduced API latency by 40% through Redis caching and query optimization
- Led migration from monolith to 12 microservices with zero downtime
- Mentored 4 junior engineers; introduced test coverage from 20% to 85%

Software Engineer — Swiggy (Jun 2018 - Dec 2020)
- Built order tracking real-time WebSocket service serving 500K concurrent connections
- Designed database schema for 50M+ order records using PostgreSQL partitioning
- Implemented CI/CD pipelines using GitHub Actions and Docker

EDUCATION
B.Tech Computer Science — NIT Trichy, 2018 (CGPA: 8.9)

PROJECTS
Distributed Rate Limiter
- Built a Redis-backed distributed rate limiter library used by 3 internal teams
- Tech: Node.js, Redis, Lua scripting

CERTIFICATIONS
AWS Solutions Architect Associate, 2022
`;

export const JUNIOR_ENGINEER_RESUME_TEXT = `
Priya Nair
Frontend Developer
priya.nair@outlook.com
+91 98761 23456
Pune, Maharashtra

Summary: Enthusiastic frontend developer with 2 years of experience in building responsive web applications with React and Tailwind CSS.

Technical Skills: React, JavaScript, HTML, CSS, Tailwind CSS, Git, Figma, REST APIs

Experience:
Frontend Developer — Infosys (Aug 2022 - Present)
- Developed 15+ responsive UI components in React for enterprise dashboard product
- Collaborated with UX team using Figma for design handoffs
- Participated in code reviews and performance optimization sessions

Intern — TCS (Jan 2022 - Jul 2022)
- Built a leave management module in Angular
- Wrote unit tests using Jasmine

Education:
B.E. Computer Engineering — Pune University, 2022 (68%)

Skills: React, Tailwind CSS, JavaScript, HTML5, CSS3, Figma, Git
`;

export const MALFORMED_RESUME_TEXT = `
This is a document with no clear structure.
Just some random text that might appear in a corrupted PDF.
No name, no email, no phone, no skills mentioned explicitly.
Maybe some words: programming, software, computer.
`;

export const EMPTY_RESUME_TEXT = "";

export const SAMPLE_JOB = {
  id: "job-test-001",
  title: "Senior Full-Stack Engineer",
  department: "Engineering",
  requiredSkills: ["React", "Node.js", "PostgreSQL", "AWS", "TypeScript"],
  optionalSkills: ["Kubernetes", "Redis", "GraphQL"],
  experienceMin: 5,
  experienceMax: 10,
  education: "B.Tech or B.E. in Computer Science or related field",
  location: "Bangalore",
  workplaceType: "Hybrid",
  description: "We are looking for a Senior Full-Stack Engineer to build scalable products.",
};

export const SAMPLE_CANDIDATE = {
  id: "cand-test-001",
  name: "Arjun Sharma",
  email: "arjun.sharma@gmail.com",
  phone: "+91 98452 11983",
  location: "Bangalore, Karnataka",
  skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "AWS", "Docker", "Kubernetes", "Redis"],
  yearsOfExperience: 7,
  currentRole: "Senior Software Engineer",
  currentCompany: "Razorpay",
  education: [{ degree: "B.Tech Computer Science", institution: "NIT Trichy", year: "2018" }],
  experience: [
    {
      company: "Razorpay",
      role: "Senior Software Engineer",
      period: "Jan 2021 - Present",
      highlights: ["Architected payment gateway microservices", "Led migration from monolith to microservices"],
    },
  ],
  summary: "Senior Software Engineer with 7 years of experience in distributed systems and cloud-native applications.",
};
