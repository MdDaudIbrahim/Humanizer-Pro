import React, { useState } from 'react';
import { X, Mic, Sparkles, Check, Trash2 } from 'lucide-react';
import { calibrateVoiceFromSample } from '../services/humanizerEngine';

export default function VoiceCalibrationModal({ isOpen, onClose, voiceCalibration, onSaveCalibration, onResetCalibration }) {
  const [sampleText, setSampleText] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCalibrate = (e) => {
    e.preventDefault();
    if (!sampleText || sampleText.trim().length < 50) {
      setError('Please paste at least 2-3 sentences (minimum 50 characters) of your writing.');
      return;
    }
    setError('');
    const result = calibrateVoiceFromSample(sampleText);
    onSaveCalibration(result);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '1.5rem', animation: 'fadeIn 0.2s ease-out' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mic size={22} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Voice Calibration (Personal Style Matching)
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Current Calibration Status */}
        {voiceCalibration?.isCalibrated ? (
          <div style={{
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Check size={18} color="#34d399" />
              <div>
                <strong style={{ fontSize: '0.85rem', color: '#34d399', display: 'block' }}>Voice Profile Active</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{voiceCalibration.description}</span>
              </div>
            </div>
            <button onClick={onResetCalibration} className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-rose)' }}>
              <Trash2 size={14} />
              <span>Reset</span>
            </button>
          </div>
        ) : (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.5' }}>
            Paste 2–3 paragraphs of your own natural writing (a past email, article, or post). The humanizer engine will analyze your sentence rhythm, vocabulary, and contraction habits to match your personal writing voice.
          </p>
        )}

        {/* Form */}
        <form onSubmit={handleCalibrate}>
          <textarea
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="Paste a sample of your own natural writing here..."
            style={{
              width: '100%',
              height: '140px',
              background: 'var(--bg-input)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-sans)',
              resize: 'vertical',
              outline: 'none',
              marginBottom: '0.75rem'
            }}
          />

          {error && (
            <p style={{ fontSize: '0.78rem', color: 'var(--accent-rose)', marginBottom: '0.75rem' }}>
              {error}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Sparkles size={16} />
              <span>Calibrate Voice</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
