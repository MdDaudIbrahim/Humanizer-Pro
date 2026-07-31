import React from 'react';
import { Sun, Moon, Settings, RotateCcw, ShieldCheck, Mic } from 'lucide-react';

export default function Navbar({ theme, toggleTheme, onOpenSettings, onOpenVoiceCalibration, onClearAll, voiceCalibration }) {
  return (
    <header className="glass-panel navbar-container" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '0.75rem 1.5rem', marginBottom: '1.25rem', position: 'relative', zIndex: 10 }}>
      <div className="navbar-inner" style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        
        {/* Brand Logo & Normal White Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Logo Container */}
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border-color-hover)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            flexShrink: 0
          }}>
            <img
              src="/logo.png"
              alt="Humanizer Pro Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {/* Normal Clean White Title */}
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
                Humanizer Pro
              </h1>

              <span style={{
                background: 'rgba(16, 185, 129, 0.15)',
                color: '#34d399',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                padding: '2px 8px',
                fontSize: '0.68rem',
                fontWeight: 700,
                borderRadius: '9999px',
                letterSpacing: '0.03em',
                whiteSpace: 'nowrap'
              }}>
                <ShieldCheck size={12} style={{ display: 'inline', marginRight: '4px' }} />
                3-Pass Anti-AI
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }} className="btn-text-hide-mobile">
              Professional Anti-AI Detection Engine & Voice Calibration
            </p>
          </div>

        </div>

        {/* Actions & Settings */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          
          {/* Voice Calibration Trigger */}
          <button
            onClick={onOpenVoiceCalibration}
            className={`btn btn-sm ${voiceCalibration?.isCalibrated ? 'btn-primary' : 'btn-secondary'}`}
            title="Calibrate writing style from your own sample text"
            style={{ borderRadius: '9999px', padding: '0.4rem 0.85rem' }}
          >
            <Mic size={15} />
            <span className="btn-text-hide-mobile">{voiceCalibration?.isCalibrated ? 'Voice Active' : 'Calibrate Voice'}</span>
          </button>

          <button 
            onClick={onClearAll} 
            className="btn btn-ghost btn-sm"
            title="Clear all text"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw size={15} />
            <span className="btn-text-hide-mobile">Clear</span>
          </button>

          <button 
            onClick={onOpenSettings} 
            className="btn btn-secondary btn-sm"
            title="API Key & Engine Settings"
          >
            <Settings size={15} />
            <span className="btn-text-hide-mobile">Settings</span>
          </button>

          <button 
            onClick={toggleTheme} 
            className="btn btn-secondary btn-icon"
            style={{ width: '34px', height: '34px' }}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#6366f1" />}
          </button>
        </div>

      </div>
    </header>
  );
}
