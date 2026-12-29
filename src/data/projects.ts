// ──────────────────────────────────────
// Single source of truth for projects.
// Used by the desktop index, the phone deck and the terminal `projects` command.
// ──────────────────────────────────────

export interface ProjectLinks {
  /** Source code (external). */
  source?: string;
  /** Live demo (external). */
  live?: string;
  /** In-site blog write-up route, e.g. /blog/android-home-server. */
  blog?: string;
}

export interface Project {
  /** Stable id used for keys and DOM ids. */
  id: string;
  title: string;
  description: string;
  problem: string;
  approach: string;
  tags: string[];
  /** Shown with a "Latest work" label. */
  featured?: boolean;
  links: ProjectLinks;
  /**
   * Days with commits in this project's GitHub repo (UTC dates), used to
   * highlight the matching cells in the contribution graph on project hover.
   */
  contributionDates?: string[];
}

export const PROJECTS: Project[] = [
  {
    id: 'dux-agent-usage',
    title: 'Dux Agent Usage',
    featured: true,
    description:
      'A DMS bar widget that shows Claude Code, Codex and OpenCode usage: rate limits, tokens and API-equivalent cost in your Linux desktop bar.',
    problem: "I wanted to check my remaining limits without switching between three coding tools.",
    approach: "I built a QML widget for DankMaterialShell with a Python backend. It puts rate limits beside token counts and an estimate of what the same usage would cost at API prices.",
    tags: ['QML', 'Python', 'Linux'],
    links: { source: 'https://github.com/Wasiq2006/dux-agent-usage' },
    contributionDates: ['2026-11-13', '2026-11-14', '2026-11-16', '2026-11-18', '2026-11-21'],
  },
  {
    id: 'shehri-ai',
    title: 'Shehri AI',
    description:
      'An AI-powered civic reporting platform for potholes and garbage. YOLOv8 models detect and score issues from photos, geotag them via EXIF GPS, and plot them on a live city heatmap, served by a hardened, rate-limited FastAPI backend.',
    problem: "A photo can show a damaged road, but a citywide view also needs a location and a way to compare reports.",
    approach: "YOLOv8 detects and scores issues in each photo. The backend reads GPS coordinates from the photo metadata and serves the results through a rate-limited FastAPI service. A Leaflet heatmap shows where reports cluster.",
    tags: ['Python', 'FastAPI', 'YOLOv8', 'Computer Vision', 'React', 'Firebase', 'Leaflet'],
    links: { source: 'https://github.com/Wasiq2006/Shehri-AI' },
    contributionDates: ['2026-09-18', '2026-09-22'],
  },
  {
    id: 'wrat',
    title: 'WRAT',
    description:
      'A remote administration tool built for my own lab to study Windows diagnostics and command-and-control detection. Uses Discord WebSockets for transport, with PowerShell control and screen capture kept to controlled testing.',
    problem: "I wanted to understand which signals could help a defender recognize remote activity on a Windows machine.",
    approach: "I used my own lab to compare diagnostic activity with remote administration sessions. I kept testing inside that controlled environment and focused on what a defender could observe.",
    tags: ['Python', 'PowerShell', 'Discord WebSockets', 'C2 Research', 'Windows'],
    links: { source: 'https://github.com/Wasiq2006/WRAT' },
    contributionDates: ['2026-08-27', '2026-12-04'],
  },
  {
    id: 'zabcal',
    title: 'ZabCal',
    description:
      'A comprehensive CGPA calculator web application designed specifically for SZABIST students. Calculate your GPA easily with an intuitive interface.',
    problem: "Students need to see how individual courses affect their overall standing and how much of their degree remains.",
    approach: "I built a course editor around the credit requirements of each program. Adding or removing a course updates the CGPA, academic standing and degree progress together.",
    tags: ['React', 'Web App', 'CGPA Calculator', 'SZABIST', 'TypeScript', 'Vercel'],
    links: {
      source: 'https://github.com/Wasiq2006/zabcal',
      live: 'https://zabcal.vercel.app/',
    },
    contributionDates: [
      '2026-01-24',
      '2026-03-01',
      '2026-04-24',
      '2026-05-28',
      '2026-05-29',
      '2026-05-31',
      '2026-06-21',
      '2026-06-22',
      '2026-07-08',
      '2026-07-27',
      '2026-07-29',
      '2026-08-09',
      '2026-08-28',
      '2026-09-04',
      '2026-09-05',
      '2026-09-10',
      '2026-09-12',
      '2026-09-17',
      '2026-11-08',
      '2026-11-26',
    ],
  },
  {
    id: 'android-home-server',
    title: 'Android Based Home Server',
    description:
      'Fully functional home server built on Android 14 device with Jellyfin, Samba, and cybersecurity lab.',
    problem: "I wanted a home server without buying a separate computer or storage appliance.",
    approach: "I used Termux on Android 14 to run Jellyfin for streaming and Samba for file sharing. SSH lets me manage the phone from another computer on the same network.",
    tags: ['Android', 'Jellyfin', 'Samba', 'Home Server', 'Cybersecurity Lab', 'Linux'],
    links: { blog: '/blog/android-home-server' },
  },
];

/** Short status label derived from which links a project has. */
export const projectStatus = (project: Project): 'Live' | 'Write-up' | 'Open source' | 'Private' => {
  if (project.links.live) return 'Live';
  if (project.links.blog) return 'Write-up';
  if (project.links.source) return 'Open source';
  return 'Private';
};
