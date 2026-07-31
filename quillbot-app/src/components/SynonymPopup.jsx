import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, BookOpen, Layers, Wand2, AlertCircle, Settings, Loader2, Check } from 'lucide-react';
import { fetchUniversalSynonyms, generateSentenceVariations } from '../services/datamuseService';
import { rewriteSentenceWithAI } from '../services/aiService';

export default function SynonymPopup({
  targetWord,
  targetSentence,
  position,
  onClose,
  onSelectSynonym,
  onReplaceSentence,
  // API settings passed from App
  apiKey,
  apiProvider,
  selectedModel,
  onOpenSettings
}) {
  const popupRef = useRef(null);
  const [activeTab, setActiveTab] = useState('synonyms'); // 'synonyms' | 'sentences' | 'ai'
  const [synonyms, setSynonyms] = useState([]);
  const [loadingSynonyms, setLoadingSynonyms] = useState(false);

  // AI Rewrite state
  const [aiRewrites, setAiRewrites] = useState(null);  // null=idle, []=empty, [{label,text},...]=results
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [appliedIdx, setAppliedIdx] = useState(null);

  const sentenceVariations = generateSentenceVariations(targetSentence || targetWord);
  const hasApiKey = apiKey && apiKey.trim() !== '' && apiProvider !== 'built-in';

  useEffect(() => {
    function handleClickOutside(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Reset AI state when sentence changes
  useEffect(() => {
    setAiRewrites(null);
    setAiError('');
    setAppliedIdx(null);
  }, [targetSentence]);

  // Fetch real-time synonyms from Datamuse API whenever targetWord changes
  useEffect(() => {
    if (!targetWord) return;
    let isMounted = true;
    setLoadingSynonyms(true);

    fetchUniversalSynonyms(targetWord).then(results => {
      if (isMounted) {
        setSynonyms(results);
        setLoadingSynonyms(false);
      }
    });

    return () => { isMounted = false; };
  }, [targetWord]);

  const handleAIRewrite = async () => {
    if (!targetSentence) return;
    setAiLoading(true);
    setAiError('');
    setAiRewrites(null);

    try {
      const results = await rewriteSentenceWithAI({
        sentence: targetSentence,
        apiKey,
        apiProvider,
        selectedModel
      });

      if (results === null) {
        setAiError('no-key');
      } else if (results.length === 0) {
        setAiError('empty');
      } else {
        setAiRewrites(results);
      }
    } catch (err) {
      setAiError(err.message || 'API request failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAIRewrite = (rewrite, idx) => {
    onReplaceSentence(targetSentence, rewrite.text);
    setAppliedIdx(idx);
    setTimeout(() => onClose(), 800);
  };

  if (!targetWord || !position) return null;

  // Provider label for display
  const providerLabel = apiProvider === 'gemini' ? 'Gemini' : apiProvider === 'openai' ? 'OpenAI' : apiProvider === 'groq' ? 'Groq' : 'AI';

  return (
    <div
      ref={popupRef}
      className="glass-panel"
      style={{
        position: 'fixed',
        top: `${Math.min(window.innerHeight - 400, Math.max(10, position.top + 24))}px`,
        left: `${Math.min(window.innerWidth - 400, Math.max(10, position.left))}px`,
        zIndex: 2000,
        width: '380px',
        padding: '0.85rem',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-color-active)',
        animation: 'fadeIn 0.15s ease-out'
      }}
    >
      {/* Popover Header & Close */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Sparkles size={16} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            "{targetWord}"
          </span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '0.75rem', background: 'var(--bg-tertiary)', padding: '3px', borderRadius: 'var(--radius-sm)' }}>
        <button
          onClick={() => setActiveTab('synonyms')}
          className={`btn btn-sm ${activeTab === 'synonyms' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1, fontSize: '0.7rem', padding: '3px 4px', borderRadius: 'var(--radius-sm)' }}
        >
          <BookOpen size={11} />
          <span>Synonyms</span>
        </button>

        <button
          onClick={() => setActiveTab('sentences')}
          className={`btn btn-sm ${activeTab === 'sentences' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ flex: 1, fontSize: '0.7rem', padding: '3px 4px', borderRadius: 'var(--radius-sm)' }}
        >
          <Layers size={11} />
          <span>Rewrites</span>
        </button>

        {/* AI Rewrite Tab — highlighted */}
        <button
          onClick={() => { setActiveTab('ai'); if (!aiRewrites && !aiLoading) handleAIRewrite(); }}
          className={`btn btn-sm ${activeTab === 'ai' ? 'btn-primary' : 'btn-ghost'}`}
          style={{
            flex: 1.2,
            fontSize: '0.7rem',
            padding: '3px 4px',
            borderRadius: 'var(--radius-sm)',
            background: activeTab !== 'ai' ? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(16,185,129,0.12))' : undefined,
            border: activeTab !== 'ai' ? '1px solid rgba(99,102,241,0.3)' : undefined,
            color: activeTab !== 'ai' ? 'var(--accent-primary)' : undefined,
          }}
          title={hasApiKey ? `Rewrite with ${providerLabel} (${selectedModel})` : 'Add an API key in Settings to enable AI rewriting'}
        >
          <Wand2 size={11} />
          <span>✨ AI Rewrite</span>
        </button>
      </div>

      {/* Tab 1: Universal Synonyms */}
      {activeTab === 'synonyms' && (
        <div>
          {loadingSynonyms ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <div style={{ width: '16px', height: '16px', border: '2px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%' }} className="animate-spin" />
              <span>Fetching Datamuse Thesaurus...</span>
            </div>
          ) : synonyms.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', maxHeight: '180px', overflowY: 'auto' }}>
              {synonyms.map((syn, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectSynonym(targetWord, syn)}
                  className="btn btn-secondary btn-sm"
                  style={{
                    fontSize: '0.78rem',
                    padding: '3px 8px',
                    borderRadius: '9999px',
                    background: 'var(--bg-card-hover)'
                  }}
                  title={`Replace "${targetWord}" with "${syn}"`}
                >
                  {syn}
                </button>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.75rem' }}>
              No direct synonyms found for "{targetWord}".
            </p>
          )}
        </div>
      )}

      {/* Tab 2: Contextual Sentence Variations */}
      {activeTab === 'sentences' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '220px', overflowY: 'auto' }}>
          {sentenceVariations.map((varItem, idx) => (
            <div
              key={idx}
              onClick={() => onReplaceSentence(targetSentence, varItem.text)}
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.6rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.background = 'var(--bg-card-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.background = 'var(--bg-tertiary)';
              }}
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '0.2rem' }}>
                {varItem.label}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-primary)', lineHeight: '1.4', margin: 0 }}>
                "{varItem.text}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: AI-Powered Sentence Rewrite */}
      {activeTab === 'ai' && (
        <div>

          {/* No API key notice */}
          {!hasApiKey && (
            <div style={{
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.3)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              alignItems: 'center',
              textAlign: 'center'
            }}>
              <AlertCircle size={22} color="#f59e0b" />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 500, margin: 0 }}>
                No API key configured
              </p>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: 0 }}>
                Add a Gemini, OpenAI, or Groq key in Settings to use AI Sentence Rewrite.
              </p>
              {onOpenSettings && (
                <button
                  onClick={() => { onClose(); onOpenSettings(); }}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '0.74rem', marginTop: '0.25rem' }}
                >
                  <Settings size={13} />
                  <span>Open Settings</span>
                </button>
              )}
            </div>
          )}

          {/* Loading state */}
          {hasApiKey && aiLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', gap: '0.75rem' }}>
              <div style={{
                width: '32px', height: '32px',
                border: '3px solid var(--border-color)',
                borderTopColor: 'var(--accent-primary)',
                borderRadius: '50%'
              }} className="animate-spin" />
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
                Asking {providerLabel} ({selectedModel}) to rewrite<br />with anti-detection focus...
              </p>
            </div>
          )}

          {/* Error state */}
          {hasApiKey && !aiLoading && aiError && aiError !== 'no-key' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center', textAlign: 'center', padding: '0.75rem' }}>
              <AlertCircle size={20} color="#ef4444" />
              <p style={{ fontSize: '0.78rem', color: '#ef4444', margin: 0 }}>
                {aiError === 'empty' ? 'AI returned no rewrites. Try again.' : `Error: ${aiError}`}
              </p>
              <button onClick={handleAIRewrite} className="btn btn-secondary btn-sm" style={{ fontSize: '0.74rem' }}>
                Retry
              </button>
            </div>
          )}

          {/* Results */}
          {hasApiKey && !aiLoading && aiRewrites && aiRewrites.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '260px', overflowY: 'auto' }}>
              {/* Provider badge */}
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.1rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Wand2 size={10} />
                Generated by {providerLabel} · {selectedModel} · Anti-AI optimized
              </div>

              {aiRewrites.map((rewrite, idx) => {
                const isApplied = appliedIdx === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => !isApplied && handleApplyAIRewrite(rewrite, idx)}
                    style={{
                      background: isApplied ? 'rgba(16,185,129,0.12)' : 'var(--bg-tertiary)',
                      border: `1px solid ${isApplied ? 'rgba(16,185,129,0.5)' : 'var(--border-color)'}`,
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.65rem',
                      cursor: isApplied ? 'default' : 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isApplied) {
                        e.currentTarget.style.borderColor = 'var(--accent-primary)';
                        e.currentTarget.style.background = 'var(--bg-card-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isApplied) {
                        e.currentTarget.style.borderColor = 'var(--border-color)';
                        e.currentTarget.style.background = 'var(--bg-tertiary)';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
                        {rewrite.label}
                      </span>
                      {isApplied ? (
                        <span style={{ fontSize: '0.65rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Check size={11} /> Applied
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Click to apply</span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: '1.5', margin: 0 }}>
                      {rewrite.text}
                    </p>
                  </div>
                );
              })}

              {/* Regenerate button */}
              <button
                onClick={handleAIRewrite}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.72rem', marginTop: '0.25rem', alignSelf: 'center' }}
              >
                <Wand2 size={12} />
                <span>Generate new rewrites</span>
              </button>
            </div>
          )}

          {/* Idle state — has key but hasn't triggered yet (shouldn't normally show) */}
          {hasApiKey && !aiLoading && !aiRewrites && !aiError && (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <button onClick={handleAIRewrite} className="btn btn-primary btn-sm">
                <Wand2 size={13} />
                <span>Generate AI Rewrites</span>
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
