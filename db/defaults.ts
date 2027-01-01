import type { SpecEntry } from './schema'

export interface PublicProfile {
  firstName: string
  lastName: string
  tagline: string
  portfolioVersion: string
  availabilityLabel: string
  isAvailable: boolean
  heroStatement: string
  location: string
  coordinates: string
  study: string
  college: string
  currentRole: string
  bioPrimary: string
  bioSecondary: string
  marginNote: string
  specs: SpecEntry[]
  beyondQuote: string
  beyondJourney: string
  beyondExploring: string
  email: string
  phone: string
  cityLabel: string
}

export interface PublicSocialLink {
  id: string
  displayCode: string
  title: string
  handle: string
  url: string
}

export interface PublicProject {
  id: string
  slug: string
  name: string
  subtitle: string
  category: string
  year: string
  status: string
  role: string
  context: string
  accent: string
  image: string | null
  galleryImages: string[]
  shortDesc: string
  fullDesc: string
  tech: string[]
  highlights: string[]
  github: string | null
  live: string | null
  note: string | null
  featured: boolean
  displayOrder: number
}

export interface PublicSkill {
  id: string
  code: string
  name: string
  level: string
  group: string
  description: string
}

export interface PublicExperience {
  id: string
  role: string
  organization: string
  duration: string
  description: string
  contributions: string[]
  skills: string[]
}

export interface PublicHackathon {
  id: string
  name: string
  project: string
  description: string
  date: string
  link: string | null
}

export interface PublicAchievement {
  id: string
  title: string
  recognition: string
  description: string
  date: string
  link: string | null
  image: string | null
}

export interface PublicCertification {
  id: string
  title: string
  issuer: string
  date: string
  description: string
  image: string | null
  link: string | null
}

export interface PublicBeyondData {
  about: string
  hobbies: string[]
  journey: string
  exploring: string
}

export interface PublicPortfolioPayload {
  source: 'database' | 'fallback'
  profile: PublicProfile
  socials: PublicSocialLink[]
  projects: PublicProject[]
  skills: PublicSkill[]
  experience: PublicExperience[]
  hackathons: PublicHackathon[]
  achievements: PublicAchievement[]
  certifications: PublicCertification[]
  beyond: PublicBeyondData
}

export const DEFAULT_PROFILE: PublicProfile = {
  firstName: 'Siddhi',
  lastName: 'Vinayak',
  tagline: 'CSE Student · Full-Stack Developer · Blockchain Explorer',
  portfolioVersion: 'Portfolio Index 2026–27 · Ver. 03',
  availabilityLabel: 'Open to internships & collaborations',
  isAvailable: true,
  heroStatement:
    'Computer Science Engineering student at BMSIT&M building full-stack web apps, real-time hackathon platforms, and smart-contract systems — from database design to clean interfaces.',
  location: 'Bengaluru, Karnataka',
  coordinates: '12.97° N, 77.59° E',
  study: "B.Tech CSE '29",
  college: 'BMSIT&M',
  currentRole: 'PALS Tech · IEEE CIS',
  bioPrimary:
    "I'm a Computer Science and Engineering student at BMS Institute of Technology and Management, Bengaluru, focused on full-stack web development, backend architecture, and practical software engineering.",
  bioSecondary:
    'I build systems that solve real problems — real-time jury evaluation platforms for hackathons, blockchain document verification, alumni networking with live messaging, and full-stack coordination apps.',
  marginNote:
    'Clean engineering matters more than just shipping fast — obsessed with how systems think and how interfaces feel.',
  specs: [
    { label: 'Location', value: 'Bengaluru, Karnataka' },
    { label: 'Degree', value: 'B.Tech CSE · BMSIT&M · 2025–2029' },
    { label: 'Focus', value: 'Full-Stack · Backend · Blockchain / Web3' },
    { label: 'Languages', value: 'English · Hindi · Spanish' },
    { label: 'Certification', value: 'AI Workshop · Apr 2026 (CertoMeter)' },
    { label: 'Communities', value: 'PALS BMSIT Technical Team · IEEE CIS (VOLCOM)' },
    { label: 'Open to', value: 'SWE Internships · Full-Stack Collabs' },
  ],
  beyondQuote:
    'Outside of code, I recharge with running, photography, design, and creative projects — balancing structured backend logic with curiosity about people, visuals, and movement.',
  beyondJourney:
    'Deepening my foundations in Data Structures & Algorithms (C++), backend architecture, PostgreSQL & ORM design, and EVM smart contracts with Solidity & Hardhat.',
  beyondExploring: 'Backend Architecture · DSA in C++ · Solidity & Web3 · System Design',
  email: 'siddhiv171@gmail.com',
  phone: '+91 8809646485',
  cityLabel: 'Bengaluru, India',
}

export const DEFAULT_SOCIALS: PublicSocialLink[] = [
  {
    id: '01',
    displayCode: '01',
    title: 'LinkedIn',
    handle: 'in/siddhi-vinayak-86784a386',
    url: 'https://www.linkedin.com/in/siddhi-vinayak-86784a386/',
  },
  {
    id: '02',
    displayCode: '02',
    title: 'GitHub',
    handle: 'github.com/vinayaksiddhi',
    url: 'https://github.com/vinayaksiddhi',
  },
  {
    id: '03',
    displayCode: '03',
    title: 'Instagram',
    handle: '@siddhi.vinayakk',
    url: 'https://www.instagram.com/siddhi.vinayakk/',
  },
]

export function getFallbackPortfolioData(): PublicPortfolioPayload {
  return {
    source: 'fallback',
    profile: DEFAULT_PROFILE,
    socials: DEFAULT_SOCIALS,
    projects: [],
    skills: [],
    experience: [],
    hackathons: [],
    achievements: [],
    certifications: [],
    beyond: {
      about: DEFAULT_PROFILE.beyondQuote,
      hobbies: [],
      journey: DEFAULT_PROFILE.beyondJourney,
      exploring: DEFAULT_PROFILE.beyondExploring,
    },
  }
}
