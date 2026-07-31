/**
 * Enhanced Readability, Burstiness & Audit Analytics Utility
 */

export function analyzeText(text) {
  if (!text || text.trim() === '') {
    return {
      words: 0,
      characters: 0,
      sentences: 0,
      readingTimeSeconds: 0,
      fleschScore: 100,
      gradeLevel: 'N/A',
      aiScore: 0,
      humanScore: 100,
      tone: 'Neutral',
      burstinessScore: 0,
      burstinessRating: 'Uniform (Robotic)',
      auditChecklist: {
        bannedWordsCount: 0,
        emDashesCount: 0,
        tricolonsCount: 0
      }
    };
  }

  const wordsArray = text.trim().split(/\s+/).filter(Boolean);
  const words = wordsArray.length;
  const characters = text.length;

  // Sentences & sentence lengths for Burstiness Calculation
  const sentencesMatch = text.match(/[^.!?]+[.!?]+/g) || [text];
  const sentences = sentencesMatch.length;

  const sentenceWordCounts = sentencesMatch.map(s => s.trim().split(/\s+/).filter(Boolean).length);
  const avgSentenceLength = words / sentences;

  // Calculate Standard Deviation of Sentence Lengths (Burstiness)
  const variance = sentenceWordCounts.reduce((acc, len) => acc + Math.pow(len - avgSentenceLength, 2), 0) / sentences;
  const burstinessStdDev = Math.sqrt(variance);

  let burstinessRating = 'High Variance (Human)';
  if (burstinessStdDev < 2.5) burstinessRating = 'Uniform (Robotic)';
  else if (burstinessStdDev < 5.0) burstinessRating = 'Moderate Variety';

  // Syllable counter approximation
  const syllables = wordsArray.reduce((acc, word) => acc + countSyllables(word), 0);
  const readingTimeSeconds = Math.ceil((words / 200) * 60);

  // Flesch Reading Ease Score
  let fleschScore = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
  fleschScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

  // Grade level interpretation
  let gradeLevel = 'College';
  if (fleschScore >= 80) gradeLevel = 'Easy (Middle School)';
  else if (fleschScore >= 60) gradeLevel = 'Standard (High School)';
  else if (fleschScore >= 40) gradeLevel = 'Difficult (College)';
  else gradeLevel = 'Very Complex (Academic)';

  // Audit Checklist Scans (Banned words, Em-dashes, Tricolons)
  const aiKeywords = [
    'delve', 'testament', 'pivotal', 'landscape', 'showcase', 'crucial',
    'underscores', 'spearheading', 'paramount', 'tapestry', 'synergy',
    'fostering', 'boasts', 'serves as', 'vibrant', 'in order to', 'plays a crucial role',
    'leverage', 'unlock', 'revolutionize', 'game-changer', 'intricate', 'streamline',
    'navigating the landscape', 'shed light on', 'in a world where'
  ];

  let bannedWordsCount = 0;
  aiKeywords.forEach(kw => {
    const regex = new RegExp(`\\b${kw}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) bannedWordsCount += matches.length;
  });

  const emDashesCount = (text.match(/—/g) || []).length;
  const tricolonsCount = (text.match(/, [^,]+, and [^,.]+/g) || []).length;

  // AI Score Calculation
  let aiScore = Math.min(98, Math.round((bannedWordsCount / (words || 1)) * 350 + (emDashesCount * 5) + (burstinessStdDev < 2.5 ? 25 : 5)));
  if (bannedWordsCount === 0 && emDashesCount === 0 && words > 10) {
    aiScore = Math.max(2, 12 - Math.round(words / 40));
  }
  const humanScore = 100 - aiScore;

  // Tone detection
  let tone = 'Professional & Natural';
  if (text.includes('!') || text.includes('amazing') || text.includes('here is the thing')) {
    tone = 'Conversational & Engaging';
  } else if (text.includes('proposes') || text.includes('evaluated') || text.includes('study')) {
    tone = 'Academic & Objective';
  }

  return {
    words,
    characters,
    sentences,
    readingTimeSeconds,
    fleschScore,
    gradeLevel,
    aiScore,
    humanScore,
    tone,
    burstinessScore: Math.round(burstinessStdDev * 10) / 10,
    burstinessRating,
    auditChecklist: {
      bannedWordsCount,
      emDashesCount,
      tricolonsCount
    }
  };
}

function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}
