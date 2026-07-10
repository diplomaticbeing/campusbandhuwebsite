export type Stream = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  related: string[]; // courses
  duration: string;
  avgFees: string;
  careers: string[];
};

export const streams: Stream[] = [
  {
    id: "engineering",
    name: "Engineering",
    emoji: "⚙️",
    description: "Design, build, and innovate across software, hardware, and systems that power the modern world.",
    related: ["B.Tech", "M.Tech"],
    duration: "4 years",
    avgFees: "₹2L – ₹5L / yr",
    careers: ["Software Engineer", "Data Scientist", "Product Manager", "Hardware Designer"],
  },
  {
    id: "management",
    name: "Management",
    emoji: "📊",
    description: "Lead organizations, build strategies, and drive growth across industries.",
    related: ["MBA", "BBA"],
    duration: "1 – 3 years",
    avgFees: "₹4L – ₹25L total",
    careers: ["Consultant", "Investment Banker", "Marketing Lead", "Founder"],
  },
  {
    id: "medical",
    name: "Medical",
    emoji: "🩺",
    description: "Train to heal, research, and care for communities through clinical and biomedical sciences.",
    related: ["MBBS", "B.Sc"],
    duration: "5.5 years",
    avgFees: "₹10K – ₹15L / yr",
    careers: ["Doctor", "Surgeon", "Researcher", "Public Health Lead"],
  },
  {
    id: "law",
    name: "Law",
    emoji: "⚖️",
    description: "Master legal systems, advocacy, and policy across corporate, criminal, and constitutional fields.",
    related: ["Law", "BA"],
    duration: "3 – 5 years",
    avgFees: "₹50K – ₹3L / yr",
    careers: ["Litigator", "Corporate Counsel", "Policy Analyst", "Judge"],
  },
  {
    id: "design",
    name: "Design",
    emoji: "🎨",
    description: "Shape products, experiences and visuals with craft, empathy and creativity.",
    related: ["Design", "BA"],
    duration: "4 years",
    avgFees: "₹2L – ₹4L / yr",
    careers: ["UX Designer", "Industrial Designer", "Brand Designer", "Creative Director"],
  },
  {
    id: "arts",
    name: "Arts & Humanities",
    emoji: "📚",
    description: "Explore literature, philosophy, history and the social sciences that frame human thought.",
    related: ["BA", "B.Com"],
    duration: "3 years",
    avgFees: "₹10K – ₹1L / yr",
    careers: ["Writer", "Diplomat", "Educator", "Researcher"],
  },
  {
    id: "science",
    name: "Pure Sciences",
    emoji: "🔬",
    description: "Pursue physics, chemistry, biology and mathematics — the foundations of discovery.",
    related: ["B.Sc", "M.Tech"],
    duration: "3 – 5 years",
    avgFees: "₹15K – ₹1L / yr",
    careers: ["Scientist", "Data Analyst", "Lab Researcher", "Educator"],
  },
  {
    id: "commerce",
    name: "Commerce",
    emoji: "💼",
    description: "Numbers, finance, accounting and economics — the engines of business.",
    related: ["B.Com", "BBA", "MBA"],
    duration: "3 years",
    avgFees: "₹15K – ₹2L / yr",
    careers: ["CA", "Analyst", "Banker", "Entrepreneur"],
  },
];

export type Scholarship = {
  id: string;
  title: string;
  provider: string;
  amount: string;
  level: "UG" | "PG" | "Both";
  category: "Merit" | "Need" | "Minority" | "Sports" | "Women";
  deadline: string;
  eligibility: string;
  coverImageUrl?: string;
};

export const scholarships: Scholarship[] = [
  {
    id: "inspire",
    title: "INSPIRE Scholarship",
    provider: "Govt. of India (DST)",
    amount: "₹80,000 / year",
    level: "UG",
    category: "Merit",
    deadline: "31 Dec 2025",
    eligibility: "Top 1% in 12th boards opting for natural sciences.",
  },
  {
    id: "kvpy",
    title: "KVPY Fellowship",
    provider: "IISc / DST",
    amount: "₹5,000 – ₹7,000 / month",
    level: "UG",
    category: "Merit",
    deadline: "15 Sep 2025",
    eligibility: "Students passionate about pure science research.",
  },
  {
    id: "post-matric",
    title: "Post-Matric Scholarship",
    provider: "Ministry of Social Justice",
    amount: "Tuition + ₹1,200/mo",
    level: "Both",
    category: "Need",
    deadline: "Rolling",
    eligibility: "SC/ST/OBC students from low-income families.",
  },
  {
    id: "pragati",
    title: "AICTE Pragati Scholarship",
    provider: "AICTE",
    amount: "₹50,000 / year",
    level: "UG",
    category: "Women",
    deadline: "30 Oct 2025",
    eligibility: "Girl students in technical education.",
  },
  {
    id: "maulana",
    title: "Maulana Azad Fellowship",
    provider: "UGC",
    amount: "₹31,000 / month",
    level: "PG",
    category: "Minority",
    deadline: "31 Mar 2026",
    eligibility: "Minority community students pursuing M.Phil/PhD.",
  },
  {
    id: "khelo",
    title: "Khelo India Scholarship",
    provider: "Ministry of Sports",
    amount: "₹6.28 L / year",
    level: "Both",
    category: "Sports",
    deadline: "Annual",
    eligibility: "Selected athletes under Khelo India scheme.",
  },
  {
    id: "tata",
    title: "Tata Trusts Scholarship",
    provider: "Tata Trusts",
    amount: "Up to ₹2 L / year",
    level: "UG",
    category: "Need",
    deadline: "15 Aug 2025",
    eligibility: "Bright students from underprivileged backgrounds.",
  },
  {
    id: "reliance",
    title: "Reliance Foundation Scholarship",
    provider: "Reliance Foundation",
    amount: "Up to ₹6 L total",
    level: "UG",
    category: "Merit",
    deadline: "20 Nov 2025",
    eligibility: "Top performers across UG disciplines.",
  },
];

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  category: "Admissions" | "Career" | "Exams" | "Life";
  readTime: string;
  date: string;
  author: string;
  emoji: string;
};

export const posts: Post[] = [
  {
    slug: "how-to-pick-the-right-college",
    title: "How to pick the right college (without the stress)",
    excerpt: "A simple framework based on outcomes, fit, and finances — not just rankings.",
    body: [
      "Choosing a college feels enormous, but it really comes down to three honest questions: what do you want to learn, who do you want to learn with, and what can your family sustainably afford?",
      "Start with outcomes. Look beyond average packages and ask: what do graduates actually do five years out? Browse alumni on LinkedIn — the patterns are revealing.",
      "Then evaluate fit. Visit if you can. Sit in a class. Eat in the canteen. The vibe matters more than glossy brochures.",
      "Finally, do the finance math early. Total cost of attendance over the full programme — not first-year fees — should drive shortlisting.",
    ],
    category: "Admissions",
    readTime: "5 min",
    date: "Mar 12, 2026",
    author: "Aanya Sharma",
    emoji: "🎯",
  },
  {
    slug: "engineering-vs-management",
    title: "Engineering vs Management — which path fits you?",
    excerpt: "A frank comparison of skills, lifestyle, and long-term trajectory.",
    body: [
      "Engineering rewards depth — years of building, debugging, shipping. Management rewards breadth — coordinating people, capital, and strategy.",
      "Both can lead to great careers. The question is what energises you. If breaking down a hard problem alone for hours sounds fun, engineering is a great fit.",
      "If you'd rather rally a team to solve an ambiguous business question, management plays to your strengths.",
    ],
    category: "Career",
    readTime: "6 min",
    date: "Feb 20, 2026",
    author: "Rohan Mehta",
    emoji: "🛣️",
  },
  {
    slug: "ace-your-entrance-exam",
    title: "Ace your entrance exam: a 90-day plan",
    excerpt: "Structured weekly milestones to peak on test day.",
    body: [
      "Most aspirants over-study and under-revise. A good 90-day plan flips that ratio.",
      "Days 1–30: build conceptual foundations across all sections.",
      "Days 31–60: full-length tests every weekend, deep error analysis on weekdays.",
      "Days 61–90: simulate exam-day conditions, taper effort in the final week.",
    ],
    category: "Exams",
    readTime: "8 min",
    date: "Jan 30, 2026",
    author: "Nikhil Rao",
    emoji: "📝",
  },
  {
    slug: "first-year-survival-guide",
    title: "First-year survival guide for hostel life",
    excerpt: "Friends, food, finances — what they don't tell you in the brochure.",
    body: [
      "The first month is overwhelming. Say yes to everything socially — narrow down later.",
      "Find one mentor in a senior batch and one peer who pushes you academically.",
      "Track expenses weekly. Hostel life eats more cash than freshers expect.",
    ],
    category: "Life",
    readTime: "4 min",
    date: "Jan 8, 2026",
    author: "Priya Iyer",
    emoji: "🛏️",
  },
  {
    slug: "scholarships-you-might-be-missing",
    title: "5 scholarships students often forget to apply for",
    excerpt: "Free money is real — if you know where to look.",
    body: [
      "Beyond the famous ones, dozens of state-level and corporate scholarships go under-applied each year.",
      "Maintain a single tracker with deadlines, documents, and word counts. Reuse essays across applications with smart edits.",
      "Apply broadly — even partial awards add up.",
    ],
    category: "Admissions",
    readTime: "5 min",
    date: "Dec 15, 2025",
    author: "Aanya Sharma",
    emoji: "💰",
  },
  {
    slug: "internship-or-research",
    title: "Internship or research: how to choose in your sophomore year",
    excerpt: "The trade-off nobody explains clearly.",
    body: [
      "Internships build a resume; research builds a thesis. Both are valuable.",
      "If you might apply for grad school, prioritise one strong research stint early.",
      "If industry is the goal, an internship at a target company de-risks placements.",
    ],
    category: "Career",
    readTime: "6 min",
    date: "Nov 28, 2025",
    author: "Rohan Mehta",
    emoji: "🔬",
  },
];
