const prisma = require('../config/database');
const { normalizeText } = require('./cbtQuestion.service');

const ALOC_V1_BASE = 'https://dev.aloc.com.ng/api/v1';
const ALOC_V2_BASE = 'https://questions.aloc.com.ng/api/v2';

// Map academy exam types -> ALOC API examType values
const EXAM_TYPE_MAP_V1 = {
  JAMB: 'jamb',
  UTME: 'jamb',
  WAEC: 'waec',
  WASSCE: 'waec',
  NECO: 'neco',
  'POST-UTME': 'post_utme',
  POST_UTME: 'post_utme',
  POSTUTME: 'post_utme'
};

const EXAM_TYPE_MAP_V2 = {
  JAMB: 'utme',
  UTME: 'utme',
  WAEC: 'wassce',
  WASSCE: 'wassce',
  NECO: 'neco',
  'POST-UTME': 'post-utme',
  POST_UTME: 'post-utme',
  POSTUTME: 'post-utme'
};

// Map academy subject names -> ALOC subject slugs
const SUBJECT_SLUG_MAP = {
  mathematics: 'mathematics',
  math: 'mathematics',
  maths: 'mathematics',
  'english language': 'english',
  english: 'english',
  physics: 'physics',
  chemistry: 'chemistry',
  biology: 'biology',
  economics: 'economics',
  government: 'government',
  'literature in english': 'englishlit',
  literature: 'englishlit',
  commerce: 'commerce',
  accounting: 'accounting',
  'financial accounting': 'accounting',
  crk: 'crk',
  'christian religious studies': 'crk',
  irk: 'irk',
  'islamic religious studies': 'irk',
  geography: 'geography',
  'civic education': 'civiledu',
  history: 'history',
  'current affairs': 'currentaffairs',
  insurance: 'insurance'
};

function getAlocConfig() {
  const apiKey = (process.env.ALOC_API_KEY || process.env.ALOC_ACCESS_TOKEN || '').trim();
  const customUrl = (process.env.ALOC_API_URL || '').trim().replace(/\/+$/, '');
  const forcedMode = (process.env.ALOC_API_MODE || '').trim().toLowerCase();

  if (!apiKey) {
    return { configured: false, apiKey: '', mode: null, baseUrl: null };
  }

  let mode = 'v1';
  if (forcedMode === 'v2' || forcedMode === 'legacy') {
    mode = 'v2';
  } else if (customUrl.includes('questions.aloc.com.ng')) {
    mode = 'v2';
  } else if (customUrl.includes('dev.aloc.com.ng')) {
    mode = 'v1';
  } else if (!apiKey.startsWith('aloc_')) {
    // Legacy ALOC tokens typically do not start with "aloc_"
    mode = 'v2';
  }

  const baseUrl = customUrl || (mode === 'v2' ? ALOC_V2_BASE : ALOC_V1_BASE);
  return { configured: true, apiKey, mode, baseUrl };
}

function isAlocConfigured() {
  return getAlocConfig().configured;
}

function normalizeExamType(examType) {
  const upper = String(examType || 'JAMB').trim().toUpperCase();
  if (upper === 'UTME') return 'JAMB';
  if (upper === 'WASSCE') return 'WAEC';
  if (upper === 'POST_UTME' || upper === 'POSTUTME' || upper === 'POST-UTME') return 'POST-UTME';
  return upper;
}

function mapSubjectToAloc(subject) {
  const key = String(subject || '').trim().toLowerCase();
  return SUBJECT_SLUG_MAP[key] || key.replace(/\s+/g, '');
}

/**
 * Normalize a single raw ALOC question object (v1 OR v2) into our CbtQuestion schema.
 */
function normalizeAlocQuestion(raw, examType, subject) {
  if (!raw) return null;

  const questionText = String(raw.question || '').trim();
  if (!questionText) return null;

  // Options can come as { a, b, c, d } (v1 / some v2) or option_a..option_d (legacy v2)
  const optsObj = raw.options || raw.option || {};
  const optA = optsObj.a ?? optsObj.A ?? raw.option_a ?? '';
  const optB = optsObj.b ?? optsObj.B ?? raw.option_b ?? '';
  const optC = optsObj.c ?? optsObj.C ?? raw.option_c ?? '';
  const optD = optsObj.d ?? optsObj.D ?? raw.option_d ?? '';
  const optE = optsObj.e ?? optsObj.E ?? raw.option_e ?? null;

  const options = [
    { id: 'A', text: String(optA).trim() },
    { id: 'B', text: String(optB).trim() },
    { id: 'C', text: String(optC).trim() },
    { id: 'D', text: String(optD).trim() }
  ];
  if (optE && String(optE).trim()) {
    options.push({ id: 'E', text: String(optE).trim() });
  }

  // Require at least A and B to be non-empty
  if (!options[0].text || !options[1].text) return null;

  const answerRaw = String(raw.answer || '').trim().toUpperCase();
  const correctOption = ['A', 'B', 'C', 'D', 'E'].includes(answerRaw) ? answerRaw : null;
  if (!correctOption) return null;

  const yearNum = parseInt(raw.year || raw.examyear, 10);
  const year = Number.isFinite(yearNum) && yearNum >= 1970 && yearNum <= 2035 ? yearNum : null;

  const canonicalExam = normalizeExamType(examType);
  const explanation = raw.solution || raw.explanation || null;
  const passageText = raw.section && String(raw.section).trim() ? String(raw.section).trim() : null;
  const imageUrl = raw.image && String(raw.image).trim() ? String(raw.image).trim() : null;
  const topic = (raw.topic && String(raw.topic).trim()) || `${canonicalExam} Past Question`;

  return {
    examType: canonicalExam,
    subject,
    targetClass: canonicalExam === 'POST-UTME' ? 'POST-UTME' : canonicalExam === 'JAMB' ? 'JAMB UTME' : 'SSS 3',
    topic,
    year,
    difficulty: 'MEDIUM',
    questionType: 'MULTIPLE_CHOICE',
    questionText,
    options,
    correctOption,
    explanation: explanation ? String(explanation).trim() : null,
    passageText,
    imageUrl,
    origin: 'PAST_QUESTION',
    sourceName: `ALOC ${canonicalExam}${year ? ` ${year}` : ''}`,
    permissionStatus: 'VERIFIED',
    status: 'APPROVED',
    isPublished: true,
    normalizedText: normalizeText(questionText)
  };
}

/**
 * Fetch questions directly from ALOC API (supports both v1 ALOC Station and legacy v2).
 */
async function fetchQuestionsFromAloc({ examType = 'JAMB', subject = 'Mathematics', year = null, count = 20 }) {
  const config = getAlocConfig();
  if (!config.configured) {
    throw new Error('ALOC_API_KEY is not configured on the server.');
  }

  const canonicalExam = normalizeExamType(examType);
  const subjectSlug = mapSubjectToAloc(subject);

  if (config.mode === 'v1') {
    const examParam = EXAM_TYPE_MAP_V1[canonicalExam];
    if (!examParam) {
      throw new Error(`Exam type "${canonicalExam}" is not supported by ALOC.`);
    }

    const params = new URLSearchParams();
    params.set('subject', subjectSlug);
    params.set('examType', examParam);
    if (year) params.set('year', String(year));
    else params.set('random', 'true');

    const url = `${config.baseUrl}/questions?${params.toString()}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-API-Key': config.apiKey,
        Accept: 'application/json'
      }
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload?.message || payload?.error || `ALOC v1 API error (HTTP ${response.status})`);
    }

    const rawList = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
      ? payload
      : [];

    const normalized = rawList
      .map((item) => normalizeAlocQuestion(item, canonicalExam, subject))
      .filter(Boolean);

    return {
      mode: 'v1',
      questions: normalized.slice(0, Math.max(1, parseInt(count, 10) || 20)),
      rawCount: rawList.length
    };
  }

  // Legacy v2 API (questions.aloc.com.ng/api/v2/m)
  const examParam = EXAM_TYPE_MAP_V2[canonicalExam];
  if (!examParam) {
    throw new Error(`Exam type "${canonicalExam}" is not supported by ALOC.`);
  }

  const params = new URLSearchParams();
  params.set('subject', subjectSlug);
  params.set('type', examParam);
  if (year) params.set('year', String(year));

  const endpoint = count > 1 ? `/m` : `/q`;
  const url = `${config.baseUrl}${endpoint}?${params.toString()}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      AccessToken: config.apiKey,
      Accept: 'application/json'
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `ALOC v2 API error (HTTP ${response.status})`);
  }

  const rawList = Array.isArray(payload?.data)
    ? payload.data
    : payload?.data && typeof payload.data === 'object'
    ? [payload.data]
    : [];

  const normalized = rawList
    .map((item) => normalizeAlocQuestion(item, canonicalExam, subject))
    .filter(Boolean);

  return {
    mode: 'v2',
    questions: normalized.slice(0, Math.max(1, parseInt(count, 10) || 20)),
    rawCount: rawList.length
  };
}

/**
 * Fetch from ALOC and cache deduplicated questions in Postgres CbtQuestion table.
 */
async function syncAlocQuestionsToDb({ examType = 'JAMB', subject = 'Mathematics', year = null, count = 20, authorId = null }) {
  const { mode, questions, rawCount } = await fetchQuestionsFromAloc({ examType, subject, year, count });

  let savedCount = 0;
  let duplicateCount = 0;
  const savedQuestions = [];

  for (const q of questions) {
    const existing = await prisma.cbtQuestion.findFirst({
      where: {
        examType: q.examType,
        subject: { equals: q.subject, mode: 'insensitive' },
        normalizedText: q.normalizedText
      }
    });

    if (existing) {
      duplicateCount += 1;
      continue;
    }

    const created = await prisma.cbtQuestion.create({
      data: {
        ...q,
        authorId: authorId || null
      }
    });
    savedCount += 1;
    savedQuestions.push(created);
  }

  return {
    mode,
    fetchedCount: rawCount,
    validCount: questions.length,
    savedCount,
    duplicateCount,
    questions: savedQuestions
  };
}

module.exports = {
  getAlocConfig,
  isAlocConfigured,
  normalizeExamType,
  mapSubjectToAloc,
  fetchQuestionsFromAloc,
  syncAlocQuestionsToDb
};
