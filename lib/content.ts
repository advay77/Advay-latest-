// Every piece of text on the site lives here, so updating the portfolio means
// editing this one file. Anything in [square brackets] is a placeholder still
// waiting for real information — search for "[" to find them all.

export const profile = {
  name: 'Advay Anand',
  first: 'Advay',
  last: 'Anand',
  email: 'advayanand87@gmail.com',
  resume: '[YOUR RESUME LINK]',
  roles: ['AI agents', 'full-stack apps', 'ML features', 'hackathon winners', 'things that ship'],
  statement:
    'Not just a developer — a system that evolves with every bug fixed. Hackathon winner, freelancer, community builder, and currently an AI/ML engineer at Vanna Protocol.',
  quote: "Code like there's no tomorrow. Debug like you built the Matrix.",
};

export const socials = [
  { label: 'GitHub', short: 'github/advay77', href: 'https://github.com/advay77' },
  { label: 'LinkedIn', short: 'linkedin', href: 'https://linkedin.com/in/advay-anand-a89024277' },
  { label: 'X', short: 'x.com', href: 'https://x.com/AnandAdvay91289' },
  { label: 'Instagram', short: 'instagram', href: 'https://instagram.com/advay_anand_7' },
  { label: 'LeetCode', short: 'leetcode/Advay87', href: 'https://leetcode.com/u/Advay87/' },
];

export const stats = [
  { label: 'Hackathons', value: 5, suffix: '+' },
  { label: 'Internships', value: 3, suffix: '' },
  { label: 'Freelance projects', value: 10, suffix: '+' },
  { label: 'Community reach', value: 500, suffix: '+' },
];

export const focus = [
  {
    title: ['Full', 'stack'],
    desc: 'Next.js and React front ends on Node, Express, MongoDB and Postgres — from first commit to a live deploy on Vercel or AWS.',
  },
  {
    title: ['AI', 'integration'],
    desc: 'Voice, agents and LLM pipelines wired into real products — Whisper, ElevenLabs, OpenRouter and multi-agent orchestration.',
  },
  {
    title: ['ML', 'models'],
    desc: 'Models that do a job inside an app, like the personality analysis behind Neura-Twin.',
  },
];

export type Project = { name: string; ini: string; tag: string; desc: string; stack: string; url: string };

export const projects: Project[] = [
  { name: 'InterviewX', ini: 'IX', tag: 'AI · Recruiting', desc: 'Recruiting AI that interviews in place of HR.', stack: 'Next.js · Express · Supabase · Whisper', url: 'https://interviewx-sooty.vercel.app/' },
  { name: 'Orion v2', ini: 'OR', tag: 'AI · Agents', desc: 'Multi-agent orchestration console.', stack: 'Agent orchestrator · OpenRouter · Monaco', url: 'https://orion-v2-liart.vercel.app/' },
  { name: 'Neura-Twin', ini: 'NT', tag: 'AI · Voice', desc: 'Personal AI with personality analysis.', stack: 'Next.js · Node · MongoDB · ElevenLabs', url: 'https://neura-twin-2-0.vercel.app/' },
  { name: 'Locofy', ini: 'LO', tag: 'Real-time · Transit', desc: 'Real-time GPS tracking + face ticketing.', stack: 'Next.js · Express · MongoDB', url: 'https://train-guard.vercel.app/' },
  { name: 'Bio-Pay', ini: 'BP', tag: 'IoT · Fintech', desc: 'Biometric-based UPI alternative.', stack: 'IoT · Next.js · Node', url: 'https://bio-pay-connect.vercel.app/' },
  { name: 'Cursed-Code', ini: 'CC', tag: 'Platform · Events', desc: 'CTF & hackathon hosting platform.', stack: 'React · Game APIs', url: 'https://capture-the-flag-kappa.vercel.app/' },
];

export type Client = {
  ini: string;
  industry: string;
  name: string;
  brief: string;
  url: string;
  tags?: string[];
  /** Set for clients outside India; shown as an "International · <country>" badge. */
  country?: string;
  /** One standout number, shown large on the card. */
  highlight?: { value: string; label: string };
  result?: string;
};

export const clients: Client[] = [
  {
    ini: 'AC',
    industry: 'Education · Counselling',
    name: 'Aatrye Counselling',
    brief: 'Website and enquiry flow for a NEET UG & PG admission counselling service in Delhi.',
    highlight: { value: '40+', label: 'queries received' },
    url: 'https://www.aatryecounselling.in/',
  },
  {
    ini: 'EP',
    industry: 'Warehousing · Logistics',
    name: 'Elite Prep Center',
    brief: 'Website for a US warehouse and prep centre.',
    country: 'USA',
    highlight: { value: '500+', label: 'orders handled' },
    url: 'https://eliteprepcenter.com/',
  },
  {
    ini: 'HS',
    industry: 'Healthcare',
    name: 'Healthcare Sustainability Network',
    brief: 'Platform for a healthcare sustainability network in the UAE.',
    country: 'UAE',
    highlight: { value: '1,000+', label: 'users on the platform' },
    url: 'https://healthcaresustainabilitynetwork.com/',
  },
  {
    ini: 'MR',
    industry: 'Electric vehicles',
    name: 'Mriga',
    brief: 'Website for an electric-scooter brand — three models, with an enquiry flow for buyers.',
    highlight: { value: '100+', label: 'enquiries already booked' },
    url: 'https://mriga-taupe.vercel.app/',
  },
];

export const clientStats = { delivered: '10+', industries: '4' };

export type Testimonial = {
  ini: string;
  quote: string;
  name: string;
  role: string;
  /** Set for clients outside India; shown as an "International · <country>" badge. */
  country?: string;
};

export const testimonials: Testimonial[] = [
  {
    ini: 'K',
    quote: 'Amazing experience working with Advay! He understood my requirements perfectly, communicated clearly, and delivered beyond expectations. His professionalism, support, and dedication made the entire process smooth and hassle-free. Highly recommended!',
    name: 'Kiran',
    role: 'Counsellor',
  },
  {
    ini: 'NJ',
    quote: 'Advay demonstrated excellent technical expertise and professionalism throughout the development of our website. His attention to detail, responsiveness, and ability to deliver exactly as envisioned made the entire collaboration seamless. We highly appreciate his work and look forward to a long-term association.',
    name: 'Dr. Nishant Jaiswal',
    role: 'Founder, Healthcare Sustainability Network',
    country: 'Dubai, UAE',
  },
];

// Newest first. `work` is an optional one-line summary shown under the role.
export const internships: { company: string; role: string; when: string; current: boolean; work?: string }[] = [
  {
    company: 'Vanna Protocol',
    role: 'AI/ML Engineer',
    when: 'Present',
    current: true,
    work: 'Building and shipping AI/ML features — LLM integrations, models and the pipelines behind them.',
  },
  { company: 'Vision-Mentix', role: 'SDE Intern', when: '2025', current: false },
  { company: 'Crensa', role: 'Frontend Engineer', when: '2025', current: false },
];

export const community = [
  { name: 'TechMasters', note: '500+ devs' },
  { name: 'GSA', note: 'Mentor & Tech Lead' },
  { name: '10+', note: 'freelance projects' },
];

export const hackathons = {
  winner: { event: 'Techsprint GDG', rank: '#1', label: 'Winner' },
  others: [
    { event: 'Sharda', top: '7' },
    { event: 'Yukti 1.0', top: '10' },
    { event: 'Hackemon', top: '20' },
  ],
  organised: '5X Hackathon',
};

export type Tool = { name: string; icon?: string; stroke?: string };

export const marqueeA = ['React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Supabase', 'Firebase', 'AWS', 'Vercel'];
export const marqueeB = ['Full Stack', 'AI Agents', 'ML Models', 'Hackathons', 'Freelance', 'Open Source'];

/** How a freelance project runs, shown in the Process section. Edit freely. */
export const processSteps = [
  { title: 'Discover', desc: 'A call to pin down the problem, who it is for and what launch day looks like.' },
  { title: 'Design', desc: 'Flows and screens you can click through before any code is written.' },
  { title: 'Build', desc: 'Regular builds on a live preview link, so you see progress as it happens.' },
  { title: 'Launch', desc: 'Deploy, domain and analytics, then a handover and fixes after go-live.' },
];

/** Choices on the contact form. */
export const contactTopics = ['Freelance project', 'Full-time role', 'Internship', 'Hackathon team', 'Something else'] as const;

/**
 * Journey chapters shown in the Showreel. Each chapter is one kind of moment and plays its photos in turn.
 * Photos live in public/reel; w and h are the file's pixel size, fy (optional) is where faces sit, 0 top to 1 bottom.
 * Photos are cropped to fill a 4:3 frame, so keep faces away from the edges.
 */
export type ReelPhoto = { src: string; w: number; h: number; fy?: number };
export const journey: { title: string; note: string; photos: ReelPhoto[] }[] = [
  {
    title: 'Hackathons',
    note: 'Lanyards, late nights and demos at sunrise, from IIT Delhi onwards.',
    photos: [
      { src: '/reel/hackathon-trail.jpg', w: 619, h: 1100, fy: 0.3 },
      { src: '/reel/iit-delhi.jpg', w: 1100, h: 825 },
      { src: '/reel/iit-crew.jpg', w: 1400, h: 1050 },
      { src: '/reel/friends.jpg', w: 1400, h: 788 },
      { src: '/reel/swag.jpg', w: 1400, h: 629 },
    ],
  },
  {
    title: 'Wins',
    note: 'Trophies and plaques, with a #1 at Techsprint GDG.',
    photos: [
      { src: '/reel/trophy.jpg', w: 733, h: 1100, fy: 0.38 },
      { src: '/reel/awards.jpg', w: 1400, h: 629 },
    ],
  },
  {
    title: 'Organizer',
    note: 'Lead organizer of Code for Bharat Season 2 with Tech Masters India.',
    photos: [
      { src: '/reel/code-for-bharat.jpg', w: 1100, h: 825 },
      { src: '/reel/judging.jpg', w: 1400, h: 933 },
      { src: '/reel/prizes.jpg', w: 1400, h: 629 },
    ],
  },
  {
    title: 'Mentor',
    note: 'Mentor at Hack for Green Bharat, and a day inside Microsoft.',
    photos: [
      { src: '/reel/hack-for-green.jpg', w: 494, h: 1100, fy: 0.5 },
      { src: '/reel/microsoft.jpg', w: 714, h: 628 },
    ],
  },
];
