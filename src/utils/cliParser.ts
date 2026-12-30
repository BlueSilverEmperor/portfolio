import { FLAVOR_META, FlavorMode, PROJECTS_BY_FLAVOR, TRACK_ORDER } from '../data/portfolioData';
import {
  formatPromptPath,
  getAllFilePaths,
  getNode,
  HOME_DIR,
  listDir,
  resolveOpenTarget,
  resolvePath,
} from './cliFs';

export interface ParsedPipeline {
  stages: string[][];
  error?: string;
}

export interface CliContext {
  cwd: string;
  history: string[];
}

export type CliSideEffect =
  | { type: 'clear' }
  | { type: 'exit' }
  | { type: 'cd'; nextCwd: string }
  | { type: 'navigate'; view: 'gateway' | FlavorMode }
  | { type: 'external'; href: string; label: string };

export interface CliExecResult {
  lines: Array<{ kind: 'out' | 'accent' | 'err'; text: string }>;
  effects: CliSideEffect[];
}

export const ALL_CLI_COMMANDS = [
  'pwd',
  'ls',
  'cd',
  'cat',
  'tree',
  'grep',
  'echo',
  'history',
  'clear',
  'whoami',
  'date',
  'help',
  'man',
  'open',
  'exit',
  'tracks',
  'projects',
  'logs',
  'contact',
];

const MAN_PAGES: Record<string, string[]> = {
  pwd: ['NAME', '  pwd - print name of current/working directory', '', 'SYNOPSIS', '  pwd'],
  ls: [
    'NAME',
    '  ls - list directory contents',
    '',
    'SYNOPSIS',
    '  ls [-a] [-l] [FILE...]',
    '',
    'OPTIONS',
    '  -a    do not ignore entries starting with .',
    '  -l    use a long listing format',
  ],
  cd: [
    'NAME',
    '  cd - change the shell working directory',
    '',
    'SYNOPSIS',
    '  cd [DIR] (~, .., relative or absolute path)',
  ],
  cat: [
    'NAME',
    '  cat - concatenate files and print on standard output',
    '',
    'SYNOPSIS',
    '  cat [FILE...]',
  ],
  tree: [
    'NAME',
    '  tree - list contents of directories in a tree-like format',
    '',
    'SYNOPSIS',
    '  tree [DIR]',
  ],
  grep: [
    'NAME',
    '  grep - print lines that match patterns',
    '',
    'SYNOPSIS',
    '  grep [-i] PATTERN [FILE...]',
    '',
    'OPTIONS',
    '  -i    ignore case distinctions',
  ],
  echo: ['NAME', '  echo - display a line of text', '', 'SYNOPSIS', '  echo [STRING...]'],
  history: ['NAME', '  history - display the command history list', '', 'SYNOPSIS', '  history'],
  clear: ['NAME', '  clear - clear the terminal screen (or Ctrl+L)'],
  whoami: ['NAME', '  whoami - print effective user name'],
  date: ['NAME', '  date - print the system date and time'],
  help: ['NAME', '  help - display information about builtin commands'],
  man: ['NAME', '  man - an interface to the system reference manuals', '', 'SYNOPSIS', '  man COMMAND'],
  open: [
    'NAME',
    '  open - open a portfolio track view or project deployment',
    '',
    'SYNOPSIS',
    '  open <track|project|home>',
  ],
  exit: ['NAME', '  exit - exit the terminal overlay'],
  tracks: ['NAME', '  tracks - alias for listing portfolio tracks in ~/projects'],
  projects: ['NAME', '  projects - alias listing project units [TRACK]'],
  logs: ['NAME', '  logs - alias for cat ~/achievements.log'],
  contact: ['NAME', '  contact - alias for cat ~/contact.txt'],
};

/**
 * Tokenizes a command line supporting single quotes, double quotes,
 * backslash escapes, and unquoted single-level pipes (`|`).
 */
export function parsePipeline(raw: string): ParsedPipeline {
  const stages: string[][] = [[]];
  let current = '';
  let inToken = false;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < raw.length) {
        current += raw[++i];
        inToken = true;
      } else if (ch === quote) {
        quote = null;
        inToken = true;
      } else {
        current += ch;
        inToken = true;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      inToken = true;
      continue;
    }

    if (ch === '\\' && i + 1 < raw.length) {
      current += raw[++i];
      inToken = true;
      continue;
    }

    if (ch === '|') {
      if (inToken) {
        stages[stages.length - 1].push(current);
        current = '';
        inToken = false;
      }
      if (stages[stages.length - 1].length === 0) {
        return { stages: [], error: "bash: syntax error near unexpected token `|'" };
      }
      if (stages.length >= 2) {
        return { stages: [], error: 'bash: only one pipe level is supported' };
      }
      stages.push([]);
      continue;
    }

    if (/\s/.test(ch)) {
      if (inToken) {
        stages[stages.length - 1].push(current);
        current = '';
        inToken = false;
      }
      continue;
    }

    current += ch;
    inToken = true;
  }

  if (quote) {
    return { stages: [], error: `bash: unexpected EOF while looking for matching \`${quote}'` };
  }

  if (inToken) {
    stages[stages.length - 1].push(current);
  }

  if (stages.length > 1 && stages[stages.length - 1].length === 0) {
    return { stages: [], error: "bash: syntax error near unexpected token `|'" };
  }

  return { stages };
}

function buildTreeLines(dirPath: string, prefix = ''): string[] {
  const entries = listDir(dirPath, false);
  const out: string[] = [];
  entries.forEach((entry, idx) => {
    const isLast = idx === entries.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const isDir = entry.node?.kind === 'dir';
    out.push(`${prefix}${connector}${entry.name}${isDir ? '/' : ''}`);
    if (isDir && entry.node) {
      const nextPrefix = prefix + (isLast ? '    ' : '│   ');
      out.push(...buildTreeLines(entry.node.path, nextPrefix));
    }
  });
  return out;
}

function runSingleStage(
  argv: string[],
  ctx: CliContext,
  stdinLines: string[] | null,
  isPipedOut = false
): CliExecResult {
  const [cmdRaw, ...args] = argv;
  if (!cmdRaw) return { lines: [], effects: [] };
  const cmd = cmdRaw.toLowerCase();

  if (cmd === 'clear') {
    return { lines: [], effects: [{ type: 'clear' }] };
  }

  if (cmd === 'exit' || cmd === 'quit') {
    return { lines: [], effects: [{ type: 'exit' }] };
  }

  if (cmd === 'pwd') {
    return { lines: [{ kind: 'out', text: ctx.cwd }], effects: [] };
  }

  if (cmd === 'whoami') {
    return { lines: [{ kind: 'out', text: 'visitor' }], effects: [] };
  }

  if (cmd === 'date') {
    return { lines: [{ kind: 'out', text: new Date().toString() }], effects: [] };
  }

  if (cmd === 'echo') {
    return { lines: [{ kind: 'out', text: args.join(' ') }], effects: [] };
  }

  if (cmd === 'history') {
    const out = ctx.history.map((item, idx) => ({
      kind: 'out' as const,
      text: `${String(idx + 1).padStart(4, ' ')}  ${item}`,
    }));
    return { lines: out, effects: [] };
  }

  if (cmd === 'help') {
    return {
      lines: [
        { kind: 'accent', text: 'AVAILABLE COMMANDS (type "man <cmd>" for details):' },
        { kind: 'out', text: '  pwd, ls [-a] [-l], cd [dir], cat <file>, tree [dir]' },
        { kind: 'out', text: '  grep [-i] <text> [file], echo, history, clear, whoami, date' },
        { kind: 'out', text: '  open <track|project|home>, man <cmd>, help, exit' },
        { kind: 'accent', text: 'ALIASES & SHORTCUTS:' },
        { kind: 'out', text: '  tracks, projects [track], logs, contact | Ctrl+C, Ctrl+L, Ctrl+U, Tab, Up/Down' },
      ],
      effects: [],
    };
  }

  if (cmd === 'man') {
    const topic = args[0]?.toLowerCase();
    if (!topic) {
      return { lines: [{ kind: 'err', text: 'What manual page do you want?' }], effects: [] };
    }
    const page = MAN_PAGES[topic];
    if (!page) {
      return { lines: [{ kind: 'err', text: `No manual entry for ${args[0]}` }], effects: [] };
    }
    return { lines: page.map((text) => ({ kind: 'out', text })), effects: [] };
  }

  if (cmd === 'cd') {
    const target = args[0] ?? '~';
    const nextPath = resolvePath(ctx.cwd, target);
    const node = getNode(nextPath);
    if (!node) {
      return {
        lines: [{ kind: 'err', text: `bash: cd: ${target}: No such file or directory` }],
        effects: [],
      };
    }
    if (node.kind !== 'dir') {
      return {
        lines: [{ kind: 'err', text: `bash: cd: ${target}: Not a directory` }],
        effects: [],
      };
    }
    return { lines: [], effects: [{ type: 'cd', nextCwd: nextPath }] };
  }

  if (cmd === 'ls') {
    let showAll = false;
    let longFmt = false;
    const targets: string[] = [];
    for (const a of args) {
      if (a.startsWith('-') && a.length > 1) {
        for (const flag of a.slice(1)) {
          if (flag === 'a') showAll = true;
          else if (flag === 'l') longFmt = true;
          else {
            return {
              lines: [{ kind: 'err', text: `ls: invalid option -- '${flag}'` }],
              effects: [],
            };
          }
        }
      } else {
        targets.push(a);
      }
    }
    const target = targets[0];
    const resolved = target ? resolvePath(ctx.cwd, target) : ctx.cwd;
    const node = getNode(resolved);
    if (!node) {
      return {
        lines: [{ kind: 'err', text: `ls: cannot access '${target}': No such file or directory` }],
        effects: [],
      };
    }
    if (node.kind === 'file') {
      const text = longFmt
        ? `-r--r--r--  1 visitor sridhar ${String(node.size).padStart(5, ' ')} ${node.name}`
        : node.name;
      return { lines: [{ kind: 'out', text }], effects: [] };
    }
    const entries = listDir(resolved, showAll);
    if (longFmt) {
      return {
        lines: entries.map((e) => {
          const isDir = e.node?.kind === 'dir';
          const perms = isDir ? 'dr-xr-xr-x' : '-r--r--r--';
          const size = isDir ? '  dir' : String(e.node?.kind === 'file' ? e.node.size : 0).padStart(5, ' ');
          return {
            kind: isDir ? ('accent' as const) : ('out' as const),
            text: `${perms}  1 visitor sridhar ${size} ${e.name}${isDir && !e.isMeta ? '/' : ''}`,
          };
        }),
        effects: [],
      };
    }
    if (isPipedOut) {
      return {
        lines: entries.map((e) => ({
          kind: e.node?.kind === 'dir' ? ('accent' as const) : ('out' as const),
          text: `${e.name}${e.node?.kind === 'dir' && !e.isMeta ? '/' : ''}`,
        })),
        effects: [],
      };
    }
    return {
      lines: [
        {
          kind: 'out',
          text: entries
            .map((e) => (e.node?.kind === 'dir' && !e.isMeta ? `${e.name}/` : e.name))
            .join('  '),
        },
      ],
      effects: [],
    };
  }

  if (cmd === 'cat') {
    if (args.length === 0) {
      if (stdinLines !== null) {
        return { lines: stdinLines.map((text) => ({ kind: 'out', text })), effects: [] };
      }
      return { lines: [{ kind: 'err', text: 'cat: missing file operand' }], effects: [] };
    }
    const out: Array<{ kind: 'out' | 'accent' | 'err'; text: string }> = [];
    for (const a of args) {
      const resolved = resolvePath(ctx.cwd, a);
      const node = getNode(resolved);
      if (!node) {
        out.push({ kind: 'err', text: `cat: ${a}: No such file or directory` });
      } else if (node.kind === 'dir') {
        out.push({ kind: 'err', text: `cat: ${a}: Is a directory` });
      } else {
        node.content.split('\n').forEach((line) => out.push({ kind: 'out', text: line }));
      }
    }
    return { lines: out, effects: [] };
  }

  if (cmd === 'tree') {
    const target = args[0];
    const resolved = target ? resolvePath(ctx.cwd, target) : ctx.cwd;
    const node = getNode(resolved);
    if (!node) {
      return {
        lines: [{ kind: 'err', text: `tree: '${target}': No such file or directory` }],
        effects: [],
      };
    }
    if (node.kind !== 'dir') {
      return { lines: [{ kind: 'out', text: node.name }], effects: [] };
    }
    const header = target ? target : formatPromptPath(resolved);
    return {
      lines: [header, ...buildTreeLines(resolved)].map((text) => ({ kind: 'out', text })),
      effects: [],
    };
  }

  if (cmd === 'grep') {
    let ignoreCase = false;
    const positional: string[] = [];
    for (const a of args) {
      if (a === '-i') ignoreCase = true;
      else if (a.startsWith('-')) {
        return { lines: [{ kind: 'err', text: `grep: invalid option -- '${a.slice(1)}'` }], effects: [] };
      } else {
        positional.push(a);
      }
    }
    const pattern = positional[0];
    if (!pattern) {
      return { lines: [{ kind: 'err', text: 'grep: missing pattern' }], effects: [] };
    }
    const needle = ignoreCase ? pattern.toLowerCase() : pattern;
    const matchLine = (line: string) =>
      (ignoreCase ? line.toLowerCase() : line).includes(needle);

    if (positional.length === 1) {
      if (stdinLines !== null) {
        const matched = stdinLines.filter(matchLine);
        return { lines: matched.map((text) => ({ kind: 'out', text })), effects: [] };
      }
      // Search across all files in FS if no file & no pipe given? Or require file:
      const out: Array<{ kind: 'out' | 'accent' | 'err'; text: string }> = [];
      for (const filePath of getAllFilePaths()) {
        const fileNode = getNode(filePath);
        if (fileNode?.kind === 'file') {
          const disp = formatPromptPath(filePath);
          fileNode.content.split('\n').forEach((line) => {
            if (matchLine(line)) out.push({ kind: 'out', text: `${disp}:${line}` });
          });
        }
      }
      return { lines: out, effects: [] };
    }

    const out: Array<{ kind: 'out' | 'accent' | 'err'; text: string }> = [];
    const multi = positional.length > 2;
    for (const fileArg of positional.slice(1)) {
      const resolved = resolvePath(ctx.cwd, fileArg);
      const node = getNode(resolved);
      if (!node) {
        out.push({ kind: 'err', text: `grep: ${fileArg}: No such file or directory` });
      } else if (node.kind === 'dir') {
        for (const child of node.children) {
          const childPath = node.path === '/' ? `/${child}` : `${node.path}/${child}`;
          const childNode = getNode(childPath);
          if (childNode?.kind === 'file') {
            childNode.content.split('\n').forEach((line) => {
              if (matchLine(line)) {
                out.push({ kind: 'out', text: `${child}:${line}` });
              }
            });
          }
        }
      } else {
        node.content.split('\n').forEach((line) => {
          if (matchLine(line)) {
            out.push({ kind: 'out', text: multi ? `${fileArg}:${line}` : line });
          }
        });
      }
    }
    return { lines: out, effects: [] };
  }

  if (cmd === 'open') {
    const target = resolveOpenTarget(ctx.cwd, args[0]);
    if (!target) {
      return {
        lines: [
          {
            kind: 'err',
            text: `open: "${args[0] ?? ''}" not found. Try a track (kernel, cybersec, asura, fullstack, spatial, home) or project id.`,
          },
        ],
        effects: [],
      };
    }
    if (target.kind === 'view') {
      return {
        lines: [{ kind: 'accent', text: `Opening ${target.label}...` }],
        effects: [{ type: 'navigate', view: target.view }],
      };
    }
    return {
      lines: [{ kind: 'accent', text: `Launching ${target.label} -> ${target.href}` }],
      effects: [{ type: 'external', href: target.href, label: target.label }],
    };
  }

  // Backward-compatible aliases
  if (cmd === 'tracks') {
    return {
      lines: [
        { kind: 'accent', text: '05 REGISTERED PROTOCOL DECKS (~/projects):' },
        ...TRACK_ORDER.map((t, idx) => ({
          kind: 'out' as const,
          text: `  0${idx + 1}  ${t.padEnd(10, ' ')}  ${FLAVOR_META[t].code}`,
        })),
      ],
      effects: [],
    };
  }

  if (cmd === 'projects') {
    const arg = args[0]?.toLowerCase();
    if (arg && TRACK_ORDER.includes(arg as FlavorMode)) {
      const m = arg as FlavorMode;
      return {
        lines: [
          { kind: 'accent', text: `${FLAVOR_META[m].code}:` },
          ...PROJECTS_BY_FLAVOR[m].map((p) => ({
            kind: 'out' as const,
            text: `  [${p.status}] ${p.unitCode} // ${p.title} (${p.id}.md)`,
          })),
        ],
        effects: [],
      };
    }
    const out: Array<{ kind: 'out' | 'accent' | 'err'; text: string }> = [];
    TRACK_ORDER.forEach((m) => {
      out.push({ kind: 'accent', text: `${m.toUpperCase()}:` });
      PROJECTS_BY_FLAVOR[m].forEach((p) => {
        out.push({ kind: 'out', text: `  ${p.unitCode} // ${p.title} (${p.id}.md)` });
      });
    });
    return { lines: out, effects: [] };
  }

  if (cmd === 'logs') {
    const node = getNode(`${HOME_DIR}/achievements.log`);
    return {
      lines: node?.kind === 'file'
        ? node.content.split('\n').map((text) => ({ kind: 'out' as const, text }))
        : [],
      effects: [],
    };
  }

  if (cmd === 'contact') {
    const node = getNode(`${HOME_DIR}/contact.txt`);
    return {
      lines: node?.kind === 'file'
        ? node.content.split('\n').map((text) => ({ kind: 'out' as const, text }))
        : [],
      effects: [],
    };
  }

  return {
    lines: [{ kind: 'err', text: `bash: ${cmdRaw}: command not found` }],
    effects: [],
  };
}

export function executeCommandLine(raw: string, ctx: CliContext): CliExecResult {
  const parsed = parsePipeline(raw);
  if (parsed.error) {
    return { lines: [{ kind: 'err', text: parsed.error }], effects: [] };
  }
  if (parsed.stages.length === 0 || parsed.stages[0].length === 0) {
    return { lines: [], effects: [] };
  }

  const isPiped = parsed.stages.length > 1;
  const firstResult = runSingleStage(parsed.stages[0], ctx, null, isPiped);
  if (!isPiped) {
    return firstResult;
  }

  // Pipe stage 1 stdout (non-err lines) into stage 2 stdin
  const stdinLines = firstResult.lines.filter((l) => l.kind !== 'err').map((l) => l.text);
  const errLines = firstResult.lines.filter((l) => l.kind === 'err');
  const secondResult = runSingleStage(parsed.stages[1], ctx, stdinLines);

  return {
    lines: [...errLines, ...secondResult.lines],
    effects: [...firstResult.effects, ...secondResult.effects],
  };
}
