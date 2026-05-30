// SOURCE OF TRUTH — survey data model & contract
// See README in authoring-wf/spec.js for full shape overview.

export const TYPES = {
  scene: {
    cover:   { label: 'Cover',           desc: 'Opening scene with title + start CTA.',          glyph: '◐' },
    mcq:     { label: 'Multiple choice', desc: '2–8 options, single or multi-select.',           glyph: '☷' },
    yn:      { label: 'Yes / No',        desc: 'Two large cards, often auto-advance.',           glyph: '◐' },
    rating:  { label: 'Rating',          desc: 'Numeric scale (1–5, 1–7, 1–10, NPS, custom).', glyph: '⌗' },
    text:    { label: 'Short text',      desc: 'Open response, optional prompts.',              glyph: '¶' },
    ranking: { label: 'Ranking',         desc: 'Drag to order N items.',                        glyph: '⋮' },
    matrix:  { label: 'Matrix',          desc: 'Grid of statements × scale.',                   glyph: '▦' },
    slider:  { label: 'Slider',          desc: 'Continuous range with labeled endpoints.',      glyph: '⊟' },
    media:   { label: 'Media / pick',    desc: 'Choose between images, videos, or audio clips.', glyph: '▢' },
    exit:    { label: 'Exit',            desc: 'Closing scene with summary + CTA.',             glyph: '●' },
  },

  layoutVariant: {
    stackedList:  { label: 'Stacked list',         appliesTo: ['mcq'] },
    twoColGrid:   { label: '2-column grid',        appliesTo: ['mcq', 'media'] },
    heroSplit:    { label: 'Hero split',           appliesTo: ['cover', 'exit'] },
    filmStrip:    { label: 'Film strip',           appliesTo: ['rating'] },
    histogramTap: { label: 'Histogram-as-control', appliesTo: ['rating', 'slider'] },
    pillsRow:     { label: 'Pills row',            appliesTo: ['rating'] },
    bigCards:     { label: 'Big cards',            appliesTo: ['yn'] },
    canvas:       { label: 'Writing canvas',       appliesTo: ['text'] },
    receipt:      { label: 'Receipt',              appliesTo: ['exit'] },
    credits:      { label: 'Credits roll',         appliesTo: ['exit'] },
  },

  transition: {
    crossfade:      { label: 'Crossfade',              desc: 'Soft fade + slight lift.' },
    cinematicFlash: { label: 'Cinematic flash',        desc: 'Black flash overlay + title card.' },
    slide:          { label: 'Slide',                  desc: 'Horizontal slide.' },
    morph:          { label: 'Shared-element morph',   desc: 'Continuous element across scenes.' },
    none:           { label: 'None',                   desc: 'Instant swap.' },
  },

  audioEvent: ['tap', 'select', 'deselect', 'type', 'submit', 'whoosh', 'success', 'enter-scene', 'exit-scene'],

  palette: {
    bg: 'Background', surface: 'Surface', surface2: 'Surface alt',
    text: 'Text', text2: 'Text muted', border: 'Border',
    accent: 'Accent', accentSoft: 'Accent soft', ok: 'Success',
  },

  validation: ['required', 'minLength', 'maxLength', 'oneOf', 'between'],
  distributionChannel: ['link', 'embed', 'qr', 'email', 'sms'],
};

export const THEME_PRESETS = {
  cinematic: {
    name: 'Cinematic',
    mode: 'dark',
    tagline: 'Theater, film grain, audio score.',
    fonts: {
      heading: { family: 'Anton', weight: 400, transform: 'uppercase', tracking: '0.005em' },
      body:    { family: 'Instrument Serif', italic: true, weight: 400 },
      mono:    { family: 'DM Mono', weight: 400 },
      accent:  { family: 'Cormorant Garamond', italic: true, weight: 400 },
    },
    palette: {
      bg: '#0a0a0a', surface: '#1a0f0a', surface2: '#150806',
      text: '#fafaf6', text2: '#aaa', border: 'rgba(212,165,116,0.25)',
      accent: '#d4a574', accentSoft: 'rgba(212,165,116,0.12)', ok: '#9adea0',
    },
    atmosphere: { background: 'radial-vignette-warm', grain: true, letterbox: 'cue-only', ambient: 'theater-dust' },
    transitions: { default: 'cinematicFlash', duration: 420 },
    audio: { enabled: true, music: true, musicTrack: 'low-cinema-pad',
      sfx: { tap: 'click-warm', select: 'chime-warm', whoosh: 'film-whoosh', type: 'typewriter' } },
    progress: { kind: 'film-strip', position: 'top' },
  },

  cleanV2: {
    name: 'Clean',
    mode: 'light',
    tagline: 'Editorial, paced, with live aggregates.',
    fonts: {
      heading: { family: 'Inter Tight', weight: 700, tracking: '-0.025em' },
      body:    { family: 'Inter Tight', weight: 400 },
      mono:    { family: 'DM Mono', weight: 400 },
      accent:  { family: 'Fraunces', italic: true, weight: 500 },
    },
    palette: {
      bg: '#f4f1ea', surface: '#ffffff', surface2: '#faf8f3',
      text: '#111110', text2: '#57544c', border: '#e8e3d6',
      accent: '#c75a36', accentSoft: 'rgba(199,90,54,0.10)', ok: '#2f8d5b',
    },
    atmosphere: {
      background: 'dotgrid-soft', ambient: 'orb-drift-per-scene',
      ambientTints: {
        cover:  ['#f3d4bd', '#e8d5c4'], mcq:    ['#c8d6ec', '#dde4f0'],
        rating: ['#d6c5e8', '#e6dcef'], yn:     ['#c6dec3', '#dde6d6'],
        text:   ['#f0caa8', '#ead6c0'], exit:   ['#ecd49a', '#e6d9bd'],
      },
    },
    transitions: { default: 'crossfade', duration: 220 },
    audio: { enabled: true, music: false,
      sfx: { tap: 'tap-soft', select: 'select-two-stop', whoosh: 'noise-band', type: 'type-soft' } },
    progress: { kind: 'step-dots', position: 'top' },
  },

  y2k: {
    name: 'Y2K',
    mode: 'light',
    tagline: 'Chrome gradient, sticker layers, pixel grain.',
    fonts: {
      heading: { family: 'Bricolage Grotesque', weight: 900 },
      body:    { family: 'DM Sans', weight: 500 },
      mono:    { family: 'Major Mono Display', weight: 400 },
      accent:  { family: 'VT323', weight: 400 },
    },
    palette: {
      bg: '#e7e3ff', surface: '#ffffff', surface2: '#fef6ff',
      text: '#1a0033', text2: '#5e4886', border: '#c8b8e8',
      accent: '#ff3df0', accentSoft: 'rgba(255,61,240,0.12)', ok: '#00cc88',
    },
    atmosphere: { background: 'chrome-drift', stickers: true, grain: 'pixel' },
    transitions: { default: 'morph', duration: 320 },
    audio: { enabled: true, music: true, musicTrack: 'pop-loop-mid' },
    progress: { kind: 'segmented-blocks', position: 'top' },
  },

  branded: {
    name: 'Branded',
    mode: 'light',
    tagline: 'Minimal scaffold for company-brand theming.',
    fonts: {
      heading: { family: '__inherit__', weight: 700 },
      body:    { family: '__inherit__', weight: 400 },
      mono:    { family: 'DM Mono', weight: 400 },
      accent:  { family: '__inherit__', italic: true, weight: 500 },
    },
    palette: {
      bg: '#ffffff', surface: '#ffffff', surface2: '#f7f7f7',
      text: '#111111', text2: '#666666', border: '#e5e5e5',
      accent: '#2a5cd6', accentSoft: 'rgba(0,0,0,0.05)', ok: '#1e8a4a',
    },
    atmosphere: { background: 'solid', logo: { position: 'top-left', size: 'sm' } },
    transitions: { default: 'crossfade', duration: 220 },
    audio: { enabled: false },
    progress: { kind: 'bar', position: 'top' },
  },
};

export function newScene(type, order) {
  const base = {
    id: 'sc_' + Math.random().toString(36).slice(2, 9),
    type,
    order: order ?? 0,
    content: { eyebrow: '', title: '', subtitle: '', body: '', placeholder: '' },
    options: [],
    validation: { required: false, minLength: 0, maxLength: 280 },
    behavior: { autoAdvance: false, autoAdvanceDelay: 600, allowBack: true, kbdShortcuts: true },
    layout: { variant: null, alignment: 'left' },
    liveData: { showAggregate: false, showPercentile: false, sourceId: null },
    styleOverrides: { background: null, accent: null, eyebrowTone: null },
    meta: { createdAt: Date.now(), notes: '' },
  };
  if (type === 'cover') {
    base.content.title = 'Add your survey title here';
    base.content.body = 'Optional: add a short description.';
    base.content.subtitle = 'Begin survey';
  }
  if (type === 'mcq') {
    base.content.eyebrow = 'Pick one';
    base.content.title = 'Add your question here';
    base.options = [
      { id: 'A', label: 'Option A', sublabel: '' },
      { id: 'B', label: 'Option B', sublabel: '' },
      { id: 'C', label: 'Option C', sublabel: '' },
      { id: 'D', label: 'Option D', sublabel: '' },
    ];
    base.validation.required = true;
  }
  if (type === 'yn') {
    base.content.eyebrow = 'Yes or no';
    base.content.title = 'Add your yes/no question here';
    base.options = [
      { id: 'yes', label: 'Yes', sublabel: '' },
      { id: 'no',  label: 'No',  sublabel: '' },
    ];
    base.behavior.autoAdvance = true;
  }
  if (type === 'rating') {
    base.content.eyebrow = 'Rating';
    base.content.title = 'Add your rating question here';
    base.options = [{ points: 10, anchors: ['', ''] }];
  }
  if (type === 'text') {
    base.content.eyebrow = 'Open text';
    base.content.title = 'Add your open-ended question here';
    base.content.placeholder = 'Type your answer here…';
    base.validation.maxLength = 280;
  }
  if (type === 'ranking') {
    base.content.eyebrow = 'Drag to rank';
    base.content.title = 'Rank the following items';
    base.options = [
      { id: 'A', label: 'Item A', sublabel: '' },
      { id: 'B', label: 'Item B', sublabel: '' },
      { id: 'C', label: 'Item C', sublabel: '' },
    ];
    base.validation.required = true;
  }
  if (type === 'matrix') {
    base.content.eyebrow = 'Rate each';
    base.content.title = 'Rate the following statements';
    base.options = [
      { id: 'r1', label: 'Statement 1', row: true },
      { id: 'r2', label: 'Statement 2', row: true },
      { id: 'r3', label: 'Statement 3', row: true },
    ];
    base.meta.columns = ['Agree', 'Neutral', 'Disagree'];
    base.validation.required = true;
  }
  if (type === 'slider') {
    base.content.eyebrow = 'Slider';
    base.content.title = 'Add your slider question here';
    base.content.subtitle = '';
    base.content.placeholder = '';
    base.meta = { ...base.meta, slider: { min: 0, max: 100, step: 1 } };
  }
  if (type === 'media') {
    base.content.eyebrow = 'Pick one';
    base.content.title = 'Choose an option';
    base.options = [
      { id: 'A', label: 'Option A', sublabel: '', url: '' },
      { id: 'B', label: 'Option B', sublabel: '', url: '' },
    ];
    base.validation.required = true;
  }
  if (type === 'exit') {
    base.content.title = 'Thank you!';
    base.content.body = 'Your responses have been recorded.';
  }
  return base;
}

export function newSurvey({ name = 'Untitled survey', themePreset = 'cleanV2' } = {}) {
  return {
    meta: {
      id: 'sv_' + Math.random().toString(36).slice(2, 9),
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      sponsor: 'Acme Research',
      status: 'draft',
      locale: 'en',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      estimatedMinutes: 3,
    },
    theme: {
      preset: themePreset,
      overrides: { fonts: {}, palette: {}, atmosphere: {}, transitions: {}, audio: {} },
    },
    scenes: [
      newScene('cover', 0),
    ],
    logic: { rules: [] },
    liveData: { provider: 'mock', endpoint: null, cacheSec: 60 },
    distribution: { shortLink: null, embedAllowed: true, channels: ['link'], passwordGated: false },
    analytics: {
      provider: 'none',
      events: ['scene_enter', 'scene_exit', 'answer_save', 'survey_start', 'survey_complete'],
    },
  };
}

export const RENDERER_CONTRACT = {
  props: ['scene', 'content', 'theme', 'answer', 'onAnswer', 'onNext', 'onBack', 'isPreview'],
  must: [
    'Respect theme.palette tokens via CSS variables.',
    'Wire kbd shortcuts when scene.behavior.kbdShortcuts is true.',
    'Auto-advance when scene.behavior.autoAdvance is true.',
    'Show live aggregate when scene.liveData.showAggregate is true.',
    'Run scene.transition on enter (theme default unless overridden).',
  ],
};
