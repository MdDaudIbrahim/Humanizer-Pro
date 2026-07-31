import React, { useState } from 'react';
import { Copy, Check, Download, RefreshCw, Eye, Sparkles, Undo2, Redo2, Edit3, MousePointer, ShieldCheck } from 'lucide-react';
import { computeWordDiff } from '../services/diffService';
import { computeAIRiskScore } from '../services/humanizerEngine';

export default function OutputPane({
  outputText,
  inputText,
  isLoading,
  onReParaphrase,
  onWordClick,
  onChangeOutputText,
  analytics,
  canUndo,
  canRedo,
  onUndo,
  onRedo
}) {
  const [copied, setCopied] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputText) return;
    try {
      const fileName = 'humanized_text.txt';
      const blob = new Blob([outputText], { type: 'application/octet-stream;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  // Extract full sentence containing a specific word
  const getSentenceForWord = (targetWord) => {
    if (!outputText || !targetWord) return outputText;
    const sentences = outputText.match(/[^.!?]+[.!?]+/g) || [outputText];
    const match = sentences.find(s => s.toLowerCase().includes(targetWord.toLowerCase().trim()));
    return match ? match.trim() : sentences[0] || outputText;
  };

  // Render clickable interactive words
  const renderInteractiveText = () => {
    if (!outputText) return null;

    if (showDiff && inputText) {
      const diffs = computeWordDiff(inputText, outputText);
      return (
        <div style={{ lineHeight: '1.8' }}>
          {diffs.map((part, index) => {
            const sentenceContext = getSentenceForWord(part.value);
            if (part.type === 'added') {
              return (
                <span key={index} className="diff-added" onClick={(e) => onWordClick(part.value, sentenceContext, e)}>
                  {part.value}{' '}
                </span>
              );
            } else if (part.type === 'removed') {
              return (
                <span key={index} className="diff-removed">
                  {part.value}{' '}
                </span>
              );
            } else {
              return (
                <span key={index} className="word-interactive" onClick={(e) => onWordClick(part.value, sentenceContext, e)}>
                  {part.value}{' '}
                </span>
              );
            }
          })}
        </div>
      );
    }

    const words = outputText.split(/(\s+)/);
    return (
      <div style={{ lineHeight: '1.8' }}>
        {words.map((word, index) => {
          if (word.trim() === '') return word;
          const sentenceContext = getSentenceForWord(word);
          return (
            <span
              key={index}
              className="word-interactive"
              onClick={(e) => onWordClick(word, sentenceContext, e)}
              title="Click for synonyms & sentence rewrites"
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  };

  const riskScore = outputText ? computeAIRiskScore(outputText) : null;

  return (
    <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '480px', padding: '1.25rem' }}>
      
      {/* Pane Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} color="var(--accent-secondary)" />
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Humanized & Paraphrased Output
          </h2>
          {/* Detection Risk Badge */}
          {riskScore && (
            <span
              title={`AI Detection Risk: ${riskScore.label} (${riskScore.percent}% estimated AI likelihood)\nBased on: AI vocabulary density, sentence burstiness, passive voice ratio, discourse marker analysis`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '9999px',
                background:
                  riskScore.label === 'Low' ? 'rgba(16, 185, 129, 0.15)' :
                  riskScore.label === 'Medium' ? 'rgba(251, 191, 36, 0.15)' :
                  'rgba(239, 68, 68, 0.15)',
                color:
                  riskScore.label === 'Low' ? '#10b981' :
                  riskScore.label === 'Medium' ? '#f59e0b' :
                  '#ef4444',
                border: `1px solid ${
                  riskScore.label === 'Low' ? 'rgba(16, 185, 129, 0.3)' :
                  riskScore.label === 'Medium' ? 'rgba(251, 191, 36, 0.3)' :
                  'rgba(239, 68, 68, 0.3)'
                }`,
                cursor: 'default',
                userSelect: 'none',
                letterSpacing: '0.01em'
              }}
            >
              <ShieldCheck size={11} />
              {riskScore.emoji} {riskScore.label} Risk
            </span>
          )}
        </div>

        {/* Header Actions (Undo, Redo, Mode Switch, Diff Toggle) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="btn btn-secondary btn-sm"
            style={{ padding: '4px 8px', opacity: canUndo ? 1 : 0.4, cursor: canUndo ? 'pointer' : 'not-allowed' }}
            title="Undo last edit (Ctrl+Z)"
          >
            <Undo2 size={14} />
            <span>Undo</span>
          </button>

          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="btn btn-secondary btn-sm"
            style={{ padding: '4px 8px', opacity: canRedo ? 1 : 0.4, cursor: canRedo ? 'pointer' : 'not-allowed' }}
            title="Redo edit (Ctrl+Y)"
          >
            <Redo2 size={14} />
            <span>Redo</span>
          </button>

          {/* Toggle Direct Edit Mode vs Interactive Synonyms Mode */}
          {outputText && (
            <button
              onClick={() => {
                setIsEditMode(!isEditMode);
                if (showDiff) setShowDiff(false);
              }}
              className={`btn btn-sm ${isEditMode ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.75rem', borderRadius: '9999px' }}
              title={isEditMode ? 'Switch to Interactive Synonyms Mode' : 'Switch to Direct Text Editing'}
            >
              {isEditMode ? <MousePointer size={14} /> : <Edit3 size={14} />}
              <span>{isEditMode ? 'Interactive Mode' : 'Edit Text'}</span>
            </button>
          )}

          {outputText && !isEditMode && (
            <button
              onClick={() => setShowDiff(!showDiff)}
              className={`btn btn-sm ${showDiff ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.75rem', borderRadius: '9999px' }}
              title="Highlight changed vs original words"
            >
              <Eye size={14} />
              <span>{showDiff ? 'Hide Diff' : 'Highlight Changes'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Output Box (Textarea when editing, Interactive Div when viewing) */}
      <div
        style={{
          width: '100%',
          flex: 1,
          minHeight: '260px',
          background: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: isEditMode ? '0' : '1rem',
          fontSize: '0.95rem',
          fontFamily: 'var(--font-sans)',
          overflowY: 'auto',
          position: 'relative'
        }}
      >
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem', padding: '1rem' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%' }} className="animate-spin" />
            <p className="shimmer-text" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
              Applying 6-layer deep humanization engine...
            </p>
          </div>
        ) : isEditMode ? (
          <textarea
            value={outputText}
            onChange={(e) => onChangeOutputText(e.target.value)}
            placeholder="Edit your output text directly..."
            style={{
              width: '100%',
              height: '100%',
              minHeight: '260px',
              background: 'transparent',
              color: 'var(--text-primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              fontSize: '0.95rem',
              lineHeight: '1.8',
              fontFamily: 'var(--font-sans)',
              resize: 'none',
              outline: 'none'
            }}
          />
        ) : outputText ? (
          renderInteractiveText()
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            <Sparkles size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>Your humanized output will appear here</p>
            <p style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>Paste text on the left and click "Humanize & Paraphrase"</p>
          </div>
        )}
      </div>

      {/* Pane Footer / Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        
        {/* Output Metrics */}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{analytics.words}</strong> words | {analytics.characters} chars
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {outputText && (
            <>
              <button onClick={onReParaphrase} className="btn btn-secondary btn-sm" title="Re-paraphrase text">
                <RefreshCw size={14} />
                <span>Re-paraphrase</span>
              </button>

              <button onClick={handleDownload} className="btn btn-secondary btn-sm" title="Download text file (.txt)">
                <Download size={14} />
                <span>Export .txt</span>
              </button>

              <button onClick={handleCopy} className="btn btn-primary btn-sm" style={{ minWidth: '90px' }}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </>
          )}
        </div>

      </div>

    </div>
  );
}
