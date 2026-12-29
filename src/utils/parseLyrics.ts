export type LyricSectionKind = 'chorus' | 'stanzas' | 'meta';

export type LyricBlock =
  | { type: 'section'; label: string; kind: LyricSectionKind }
  | { type: 'chorusLines'; lines: string[] }
  | { type: 'stanza'; num: string; lines: string[] }
  | { type: 'paragraph'; lines: string[] };

const CHORUS_LABELS = new Set([
  'பல்லவி',
  'அனுபல்லவி',
  'pallavi',
  'anupallavi',
  'chorus',
  'refrain',
]);

const STANZA_LABELS = new Set([
  'சரணங்கள்',
  'அனுசரணங்கள்',
  'கண்ணிகள்',
  'சரணம்',
  'saranangal',
  'saranangkal',
  'anusaranangal',
  'anusaranangkal',
  'kannigal',
  'kannikal',
  'saranam',
  'verses',
  'stanzas',
]);

const STANZA_START_RE = /^(\d+)\.\s*(.+)$/;
const REFRAIN_CUE_RE = /^(.+)(\s+[-–—]\s+[^\s-–—][^]*)$/;

function classifySection(label: string): LyricSectionKind {
  const clean = label.trim().replace(/:$/, '').toLowerCase();
  if (CHORUS_LABELS.has(clean)) return 'chorus';
  if (STANZA_LABELS.has(clean)) return 'stanzas';
  return 'meta';
}

export function splitRefrainCue(line: string): { main: string; cue: string | null } {
  const match = line.match(REFRAIN_CUE_RE);
  if (!match) return { main: line, cue: null };
  return { main: match[1], cue: match[2] };
}

export function parseLyrics(rawLyrics: string): LyricBlock[] {
  const lines = rawLyrics.split('\n');
  const blocks: LyricBlock[] = [];

  let inChorusSection = false;
  let currentChorusLines: string[] = [];
  let currentStanza: { num: string; lines: string[] } | null = null;
  let currentParagraph: string[] = [];

  const flushChorus = () => {
    if (currentChorusLines.length > 0) {
      blocks.push({ type: 'chorusLines', lines: currentChorusLines });
      currentChorusLines = [];
    }
  };

  const flushStanza = () => {
    if (currentStanza) {
      blocks.push({
        type: 'stanza',
        num: currentStanza.num,
        lines: currentStanza.lines,
      });
      currentStanza = null;
    }
  };

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      blocks.push({ type: 'paragraph', lines: currentParagraph });
      currentParagraph = [];
    }
  };

  const flushAll = () => {
    flushChorus();
    flushStanza();
    flushParagraph();
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushStanza();
      flushParagraph();
      if (inChorusSection && currentChorusLines.length > 0) {
        flushChorus();
      }
      continue;
    }

    if (trimmed.startsWith('§')) {
      flushAll();
      const label = trimmed.slice(1).trim();
      const kind = classifySection(label);
      inChorusSection = kind === 'chorus';
      blocks.push({ type: 'section', label, kind });
      continue;
    }

    const stanzaMatch = trimmed.match(STANZA_START_RE);
    if (stanzaMatch) {
      flushAll();
      inChorusSection = false;
      currentStanza = {
        num: stanzaMatch[1],
        lines: [stanzaMatch[2]],
      };
      continue;
    }

    if (currentStanza) {
      currentStanza.lines.push(trimmed);
      continue;
    }

    if (inChorusSection) {
      currentChorusLines.push(trimmed);
      continue;
    }

    currentParagraph.push(trimmed);
  }

  flushAll();
  return blocks;
}
