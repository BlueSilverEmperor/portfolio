import {
  AFFILIATIONS,
  FLAVOR_META,
  FlavorMode,
  getPortfolioCounts,
  MISSION_LOGS,
  PROFILE,
  PROJECTS_BY_FLAVOR,
  ProjectUnit,
  TRACK_ORDER,
} from '../data/portfolioData';
import { isPlaceholderHref } from './links';

export const HOME_DIR = '/home/visitor';

export type FsNode =
  | {
      kind: 'dir';
      name: string;
      path: string;
      children: string[];
    }
  | {
      kind: 'file';
      name: string;
      path: string;
      content: string;
      size: number;
    };

function buildAboutTxt(): string {
  const counts = getPortfolioCounts();
  const lines = [
    `${PROFILE.name} (${PROFILE.handle})`,
    `${PROFILE.degree}`,
    `${PROFILE.institution} — ${PROFILE.expectedGraduation}`,
    `Portfolio: ${counts.totalUnits} Total Units (${counts.deployedUnits} Deployed, ${counts.activeUnits} Active)`,
    '',
    'COMMUNITY & LEADERSHIP:',
    ...AFFILIATIONS.map(
      (a) => `  [${a.code}] ${a.role} — ${a.organization} (${a.period})`
    ),
  ];
  return lines.join('\n');
}

function buildContactTxt(): string {
  const lines = ['DIRECT COMMS:'];
  if (PROFILE.showPhonePublicly) {
    lines.push(`  Phone:    ${PROFILE.phone}`);
  }
  lines.push(
    `  Email:    ${PROFILE.emailLabel}`,
    `  GitHub:   ${PROFILE.githubUrl}`,
    `  LinkedIn: ${PROFILE.linkedinUrl}`
  );
  if (!isPlaceholderHref(PROFILE.resumeUrl)) {
    lines.push(`  Resume:   ${PROFILE.resumeUrl}`);
  }
  return lines.join('\n');
}

function buildAchievementsLog(): string {
  return MISSION_LOGS.map(
    (l) => `[${l.badge}] ${l.title} (${l.context})\n  ${l.detail}`
  ).join('\n\n');
}

function buildProjectMd(mode: FlavorMode, p: ProjectUnit): string {
  const meta = FLAVOR_META[mode];
  const validLinks = p.links.filter((l) => !isPlaceholderHref(l.href));
  const lines = [
    `# ${p.unitCode} // ${p.title}`,
    `Track: ${meta.code}`,
    `Status: ${p.status}`,
  ];
  if (p.subtitle) lines.push(`Subtitle: ${p.subtitle}`);
  if (p.metaNote) lines.push(`Note: ${p.metaNote}`);
  lines.push('', p.summary, '', `Tags: ${p.tags.join(', ')}`);
  if (validLinks.length > 0) {
    lines.push('', 'Links:');
    validLinks.forEach((l) => lines.push(`  - ${l.label}: ${l.href}`));
  }
  return lines.join('\n');
}

const FS_NODES = new Map<string, FsNode>();
const PROJECT_LOOKUP = new Map<string, { mode: FlavorMode; unit: ProjectUnit }>();

function registerDir(path: string, name: string, children: string[]) {
  FS_NODES.set(path, { kind: 'dir', name, path, children });
}

function registerFile(path: string, name: string, content: string) {
  FS_NODES.set(path, {
    kind: 'file',
    name,
    path,
    content,
    size: content.length,
  });
}

function initFs() {
  if (FS_NODES.size > 0) return;

  registerDir('/', '', ['home']);
  registerDir('/home', 'home', ['visitor']);
  registerDir(HOME_DIR, 'visitor', ['about.txt', 'contact.txt', 'achievements.log', 'projects']);

  registerFile(`${HOME_DIR}/about.txt`, 'about.txt', buildAboutTxt());
  registerFile(`${HOME_DIR}/contact.txt`, 'contact.txt', buildContactTxt());
  registerFile(`${HOME_DIR}/achievements.log`, 'achievements.log', buildAchievementsLog());

  registerDir(`${HOME_DIR}/projects`, 'projects', [...TRACK_ORDER]);

  for (const mode of TRACK_ORDER) {
    const trackDir = `${HOME_DIR}/projects/${mode}`;
    const units = PROJECTS_BY_FLAVOR[mode];
    const fileNames: string[] = [];
    for (const unit of units) {
      const fileName = `${unit.id}.md`;
      fileNames.push(fileName);
      registerFile(`${trackDir}/${fileName}`, fileName, buildProjectMd(mode, unit));
      PROJECT_LOOKUP.set(unit.id.toLowerCase(), { mode, unit });
      PROJECT_LOOKUP.set(fileName.toLowerCase(), { mode, unit });
      PROJECT_LOOKUP.set(unit.unitCode.toLowerCase(), { mode, unit });
    }
    registerDir(trackDir, mode, fileNames);
  }
}

initFs();

export function formatPromptPath(cwd: string): string {
  if (cwd === HOME_DIR) return '~';
  if (cwd.startsWith(`${HOME_DIR}/`)) {
    return `~${cwd.slice(HOME_DIR.length)}`;
  }
  return cwd || '/';
}

export function normalizePath(rawPath: string): string {
  const parts = rawPath.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function resolvePath(cwd: string, target?: string): string {
  if (!target || target === '~') return HOME_DIR;
  if (target.startsWith('~/')) {
    return normalizePath(`${HOME_DIR}/${target.slice(2)}`);
  }
  if (target.startsWith('/')) {
    return normalizePath(target);
  }
  return normalizePath(`${cwd}/${target}`);
}

export function getNode(path: string): FsNode | null {
  return FS_NODES.get(path) ?? null;
}

export function getAllFilePaths(): string[] {
  const out: string[] = [];
  for (const [p, node] of FS_NODES.entries()) {
    if (node.kind === 'file') out.push(p);
  }
  return out;
}

export function listDir(
  dirPath: string,
  includeHidden = false
): Array<{ name: string; node: FsNode | null; isMeta?: boolean }> {
  const node = getNode(dirPath);
  if (!node || node.kind !== 'dir') return [];
  const entries: Array<{ name: string; node: FsNode | null; isMeta?: boolean }> = [];
  if (includeHidden) {
    entries.push({ name: '.', node, isMeta: true });
    const parentPath = dirPath === '/' ? '/' : normalizePath(`${dirPath}/..`);
    entries.push({ name: '..', node: getNode(parentPath), isMeta: true });
  }
  for (const child of node.children) {
    const childPath = dirPath === '/' ? `/${child}` : `${dirPath}/${child}`;
    entries.push({ name: child, node: getNode(childPath) });
  }
  return entries;
}

export function completePath(
  cwd: string,
  partial: string
): { basePrefix: string; matches: Array<{ label: string; isDir: boolean }> } {
  const lastSlash = partial.lastIndexOf('/');
  const dirPart = lastSlash >= 0 ? partial.slice(0, lastSlash + 1) : '';
  const namePart = lastSlash >= 0 ? partial.slice(lastSlash + 1) : partial;

  let searchDir = cwd;
  if (dirPart === '~/') {
    searchDir = HOME_DIR;
  } else if (dirPart.startsWith('~/')) {
    searchDir = resolvePath(cwd, dirPart.slice(0, -1));
  } else if (dirPart === '/') {
    searchDir = '/';
  } else if (dirPart.length > 0) {
    searchDir = resolvePath(cwd, dirPart.slice(0, -1));
  }

  const dirNode = getNode(searchDir);
  if (!dirNode || dirNode.kind !== 'dir') {
    return { basePrefix: dirPart, matches: [] };
  }

  const matches: Array<{ label: string; isDir: boolean }> = [];
  for (const child of dirNode.children) {
    if (child.startsWith(namePart)) {
      const childPath = searchDir === '/' ? `/${child}` : `${searchDir}/${child}`;
      const childNode = getNode(childPath);
      matches.push({
        label: child,
        isDir: childNode?.kind === 'dir',
      });
    }
  }
  return { basePrefix: dirPart, matches };
}

export function resolveOpenTarget(
  cwd: string,
  arg?: string
):
  | { kind: 'view'; view: 'gateway' | FlavorMode; label: string }
  | { kind: 'external'; href: string; label: string }
  | null {
  if (!arg || arg === 'home' || arg === 'gateway' || arg === '~' || arg === '/') {
    return { kind: 'view', view: 'gateway', label: 'Operator & 5-Card Deck (/)' };
  }
  const lower = arg.toLowerCase();
  if (TRACK_ORDER.includes(lower as FlavorMode)) {
    const mode = lower as FlavorMode;
    return { kind: 'view', view: mode, label: FLAVOR_META[mode].code };
  }
  const byId = PROJECT_LOOKUP.get(lower);
  if (byId) {
    const valid =
      byId.unit.links.find((l) => l.variant === 'primary' && !isPlaceholderHref(l.href)) ??
      byId.unit.links.find((l) => !isPlaceholderHref(l.href));
    if (valid) {
      return { kind: 'external', href: valid.href, label: `${byId.unit.title} (${valid.label})` };
    }
    return { kind: 'view', view: byId.mode, label: FLAVOR_META[byId.mode].code };
  }
  // Check if arg resolves to a track directory or project .md file path
  const resolved = resolvePath(cwd, arg);
  const node = getNode(resolved);
  if (node?.kind === 'dir' && resolved.startsWith(`${HOME_DIR}/projects/`)) {
    const trackName = resolved.slice(`${HOME_DIR}/projects/`.length);
    if (TRACK_ORDER.includes(trackName as FlavorMode)) {
      return {
        kind: 'view',
        view: trackName as FlavorMode,
        label: FLAVOR_META[trackName as FlavorMode].code,
      };
    }
  }
  if (node?.kind === 'file' && resolved.startsWith(`${HOME_DIR}/projects/`)) {
    const id = node.name.replace(/\.md$/i, '').toLowerCase();
    const match = PROJECT_LOOKUP.get(id);
    if (match) {
      const valid =
        match.unit.links.find((l) => l.variant === 'primary' && !isPlaceholderHref(l.href)) ??
        match.unit.links.find((l) => !isPlaceholderHref(l.href));
      if (valid) {
        return { kind: 'external', href: valid.href, label: `${match.unit.title} (${valid.label})` };
      }
      return { kind: 'view', view: match.mode, label: FLAVOR_META[match.mode].code };
    }
  }
  return null;
}
