/**
 * AI Service for Paraphrasing & Humanization (v2.0 — Double-Pass Pipeline)
 * =========================================================================
 * Pipeline: AI Rewrite → Local 6-Layer Engine → Output
 *
 * This double-pass approach solves the core problem:
 * AI-only output scores 90%+ on detectors because AI writes in its own "voice".
 * After the AI rewrites, the local engine strips remaining RLHF fingerprints,
 * AI buzzwords, passive voice, and normalizes sentence burstiness.
 *
 * Supports: Gemini, OpenAI (GPT-4o/mini), Groq LLaMA 3.3
 */

import { processTextByMode, applyAcademicStealthLayer } from './humanizerEngine';

// ─────────────────────────────────────────────────────────────────────────────
// SPECIALIZED ACADEMIC STEALTH PROMPT
// Designed specifically for research papers targeting <5-7% AI detection
// Based on analysis of how real researchers write vs. how RLHF models write
// ─────────────────────────────────────────────────────────────────────────────
function buildAcademicStealthPrompt(text) {
  return `You are a senior academic researcher with 20+ years of experience writing peer-reviewed papers. Rewrite the following text so it reads EXACTLY like a real researcher wrote it — not like an AI.

CRITICAL: Real researchers do NOT write like this (these are AI tells that detectors flag):
❌ "This study demonstrates that..." → real researchers say: "We show that..."
❌ "It is important to note that..." → real researchers say: "Notably,..." or just omit it
❌ "Furthermore, the results indicate..." → real researchers say: "The results also show..."
❌ "This paper proposes a novel approach" → real researchers say: "Here, we describe..."
❌ "The proposed method achieves state-of-the-art" → real researchers say: "Our method outperforms..."
❌ "In conclusion, this research has demonstrated" → real researchers say: "Overall, we found..."
❌ "Experimental results demonstrate" → real researchers say: "Our results show" or "We found"
❌ "It has been established that" → real researchers say: "Prior work showed"
❌ "In order to evaluate" → real researchers say: "To evaluate"
❌ "Firstly... Secondly... Thirdly" → real researchers use numbers or just connect ideas naturally

HOW REAL RESEARCHERS ACTUALLY WRITE:
✓ Use first-person plural: "We found", "Our results show", "We propose", "Our analysis"
✓ Write in past tense for methods/results: "We trained the model on...", "The classifier achieved..."
✓ Use hedging naturally (not over-hedge): "The data suggest", "This may indicate", "appears to"
✓ Vary sentence length dramatically: mix 6-word sentences with 30-word sentences
✓ Use real researcher transitions: "Interestingly,", "Notably,", "Somewhat surprisingly,", "As expected,"
✓ Ground claims in specific data: "at 88.2% accuracy" not "high performance"
✓ Use scope qualifiers: "for our dataset", "in this setting", "under these conditions"
✓ Refer to methodology directly: "Using a leave-one-out approach, we..."
✓ Use domain-specific terminology naturally (do not over-explain it)
✓ Occasionally start sentences with participial phrases: "Using X, we found...", "Trained on Y, the model..."
✓ Reference prior work naturally: "Unlike [X], our approach...", "Following [Y], we..."

STRICT BANS (ZeroGPT & GPTZero Flagged Patterns):
- NEVER use trailing participle clauses (e.g. ", greatly contributing to...", ", highlighting the...", ", serving as..."). Use full independent sentences or conjunctions ("and drives...", ". This shows...").
- NEVER embed long lists inside commas (e.g. ", such as port congestion, shipment delays, logistics constraints, and exchange-rate fluctuations,"). Use em-dashes ("— including port delays and currency swings —") or separate sentences.
- NEVER use predictable SVO openers like "X is Bangladesh's largest export sector" or "This study proposes a framework". Rearrange clause order ("Bangladesh relies heavily on its X sector...").
- NEVER use LLM excess words identified in Nature/PubMed/arXiv studies: delve, underscores, meticulous, primarily, boast, burgeoning, pivotal, comprehend, swift, tapestry, leverage, aligns with, highlights the necessity, intricate, promising, paramount, crucial, vital, imperative, fostering, spearheading, beacon, showcasing, multifaceted, holistic, nuanced, transformative, paradigm shift, game-changer, seamlessly, robust, cutting-edge, state-of-the-art, groundbreaking, unprecedented, synergy, empower
- NEVER start sentences with: Furthermore, Moreover, Additionally, Consequently, Subsequently, Thus, Therefore, Nevertheless, In conclusion, In summary, Importantly, Notably, It is worth noting
- NEVER use passive voice patterns: "was demonstrated to", "were found to be", "is considered to be", "has been shown to", "was conducted by"
- NEVER use nominalization overuses: "provides an analysis of", "conducts an investigation into", "makes a contribution to", "takes into consideration"
- PRESERVE: every number, percentage, formula, citation marker [X], table/figure reference, technical term

Text to rewrite:
"""
${text}
"""

Output ONLY the rewritten text. Do NOT add any introduction, explanation, or commentary.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// MASTER ANTI-AI SYSTEM PROMPT
// Used for ALL providers — specifically engineered to minimize AI patterns
// ─────────────────────────────────────────────────────────────────────────────
function buildAntiAIPrompt(text, mode) {
  const modeInstructions = {
    bypass: `Rewrite this text to be completely undetectable by AI detectors (GPTZero, ZeroGPT, Turnitin). Use very short punchy sentences mixed with longer flowing ones. Write like a real person who's slightly impatient and direct.`,
    humanize: `Rewrite this as a knowledgeable human expert would write it — imperfect rhythm, direct phrasing, no corporate jargon.`,
    conversational: `Rewrite this as if you're explaining it to a colleague in conversation. Use contractions, rhetorical questions, and casual transitions.`,
    journalistic: `Rewrite this in newspaper style: short sentences, active voice, facts first, no hedging.`,
    academic: `Rewrite this as a researcher would write it — precise, methodical, but without robotic AI phrasing. Remove all RLHF-typical sentence starters.`,
    deepbypass: `Rewrite this text using maximum anti-detection techniques. Break every AI pattern. Mix very short (3-5 word) sentences with complex ones. Use contractions. Sound like a real frustrated expert.`,
    standard: `Rewrite this in clear, natural language. No buzzwords, no corporate speak.`,
    fluent: `Rewrite this for smooth readability. Natural flow, no AI clichés.`,
    creative: `Rewrite this with vivid, specific language. Avoid generic descriptions.`,
    shorten: `Condense this to the essential facts only. Cut ruthlessly. Short sentences.`,
    expand: `Elaborate on this with specific details and concrete examples.`,
  };

  const modeInstruction = modeInstructions[mode?.toLowerCase()] || modeInstructions.humanize;

  return `You are a human editor who rewrites AI-generated text to sound completely natural and undetectable.

TASK: ${modeInstruction}

CRITICAL RULES — violating these will cause AI detectors to flag the output:
1. NEVER start sentences with: "Furthermore", "Moreover", "Additionally", "Consequently", "Subsequently", "Thus", "Therefore", "Nevertheless", "In conclusion", "In summary", "It is important to note", "It is worth noting", "It should be noted", "This study", "This paper", "This research", "This analysis"
2. NEVER use these words: delve, leverage, tapestry, pivotal, paramount, meticulous, robust, cutting-edge, seamless, harness, groundbreaking, synergy, transformative, innovative, empower, holistic, nuanced, proactive, impactful, actionable, utilize, facilitate, endeavor, necessitate, comprehensive, multifaceted
3. NEVER use passive voice: "was found to be", "were conducted by", "is considered to be", "has been shown", "can be seen as", "is known to", "are believed to"
4. VARY sentence length dramatically: mix 4-word sentences with 25-word sentences. AI writes uniform 15-word sentences — break this pattern.
5. NO chatbot openers/closers: no "Certainly!", "Here is", "Happy to help", "I hope this helps"
6. NO "not only X but also Y" constructions
7. NO "Firstly, Secondly, Thirdly" enumeration
8. USE contractions naturally: it's, don't, we've, can't, they're, that's, here's
9. PRESERVE every fact, number, date, name — do not invent anything
10. Write like a real human who is slightly informal, slightly opinionated, occasionally uses a dash — like this

Text to rewrite:
"""
${text}
"""

Output ONLY the rewritten text. No intro. No outro. No explanations.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PARAPHRASING SERVICE — DOUBLE-PASS PIPELINE (TRIPLE for Academic)
// ─────────────────────────────────────────────────────────────────────────────
export async function paraphrasingService({ text, mode, apiKey, apiProvider = 'gemini', selectedModel = 'gemini-2.5-flash' }) {
  if (!text || text.trim() === '') {
    return '';
  }

  const isAcademic = mode === 'academic' || mode === 'academicstealth';

  // If user provided a custom API key, use the pipeline
  if (apiKey && apiKey.trim() !== '' && apiProvider !== 'built-in') {
    try {
      let aiOutput = '';
      // For academic: use specialized academic stealth prompt
      // For others: use the master anti-AI prompt
      const prompt = isAcademic ? buildAcademicStealthPrompt(text) : buildAntiAIPrompt(text, mode);

      if (apiProvider === 'gemini') {
        aiOutput = await callGeminiApi({ text, mode, apiKey, model: selectedModel, promptOverride: prompt });
      } else if (apiProvider === 'openai') {
        aiOutput = await callOpenAiApi({ text, mode, apiKey, model: selectedModel, promptOverride: prompt, isAcademic });
      } else if (apiProvider === 'groq') {
        aiOutput = await callGroqApi({ text, mode, apiKey, model: selectedModel, promptOverride: prompt, isAcademic });
      }

      if (aiOutput && aiOutput.trim()) {
        if (isAcademic) {
          // ACADEMIC TRIPLE-PASS PIPELINE:
          // 1. Academic stealth pre-clean (remove RLHF academic fingerprints)
          const seed = aiOutput.length % 7;
          const preClean = applyAcademicStealthLayer(aiOutput.trim(), seed);
          // 2. Main 6-layer engine
          const mainPass = processTextByMode(preClean, mode);
          // 3. Final academic stealth post-clean (catch anything re-introduced)
          const finalClean = applyAcademicStealthLayer(mainPass, (seed + 3) % 7);
          return finalClean;
        } else {
          // Standard double-pass: AI output → local 6-layer engine
          return processTextByMode(aiOutput.trim(), mode);
        }
      }
    } catch (err) {
      console.warn('API call failed, falling back to local engine:', err);
    }
  }

  // Built-in engine (No API Key needed)
  await new Promise(resolve => setTimeout(resolve, 250));
  return processTextByMode(text, mode);
}

// ─────────────────────────────────────────────────────────────────────────────
// GEMINI API
// ─────────────────────────────────────────────────────────────────────────────
async function callGeminiApi({ text, mode, apiKey, model = 'gemini-2.5-flash', promptOverride = null }) {
  const prompt = promptOverride || buildAntiAIPrompt(text, mode);
  const targetModel = model || 'gemini-2.5-flash';

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
          topK: 40,
        }
      })
    }
  );

  const data = await response.json();
  if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
    return data.candidates[0].content.parts[0].text.trim();
  } else {
    throw new Error(data.error?.message || `Invalid API response from Gemini (${targetModel})`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// OPENAI API
// ─────────────────────────────────────────────────────────────────────────────
async function callOpenAiApi({ text, mode, apiKey, model = 'gpt-4o-mini', promptOverride = null, isAcademic = false }) {
  const prompt = promptOverride || buildAntiAIPrompt(text, mode);
  const systemContent = isAcademic
    ? 'You are a senior academic researcher. You rewrite text to sound exactly like an experienced human researcher — using first-person plural, past tense for results, natural hedging, and varied sentence length. You NEVER use AI academic clichés: "This study demonstrates", "It is important to note", "Furthermore", "The proposed method". You write like a real scientist submitting to Nature or Science.'
    : 'You are a human editor. You rewrite text to eliminate AI patterns and sound completely natural. You NEVER use AI buzzwords or formal AI sentence structures. Your output must pass AI detection tests.';

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemContent },
        { role: 'user', content: prompt }
      ],
      temperature: 0.9,
      frequency_penalty: isAcademic ? 0.5 : 0.6,
      presence_penalty: isAcademic ? 0.3 : 0.4,
    })
  });

  const data = await response.json();
  if (data.choices?.[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  } else {
    throw new Error(data.error?.message || 'Invalid API response from OpenAI');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GROQ API
// ─────────────────────────────────────────────────────────────────────────────
async function callGroqApi({ text, mode, apiKey, model = 'llama-3.3-70b-versatile', promptOverride = null, isAcademic = false }) {
  const prompt = promptOverride || buildAntiAIPrompt(text, mode);
  const systemContent = isAcademic
    ? 'You are a senior academic researcher. Rewrite text to sound like a real human scientist. Use first-person plural (we, our). Never use: furthermore, moreover, consequently, thus, therefore, this study demonstrates, it is important to note, the proposed method, in conclusion. Vary sentence length. Use past tense for results.'
    : 'You are a human editor who removes AI writing patterns. Never use: furthermore, moreover, consequently, thus, therefore, pivotal, robust, leverage, delve, seamless, groundbreaking. Vary sentence lengths dramatically.';

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemContent },
        { role: 'user', content: prompt }
      ],
      temperature: 0.9,
      frequency_penalty: 0.5,
    })
  });

  const data = await response.json();
  if (data.choices?.[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  } else {
    throw new Error(data.error?.message || 'Invalid API response from Groq');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AI SENTENCE REWRITER — Anti-AI Detection Focused (also double-passed)
// ─────────────────────────────────────────────────────────────────────────────
export async function rewriteSentenceWithAI({ sentence, apiKey, apiProvider = 'gemini', selectedModel = 'gemini-2.5-flash' }) {
  if (!sentence || sentence.trim() === '') return [];

  const ANTI_AI_PROMPT = `You are a human writing expert. Your job is to rewrite ONE sentence 3 different ways so it sounds completely human and passes AI detection tools like GPTZero and ZeroGPT.

STRICT RULES:
- NEVER use: furthermore, moreover, consequently, thus, therefore, pivotal, paramount, meticulous, robust, cutting-edge, seamless, harness, groundbreaking, leverage, delve
- NEVER use passive voice
- USE contractions naturally (it's, don't, we've, can't, that's)
- MIX sentence lengths — some very short (4-6 words), some longer
- Sound like a real person, not a language model
- Keep every original fact and meaning exactly

Sentence:
"${sentence}"

Output ONLY this exact JSON (no markdown, no code fences):
[
  {"label": "Casual & Direct", "text": "SHORT punchy rewrite here — max 15 words if possible"},
  {"label": "Academic Natural", "text": "Precise but human rewrite, no formal AI openers"},
  {"label": "Journalistic", "text": "Fact-first active voice rewrite"}
]`;

  if (!apiKey || apiKey.trim() === '' || apiProvider === 'built-in') {
    return null; // No API key configured
  }

  let rawText = '';

  try {
    if (apiProvider === 'gemini') {
      const targetModel = selectedModel || 'gemini-2.5-flash';
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: ANTI_AI_PROMPT }] }],
            generationConfig: { temperature: 0.95, topP: 0.95 }
          })
        }
      );
      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        rawText = data.candidates[0].content.parts[0].text.trim();
      } else {
        throw new Error(data.error?.message || 'Gemini API error');
      }
    } else if (apiProvider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: selectedModel || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You rewrite sentences to sound human and pass AI detection. Always output valid JSON array only.' },
            { role: 'user', content: ANTI_AI_PROMPT }
          ],
          temperature: 0.95,
          frequency_penalty: 0.7,
        })
      });
      const data = await response.json();
      if (data.choices?.[0]?.message?.content) {
        rawText = data.choices[0].message.content.trim();
      } else {
        throw new Error(data.error?.message || 'OpenAI API error');
      }
    } else if (apiProvider === 'groq') {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: selectedModel || 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: 'You rewrite sentences to sound human and pass AI detection. Always output valid JSON array only.' },
            { role: 'user', content: ANTI_AI_PROMPT }
          ],
          temperature: 0.95,
          frequency_penalty: 0.6,
        })
      });
      const data = await response.json();
      if (data.choices?.[0]?.message?.content) {
        rawText = data.choices[0].message.content.trim();
      } else {
        throw new Error(data.error?.message || 'Groq API error');
      }
    }
  } catch (err) {
    console.error('AI sentence rewrite failed:', err);
    throw err;
  }

  // Parse JSON response — strip any markdown fences if present
  const jsonMatch = rawText.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed)) {
        // Double-pass each rewrite through local engine too
        return parsed.map(item => ({
          label: item.label,
          text: processTextByMode(item.text, 'humanize')
        }));
      }
    } catch { /* fall through */ }
  }
  return [];
}
