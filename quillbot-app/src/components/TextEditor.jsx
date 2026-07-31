import React, { useState } from 'react';
import { Clipboard, Trash2, FileText, Sparkles, Upload } from 'lucide-react';
import mammoth from 'mammoth';

const SAMPLES = [
  {
    title: 'RMG Supply Chain Abstract',
    text: `The Ready-Made Garment (RMG) industry is the largest export-oriented sector in Bangladesh and plays a crucial role in the country's economic development. However, increasing supply chain uncertainties, including port congestion, shipment delays, logistics constraints, and exchange-rate fluctuations, significantly affect export performance and operational efficiency. This study proposes an explainable machine learning framework for predicting supply chain disruptions using historical records. Experimental results demonstrate that CatBoost achieved the best overall performance, serving as a pivotal milestone.`
  },
  {
    title: 'AI Essay Sample',
    text: `In today's fast-paced world, technology delves deep into the very tapestry of modern society, serving as a beacon of innovation. It is not just about convenience, it is about transformation. Needless to say, AI boasts impressive capabilities in a wide variety of industries, showcasing unprecedented efficiency.`
  },
  {
    title: 'Business Update Sample',
    text: `I hope this email finds you well. Let's dive in! We are thrilled to announce that our team is spearheading a new initiative nestled in our core strategy. It is important to note that our Q3 results feature a vibrant growth trajectory.`
  }
];

export default function TextEditor({
  text,
  onChangeText,
  onParaphrase,
  isLoading,
  analytics,
  onClear
}) {
  const [isFileReading, setIsFileReading] = useState(false);

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText) onChangeText(clipText);
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    setIsFileReading(true);

    if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const arrayBuffer = event.target.result;
          const result = await mammoth.extractRawText({ arrayBuffer });
          if (result.value) {
            onChangeText(result.value.trim());
          } else {
            alert('The uploaded Word document appears to be empty.');
          }
        } catch (err) {
          console.error('Failed to parse .docx file:', err);
          alert('Could not parse Word document. Please ensure it is a valid .docx file.');
        } finally {
          setIsFileReading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        onChangeText(event.target.result);
        setIsFileReading(false);
      };
      reader.readAsText(file);
    }

    // Reset input so same file can be uploaded again if needed
    e.target.value = '';
  };

  return (
    <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '480px', padding: '1.25rem' }}>
      
      {/* Editor Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={18} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Input Text
          </h2>
        </div>

        {/* Preset Samples */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Presets:</span>
          {SAMPLES.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => onChangeText(sample.text)}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'var(--bg-tertiary)' }}
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea */}
      <textarea
        value={text}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder="Paste your AI-generated text or upload a .docx / .txt file here..."
        style={{
          width: '100%',
          flex: 1,
          minHeight: '260px',
          background: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          fontSize: '0.95rem',
          lineHeight: '1.6',
          fontFamily: 'var(--font-sans)',
          resize: 'vertical',
          outline: 'none',
          transition: 'border-color 0.2s'
        }}
        onFocus={(e) => e.target.style.borderColor = 'var(--border-color-active)'}
        onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
      />

      {/* Editor Footer / Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        
        {/* Actions (Paste, Clear, Upload) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button onClick={handlePaste} className="btn btn-secondary btn-sm" title="Paste from clipboard">
            <Clipboard size={14} />
            <span>Paste</span>
          </button>

          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }} title="Upload .docx, .txt, or .md document">
            <Upload size={14} className={isFileReading ? 'animate-spin' : ''} />
            <span>{isFileReading ? 'Extracting...' : 'Upload'}</span>
            <input type="file" accept=".txt,.md,.doc,.docx" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>

          {text && (
            <button onClick={onClear} className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-rose)' }} title="Clear text">
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Counter & Main Action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>{analytics.words}</strong> words | {analytics.characters} chars
          </div>

          <button
            onClick={onParaphrase}
            disabled={isLoading || !text.trim()}
            className="btn btn-primary"
            style={{
              padding: '0.6rem 1.4rem',
              opacity: isLoading || !text.trim() ? 0.6 : 1,
              cursor: isLoading || !text.trim() ? 'not-allowed' : 'pointer'
            }}
          >
            <Sparkles size={18} className={isLoading ? 'animate-spin' : ''} />
            <span>{isLoading ? 'Processing...' : 'Humanize & Paraphrase'}</span>
          </button>
        </div>

      </div>

    </div>
  );
}
