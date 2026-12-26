export type FlavorMode = 'kernel' | 'cybersec' | 'asura' | 'fullstack' | 'spatial';

export interface ProjectLink {
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}

export interface ProjectMedia {
  src: string;
  type: 'image' | 'video';
  alt?: string;
  poster?: string;
}

export interface ProjectUnit {
  id: string;
  unitCode: string;
  title: string;
  subtitle?: string;
  status: 'DEPLOYED' | 'FINALIST' | 'ACTIVE' | 'STAGING';
  summary: string;
  metaNote?: string;
  tags: string[];
  links: ProjectLink[];
  media?: ProjectMedia;
}

export interface AffiliationItem {
  role: string;
  organization: string;
  period: string;
  code: string;
}

export interface MissionLogItem {
  id: string;
  title: string;
  context: string;
  detail: string;
  badge: string;
}

export const PROFILE = {
  name: 'Sridhar Sahu',
  handle: 'BlueSilverEmperor',
  degree: 'BTech in Information Science and Engineering',
  institution: 'Nitte Meenakshi Institute of Technology (NMIT), Bengaluru',
  expectedGraduation: 'Expected Graduation: 2029',
  phone: '8088053103',
  showPhonePublicly: false,
  githubUrl: 'https://github.com/BlueSilverEmperor',
  linkedinUrl: 'https://www.linkedin.com/in/sridhar-sahu-bluesilveremperor/',
  email: 'mailto:sridharsahu.nov07@gmail.com',
  emailLabel: 'sridharsahu.nov07@gmail.com',
  resumeUrl: '#resume-slot',
  oneLineIntro: '',
};

export const FLAVOR_META: Record<
  FlavorMode,
  {
    code: string;
    tabLabel: string;
    label: string;
    shortLabel: string;
    roleHeadline: string;
    tagline: string;
    telemetryTag: string;
    sectionTitle: string;
    unitBadgeLabel: string;
  }
> = {
  kernel: {
    code: 'PROTOCOL 01 // KERNEL & RESEARCH',
    tabLabel: '01 KERNEL',
    label: 'Kernel & Research',
    shortLabel: 'KERNEL-LAB',
    roleHeadline: 'Kernel Telemetry, SDR & Pure-C Systems Researcher',
    tagline:
      'eBPF container telemetry, 6G ISAC RF security prototypes, zero-overhead pure-C data structure engines, and COA hardware simulators.',
    telemetryTag: 'TRACK 01 // KERNEL + SDR + PURE-C',
    sectionTitle: 'KERNEL, HARDWARE & RESEARCH UNITS',
    unitBadgeLabel: '05 UNITS',
  },
  cybersec: {
    code: 'PROTOCOL 02 // CYBERSEC & OPS',
    tabLabel: '02 CYBERSEC',
    label: 'Cybersec & Ops',
    shortLabel: 'NETRUNNER-OPS',
    roleHeadline: 'Cybersecurity Researcher & Tactical Defense Architect',
    tagline:
      'Zero-trust P2P relays, containerized intrusion containment, Web3 EIP-712 transaction firewalls, and automated digital asset protection.',
    telemetryTag: 'TRACK 02 // DEFENSE + ZERO-TRUST + WEB3',
    sectionTitle: 'CYBERSEC & TACTICAL OPS UNITS',
    unitBadgeLabel: '05 UNITS',
  },
  asura: {
    code: 'PROTOCOL 03 // ASURA SYSTEMS',
    tabLabel: '03 ASURA',
    label: 'Asura Systems',
    shortLabel: 'ASURA-SYSTEMS',
    roleHeadline: 'Autonomous Cybernetic Architecture',
    tagline:
      'Modular command orchestration uniting Chaos reconnaissance, Citadel defense containment, and the Neural HUD telemetry bus.',
    telemetryTag: 'TRACK 03 // ORCHESTRATOR + RECON + DEFENSE + HUD',
    sectionTitle: 'ASURA SYSTEMS // ARCHITECTURE & SUBSYSTEMS',
    unitBadgeLabel: '04 SUBSYSTEMS',
  },
  fullstack: {
    code: 'PROTOCOL 04 // FULL-STACK DEV',
    tabLabel: '04 FULL-STACK',
    label: 'Full-Stack Dev',
    shortLabel: 'NEO-TOKYO-DEV',
    roleHeadline: 'Full-Stack Application & Systems Engineer',
    tagline:
      'Relational Django/HTMX marketplaces, FastAPI intelligence dashboards, Manifest V3 Chrome extensions, and local LLM desktop tooling.',
    telemetryTag: 'TRACK 04 // WEB + API + EXTENSION',
    sectionTitle: 'FULL-STACK & APPLICATION UNITS',
    unitBadgeLabel: '06 UNITS',
  },
  spatial: {
    code: 'PROTOCOL 05 // 3D & SIMULATION',
    tabLabel: '05 3D LAB',
    label: '3D & Simulation',
    shortLabel: 'SPATIAL-LAB',
    roleHeadline: '3D Spatial Systems & Digital Twin Engineer',
    tagline:
      'Interactive Three.js campus navigation, Blender-to-Unity pipelines, hard-surface mecha concepting, and predictive digital twin simulators.',
    telemetryTag: 'TRACK 05 // WEBGL + BLENDER + SIMULATION',
    sectionTitle: '3D, GAME DEV & SIMULATION UNITS',
    unitBadgeLabel: '04 DEPLOYED UNITS',
  },
};

export const TRACK_ORDER: FlavorMode[] = [
  'kernel',
  'cybersec',
  'asura',
  'fullstack',
  'spatial',
];

export interface PortfolioCounts {
  totalUnits: number;
  deployedUnits: number;
  activeUnits: number;
  stagingUnits: number;
  nonStagingUnits: number;
  trackCount: number;
  liveTrackCount: number;
  milestoneCount: number;
}

export const PROJECTS_BY_FLAVOR: Record<FlavorMode, ProjectUnit[]> = {
  kernel: [
    {
      id: 'srfp-ebpf',
      unitCode: 'UNIT-01',
      title: 'SRFP 2027 — eBPF CONTAINER TELEMETRY & CONTAINMENT',
      subtitle: 'Containerized Microservice Security Research',
      status: 'ACTIVE',
      summary:
        'Autonomous, low-latency intrusion detection and containment architecture for containerized microservices combining eBPF kernel-level telemetry, explainable anomaly detection via feature-attribution methods, and adversarial evasion testing.',
      tags: ['eBPF', 'Linux Kernel', 'Docker', 'Feature Attribution', 'Systems Research'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'spectral-aegis',
      unitCode: 'UNIT-02',
      title: 'SPECTRAL-AEGIS (6G ISAC)',
      subtitle: 'ADALM-Pluto SDR Physical-Layer Security',
      status: 'DEPLOYED',
      summary:
        'AI-native 6G Integrated Sensing and Communication (ISAC) physical-layer security prototype built with ADALM-Pluto Software Defined Radio, signal fingerprinting, and adaptive defense agents.',
      tags: ['ADALM-Pluto SDR', '6G ISAC', 'RF Security', 'Python'],
      links: [
        {
          label: 'Live App',
          href: 'https://spec-aegis-6g.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/spec-aegis-6g',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'dual-engine-library',
      unitCode: 'UNIT-03',
      title: 'DUAL-ENGINE LIBRARY INVENTORY & DUE-DATE TRACKER',
      subtitle: 'dual-engine-library // Role: p4',
      status: 'DEPLOYED',
      summary:
        'Zero-overhead pure-C controller and integration engine (Role p4) combining BST catalog indexing with Min-Heap priority queues for real-time due-date tracking and an interactive flow visualizer.',
      tags: ['C', 'BST & Min-Heap', 'Data Structures', 'Flow Visualizer'],
      links: [
        {
          label: 'Live App',
          href: 'https://dual-engine-library.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/dual-engine-library',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'toll-plaza-c',
      unitCode: 'UNIT-04',
      title: 'TOLL PLAZA MANAGEMENT SYSTEM',
      subtitle: 'Pure-C Circular Queue & Raylib GUI',
      status: 'DEPLOYED',
      summary:
        'Deterministic pure-C traffic lane and toll queue simulation powered by circular queues and a real-time Raylib desktop interface.',
      tags: ['C', 'Circular Queue', 'Raylib', 'Systems'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'silicontree-coa',
      unitCode: 'UNIT-05',
      title: 'SILICONTREE COA & HARDWARE SECURITY SIMULATOR',
      subtitle: 'Processor Pipeline & Memory Hierarchy Lab',
      status: 'ACTIVE',
      summary:
        'Interactive Computer Organization & Architecture (COA) and hardware security visual simulation suite modeling processor pipelines and memory hierarchies.',
      tags: ['Python', 'Flask', 'Computer Architecture', 'Hardware Security'],
      links: [
        {
          label: 'Live App',
          href: 'https://silicontree.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/SiliconTree',
          variant: 'secondary',
        },
      ],
    },
  ],
  cybersec: [
    {
      id: 'asura-citadel',
      unitCode: 'UNIT-01',
      title: 'ASURA & CITADEL SUITE',
      subtitle: 'Includes Citadel_CLI & Citadel Relay',
      status: 'DEPLOYED',
      summary:
        'Autonomous cybernetic terminal uniting offensive reconnaissance (Chaos) and defensive architecture (Citadel / Citadel_CLI), paired with Citadel Relay—a zero-trust hybrid P2P file transfer engine with Direct App-to-App TLS and Web QR Portal fallback.',
      tags: ['Python', 'Linux/iptables', 'Scapy', 'TLS', 'Flask', 'CustomTkinter'],
      links: [
        {
          label: 'Citadel-drivelink',
          href: 'https://drive.google.com/',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'aase',
      unitCode: 'UNIT-02',
      title: 'AUTONOMOUS AI SECURITY ENGINE (AASE)',
      subtitle: 'SPECTRE 24-Hour National Hackathon',
      status: 'FINALIST',
      summary:
        'Real-time containerized intrusion detection and automated firewall containment engine engineered for the SPECTRE 24-hour National Hackathon (Finalist at BMSITM).',
      tags: ['Python', 'Docker', 'iptables', 'SHAP', 'Streamlit'],
      links: [
        {
          label: 'Live App',
          href: 'https://specter-aegis.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/Specter-AEGIS',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'project-vero',
      unitCode: 'UNIT-03',
      title: 'PROJECT VERO (PRANA-V1)',
      subtitle: 'Web3 Transaction Firewall',
      status: 'ACTIVE',
      summary:
        'Web3 transaction firewall and clear-signing guard featuring EIP-712 IntentPolicy on-chain enforcement (VeroGuard.sol), out-of-band 4-word BIP-39 mobile QR verification, and EIP-7702 delegation protection.',
      tags: ['Solidity', 'EIP-712', 'Web3 Security', 'TypeScript'],
      links: [
        {
          label: 'Live App',
          href: 'https://prana-v1-tau.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/Prana-v1',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'wraith-dap',
      unitCode: 'UNIT-04',
      title: 'WRAITH ANTI-PIRACY ENGINE',
      subtitle: 'Solution Challenge 2026',
      status: 'DEPLOYED',
      summary:
        'Automated digital asset protection and sports media piracy detection engine built for Solution Challenge 2026 using perceptual hashing and real-time stream fingerprinting.',
      tags: ['Perceptual Hashing', 'Security Automation', 'Python', 'Computer Vision'],
      links: [
        {
          label: 'Live App',
          href: 'https://wraith-dap.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/Lag_Launch',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'secretvault',
      unitCode: 'UNIT-05',
      title: 'SECRETVAULT (AXION)',
      subtitle: 'Silicon Rush 3.0 · PES University',
      status: 'DEPLOYED',
      summary:
        'Encrypted document and file locker suite built during the Silicon Rush 3.0 24-hour hackathon at PES University.',
      tags: ['Cryptography', 'Security', 'Python', 'File Locker'],
      links: [
        {
          label: 'Live App',
          href: 'https://silicon-rush.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/Silicon-rush',
          variant: 'secondary',
        },
      ],
    },
  ],
  asura: [
    {
      id: 'asura-core-orchestrator',
      unitCode: 'ASURA-01',
      title: 'CORE ORCHESTRATOR [DUMMY SLOT]',
      subtitle: 'Staging Module // Command Routing',
      status: 'STAGING',
      summary:
        'Placeholder module for autonomous cybernetic command routing, unified terminal telemetry, and multi-subsystem orchestration.',
      tags: ['Architecture', 'Dummy Spec', 'Placeholder'],
      links: [],
    },
    {
      id: 'asura-chaos-recon',
      unitCode: 'ASURA-02',
      title: 'CHAOS RECON SUBSYSTEM [DUMMY SLOT]',
      subtitle: 'Staging Module // Surface Mapping',
      status: 'STAGING',
      summary:
        'Placeholder module for modular reconnaissance pipelines, automated surface mapping, and structured telemetry ingestion.',
      tags: ['Recon', 'CLI', 'Dummy Spec'],
      links: [],
    },
    {
      id: 'asura-citadel-matrix',
      unitCode: 'ASURA-03',
      title: 'CITADEL DEFENSE MATRIX [DUMMY SLOT]',
      subtitle: 'Staging Module // Active Containment',
      status: 'STAGING',
      summary:
        'Placeholder module for active containment policies, zero-trust relay nodes, and real-time anomaly response.',
      tags: ['Defense', 'Zero-Trust', 'Dummy Spec'],
      links: [],
    },
    {
      id: 'asura-neural-hud',
      unitCode: 'ASURA-04',
      title: 'NEURAL HUD & TELEMETRY BUS [DUMMY SLOT]',
      subtitle: 'Staging Module // Operator Bus',
      status: 'STAGING',
      summary:
        'Placeholder module for unified operator interface, local inference hooks, and encrypted event streaming.',
      tags: ['HUD', 'Telemetry', 'Dummy Spec'],
      links: [],
    },
  ],
  fullstack: [
    {
      id: 'campus-marketplace',
      unitCode: 'UNIT-01',
      title: 'CAMPUS MARKETPLACE',
      subtitle: 'Peer-to-Peer Student Platform',
      status: 'DEPLOYED',
      summary:
        'Full-stack peer-to-peer student marketplace with real-time listings, relational persistence, and S3 media storage.',
      metaNote:
        'Attribution: Backend architecture & database engineering by Sridhar Sahu; API integration, UI, and deployment assisted via Google Antigravity.',
      tags: ['Django', 'HTMX', 'Tailwind CSS', 'Supabase PostgreSQL', 'S3', 'Railway'],
      links: [
        {
          label: 'Live App',
          href: 'https://gdg1-campus-marketplace.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/gdg1',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'climaflow',
      unitCode: 'UNIT-02',
      title: 'CLIMAFLOW',
      subtitle: 'TechSprint Hackathon · Team CODESTORM',
      status: 'DEPLOYED',
      summary:
        'Air-intelligence dashboard and environmental routing tool engineered with Team CODESTORM for the TechSprint Hackathon.',
      tags: ['Python', 'Flask', 'Google Maps API', 'Telemetry'],
      links: [
        {
          label: 'Live App',
          href: 'https://climaflow-live.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/ClimaFlow',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'dayflow-hrms',
      unitCode: 'UNIT-03',
      title: 'DAYFLOW HRMS',
      subtitle: 'Odoo x NMIT Hackathon · Team Lead',
      status: 'DEPLOYED',
      summary:
        'Enterprise human-resource and attendance/payroll workflow platform built as Team Lead for the Odoo x NMIT Hackathon.',
      tags: ['Python', 'Flask', 'MySQL', 'Docker'],
      links: [
        {
          label: 'Live App',
          href: 'https://oodo-hrms.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/oodo',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'meet-debate-stage',
      unitCode: 'UNIT-04',
      title: 'MEET DEBATE STAGE (CHROME EXTENSION)',
      subtitle: 'Manifest V3 Google Meet HUD',
      status: 'DEPLOYED',
      summary:
        'Manifest V3 Chrome Extension injecting a glassmorphism debate HUD into Google Meet with custom debater avatars, offscreen canvas downscaling, audio-activity speaker detection, and speech stopwatch.',
      tags: ['TypeScript', 'Chrome MV3', 'Web Audio API', 'CSS Glassmorphism'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'sage-assistant',
      unitCode: 'UNIT-05',
      title: 'S.A.G.E.',
      subtitle: 'Local LLM Desktop Assistant',
      status: 'ACTIVE',
      summary:
        'Localized desktop assistant powered by local LLMs (Ollama) with modular voice/text automation and a responsive web interface.',
      tags: ['Python', 'FastAPI', 'Ollama', 'CustomTkinter'],
      links: [
        {
          label: 'Live App',
          href: 'https://heusk-sage.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/S.A.G.E',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'spare-parts-desk',
      unitCode: 'UNIT-06',
      title: 'THE SPARE PARTS DESK (NAVORA)',
      subtitle: 'Cypher 2026 Supply-Chain Engine',
      status: 'ACTIVE',
      summary:
        'Autonomous supply-chain copilot and inventory workflow engine built for Cypher 2026.',
      tags: ['Python', 'FastAPI', 'Supply Chain', 'Automation'],
      links: [
        {
          label: 'Live App',
          href: 'https://navora-taupe.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/navora',
          variant: 'secondary',
        },
      ],
    },
  ],
  spatial: [
    {
      id: 'campus-3d-nav',
      unitCode: 'UNIT-01',
      title: '3D CAMPUS NAVIGATION & FLOOR-PLAN PIPELINE',
      subtitle: 'NMIT Bengaluru Spatial Web App',
      status: 'DEPLOYED',
      summary:
        'Generalized interactive 3D campus navigation web application and Blender-to-Unity floor-plan modeling pipeline initially modeled on the NMIT Bengaluru campus.',
      tags: ['Three.js', 'Blender', 'Unity', 'WebGL', 'TypeScript'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'mecha-roster-3d',
      unitCode: 'UNIT-02',
      title: 'MECHA ROSTER & HARD-SURFACE CONCEPT PIPELINE',
      subtitle: 'Ashvault · Ravenshift · Carbanoia',
      status: 'ACTIVE',
      summary:
        'Futuristic mecha design roster and multi-angle orthographic turnaround workflows engineered for 3D modeling, rigging, and real-time game engines, alongside indie studio concepts (Ashvault, Ravenshift, Carbanoia).',
      tags: ['Blender', 'Hard-Surface 3D', 'Tripo3D', 'Game Design'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: '3d-bookshelf-hud',
      unitCode: 'UNIT-03',
      title: 'INTERACTIVE 3D BOOKSHELF & SPATIAL HUD',
      subtitle: 'Cyber-Obsidian WebGL Showcase',
      status: 'DEPLOYED',
      summary:
        'Interactive Three.js spatial portfolio showcase featuring real-time lighting, camera transitions, and modular cyber-obsidian project racks.',
      tags: ['Three.js', 'React', 'GLSL Shaders', 'Tailwind CSS'],
      links: [
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor',
          variant: 'secondary',
        },
      ],
    },
    {
      id: 'voltvigil-twin',
      unitCode: 'UNIT-04',
      title: 'VOLTVIGIL DIGITAL TWIN SIMULATOR',
      subtitle: 'EV Telemetry & Reliability Analyzer',
      status: 'ACTIVE',
      summary:
        'Interactive digital twin and predictive reliability analyzer modeling electric vehicle component degradation and telemetry curves.',
      tags: ['Python', 'Weibull Modeling', 'Simulation', 'Data Visualization'],
      links: [
        {
          label: 'Live App',
          href: 'https://voltvigil.vercel.app',
          variant: 'primary',
        },
        {
          label: 'GitHub Repo',
          href: 'https://github.com/BlueSilverEmperor/VoltVigil',
          variant: 'secondary',
        },
      ],
    },
  ],
};

export const AFFILIATIONS: AffiliationItem[] = [
  {
    code: 'AFF-01',
    role: 'Tech Member',
    organization: 'Google Developer Groups (GDG) NMIT',
    period: 'Active',
  },
  {
    code: 'AFF-02',
    role: 'Technical Team Member',
    organization: 'OSCode NMIT',
    period: 'Since Feb 2026',
  },
  {
    code: 'AFF-03',
    role: 'Tech Domain Member',
    organization: 'DataWiz Club, NMIT',
    period: '2026–2027',
  },
];

export const TOP_ACHIEVEMENT_IDS: string[] = [];

export const MISSION_LOGS: MissionLogItem[] = [
  {
    id: 'srfp-2027',
    title: 'SRFP 2027 Research Applicant',
    context: 'Kernel & Container Security',
    detail:
      'Autonomous, low-latency intrusion detection and containment for containerized microservices using eBPF kernel-level telemetry, explainable anomaly detection via feature-attribution methods, and adversarial evasion testing.',
    badge: 'RESEARCH',
  },
  {
    id: 'spectre-bmsitm',
    title: 'SPECTRE 24-Hour National Hackathon Finalist',
    context: 'BMSITM',
    detail: 'Engineered the Autonomous AI Security Engine (AASE).',
    badge: 'FINALIST',
  },
  {
    id: 'silicon-rush',
    title: 'Silicon Rush 3.0',
    context: 'IEEE CS, PES University',
    detail: 'Built SecretVault in a 24-hour sprint.',
    badge: '24H SPRINT',
  },
  {
    id: 'solution-challenge',
    title: 'Solution Challenge 2026',
    context: 'Google & Hack2skill',
    detail: 'Built project prototypes (Lag_Launch & Wraith).',
    badge: 'PROTOTYPES',
  },
  {
    id: 'cert-training',
    title: 'Cybersecurity Training & Cloud',
    context: 'Industrial & Cloud Cohort',
    detail:
      'Coincent Cyber Security & Ethical Hacking Industrial Training; Google Cloud Career Readiness & Skills Boost (6th Edition NMIT Cohort).',
    badge: 'CERTIFIED',
  },
];

export function getPortfolioCounts(): PortfolioCounts {
  const allProjects = Object.values(PROJECTS_BY_FLAVOR).flat();
  const deployedUnits = allProjects.filter(
    (p) => p.status === 'DEPLOYED' || p.status === 'FINALIST'
  ).length;
  const activeUnits = allProjects.filter((p) => p.status === 'ACTIVE').length;
  const stagingUnits = allProjects.filter((p) => p.status === 'STAGING').length;
  const nonStagingUnits = allProjects.length - stagingUnits;
  const liveTrackCount = TRACK_ORDER.filter((t) =>
    PROJECTS_BY_FLAVOR[t].some((p) => p.status !== 'STAGING')
  ).length;

  return {
    totalUnits: allProjects.length,
    deployedUnits,
    activeUnits,
    stagingUnits,
    nonStagingUnits,
    trackCount: TRACK_ORDER.length,
    liveTrackCount,
    milestoneCount: MISSION_LOGS.length,
  };
}

export type AsuraSubsystemStatus = 'BUILT' | 'IN PROGRESS' | 'PLANNED';

export interface AsuraSubsystemNode {
  id: string;
  code: string;
  title: string;
  role: string;
  status: AsuraSubsystemStatus;
  statusConfirmed?: boolean;
  purpose: string;
  tags: string[];
  linkHref?: string;
  linkLabel?: string;
  x: number;
  y: number;
  connections: string[];
}

// TODO: confirm true subsystem statuses (BUILT / IN PROGRESS / PLANNED) and links
export const ASURA_SYSTEM_NODES: AsuraSubsystemNode[] = [
  {
    id: 'asura-01',
    code: 'ASURA-01',
    title: 'Core Orchestrator',
    role: 'Command Routing & Dispatch',
    status: 'IN PROGRESS',
    purpose:
      'Routes operator commands, normalizes subsystem telemetry, and coordinates execution across recon, defense, and HUD layers.',
    tags: ['Python', 'Event Bus', 'CLI Routing'],
    x: 180,
    y: 90,
    connections: ['asura-02', 'asura-03', 'asura-04'],
  },
  {
    id: 'asura-02',
    code: 'ASURA-02',
    title: 'Chaos Recon Subsystem',
    role: 'Surface Mapping & Telemetry',
    status: 'IN PROGRESS',
    purpose:
      'Modular reconnaissance pipeline for automated surface mapping, service fingerprinting, and structured event ingestion.',
    tags: ['Scapy', 'Recon', 'Telemetry'],
    x: 540,
    y: 90,
    connections: ['asura-01', 'asura-03'],
  },
  {
    id: 'asura-03',
    code: 'ASURA-03',
    title: 'Citadel Defense Matrix',
    role: 'Containment & Zero-Trust Relay',
    status: 'BUILT',
    purpose:
      'Applies automated firewall containment rules and bridges encrypted P2P relay transfers via the Citadel suite.',
    tags: ['iptables', 'TLS', 'Zero-Trust'],
    linkHref: 'https://github.com/BlueSilverEmperor',
    linkLabel: 'Citadel Suite Repo',
    x: 180,
    y: 250,
    connections: ['asura-01', 'asura-02', 'asura-04'],
  },
  {
    id: 'asura-04',
    code: 'ASURA-04',
    title: 'Neural HUD & Telemetry Bus',
    role: 'Operator Interface Layer',
    status: 'BUILT',
    purpose:
      'Multimodal HUD interface streaming live subsystem states, alerts, and operator commands.',
    tags: ['HUD', 'Web UI', 'Streaming'],
    linkHref: 'https://asura-hud.vercel.app',
    linkLabel: 'Live HUD',
    x: 540,
    y: 250,
    connections: ['asura-01', 'asura-03'],
  },
];

// TODO: confirm Citadel relationship wording
export const ASURA_CITADEL_RELATION = {
  heading: 'CITADEL SUITE INTEGRATION (ASURA-03)',
  note: 'Citadel_CLI and Citadel Relay operate as the defensive and zero-trust transport arm linked to ASURA-03.',
  relatedUnits: [
    { label: 'Citadel_CLI', detail: 'Host containment & firewall policy enforcement' },
    { label: 'Citadel Relay', detail: 'Zero-trust hybrid P2P TLS file transfer' },
  ],
};

export interface FeaturedProjectItem {
  id: string;
  track: FlavorMode;
  title: string;
  problem: string;
  built: string;
  result: string;
  stack: string[];
  liveUrl?: string;
  sourceUrl: string;
  media?: ProjectMedia;
}

export const FEATURED_PROJECTS: FeaturedProjectItem[] = [
  {
    id: 'aase',
    track: 'cybersec',
    title: 'Autonomous AI Security Engine (AASE)',
    problem:
      'Containerized microservices need real-time intrusion detection and automated containment without opaque black-box rules.',
    built:
      'Containerized Python intrusion detection and automated iptables firewall containment engine with SHAP explainability and a Streamlit dashboard.',
    result: 'SPECTRE 24-Hour National Hackathon Finalist (BMSITM).',
    stack: ['Python', 'Docker', 'iptables', 'SHAP'],
    liveUrl: 'https://specter-aegis.vercel.app',
    sourceUrl: 'https://github.com/BlueSilverEmperor/Specter-AEGIS',
    media: {
      src: '/assets/featured/aase.png',
      type: 'image',
      alt: 'Autonomous AI Security Engine (AASE) live dashboard',
    },
  },
  {
    id: 'spectral-aegis',
    track: 'kernel',
    title: 'Spectral-Aegis (6G ISAC)',
    problem:
      '6G Integrated Sensing and Communication (ISAC) links are exposed to physical-layer RF spoofing and signal interference.',
    built:
      'ADALM-Pluto Software Defined Radio physical-layer security prototype in Python with RF signal fingerprinting and adaptive defense agents.',
    result: '',
    stack: ['ADALM-Pluto SDR', '6G ISAC', 'RF Security', 'Python'],
    liveUrl: 'https://spec-aegis-6g.vercel.app',
    sourceUrl: 'https://github.com/BlueSilverEmperor/spec-aegis-6g',
    media: {
      src: '/assets/featured/spectral-aegis.png',
      type: 'image',
      alt: 'Spectral-Aegis 6G ISAC live spectrum and sensing dashboard',
    },
  },
  {
    id: 'dayflow-hrms',
    track: 'fullstack',
    title: 'Dayflow HRMS',
    problem:
      'Engineering teams need unified attendance, payroll, and HR workflow tracking in one self-hostable application.',
    built:
      'Full-stack Flask and MySQL HR and payroll platform packaged with Docker, built as Team Lead for the Odoo × NMIT Hackathon.',
    result: '',
    stack: ['Python', 'Flask', 'MySQL', 'Docker'],
    liveUrl: 'https://oodo-hrms.vercel.app',
    sourceUrl: 'https://github.com/BlueSilverEmperor/oodo',
    media: {
      src: '/assets/featured/dayflow-hrms.png',
      type: 'image',
      alt: 'Dayflow HRMS live web application',
    },
  },
  {
    id: 'voltvigil-twin',
    track: 'spatial',
    title: 'VoltVigil Digital Twin Simulator',
    problem:
      'EV operators need visibility into component degradation and reliability curves before hardware failures occur.',
    built:
      'Interactive Python digital twin simulator modeling EV telemetry and Weibull reliability distributions.',
    result: '',
    stack: ['Python', 'Weibull Modeling', 'Simulation', 'Data Visualization'],
    liveUrl: 'https://voltvigil.vercel.app',
    sourceUrl: 'https://github.com/BlueSilverEmperor/VoltVigil',
    media: {
      src: '/assets/featured/voltvigil.png',
      type: 'image',
      alt: 'VoltVigil Digital Twin Simulator live dashboard',
    },
  },
];

export const PORTFOLIO_TODOS: string[] = [
  'Supply final hosted Resume PDF URL in PROFILE.resumeUrl (currently "#resume-slot").',
  'Supply one-line intro (who you are, what you build, role you want) in PROFILE.oneLineIntro.',
  'Supply verified real results/metrics for Spectral-Aegis, Dayflow HRMS, and VoltVigil in FEATURED_PROJECTS.',
  'Confirm top 1 or 2 achievements in TOP_ACHIEVEMENT_IDS to highlight in the Operator Dossier.',
  'Confirm Spectral-Aegis patent status and whether to display phone number publicly (PROFILE.showPhonePublicly).',
  'Supply final Citadel-drivelink URL in PROJECTS_BY_FLAVOR.cybersec (currently "https://drive.google.com/").',
  'Confirm true subsystem statuses (BUILT / IN PROGRESS / PLANNED) and Citadel relationship copy for ASURA-01..04.',
  'Supply optional live/demo URLs or media (screenshot/loop) for units currently linking only to GitHub.',
];
