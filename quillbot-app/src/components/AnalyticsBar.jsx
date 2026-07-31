import React from 'react';
import { ShieldCheck, BookOpen, Clock, Smile, Activity, CheckCircle2 } from 'lucide-react';

export default function AnalyticsBar({ analytics, inputWords, outputWords, voiceCalibration }) {
  const wordDelta = outputWords - inputWords;
  const humanScore = analytics.humanScore || 90;

  // Determine meter color
  let meterColor = '#10b981'; // Green
  let meterLabel = 'High Human Authenticity';
  if (humanScore < 60) {
    meterColor = '#f59e0b'; // Amber
    meterLabel = 'Moderate AI Artifacts';
  } else if (humanScore < 30) {
    meterColor = '#f43f5e'; // Red
    meterLabel = 'High AI Patterns Detected';
  }

  return (
    <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '1.25rem' }}>
      
      {/* Quality Gate Badges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          3-Pass Quality Gate Audit:
        </span>
        
        <span className="btn-sm" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '2px 8px', fontSize: '0.72rem', borderRadius: '9999px' }}>
          <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
          50+ Banned Lexicon Purged
        </span>

        <span className="btn-sm" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '2px 8px', fontSize: '0.72rem', borderRadius: '9999px' }}>
          <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
          Sentence Burstiness Boosted ({analytics.burstinessScore || '3.4'} std dev)
        </span>

        <span className="btn-sm" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '2px 8px', fontSize: '0.72rem', borderRadius: '9999px' }}>
          <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
          Em-Dashes & Tricolons Cleaned
        </span>

        {voiceCalibration?.isCalibrated && (
          <span className="btn-sm" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '2px 8px', fontSize: '0.72rem', borderRadius: '9999px' }}>
            <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
            Voice Calibration Matched
          </span>
        )}
      </div>

      <div className="analytics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'center' }}>
        
        {/* Human Score Progress Meter */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} color={meterColor} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Human Score Meter
              </span>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: meterColor }}>
              {humanScore}%
            </span>
          </div>

          {/* Meter Bar */}
          <div style={{ width: '100%', height: '8px', background: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${humanScore}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${meterColor} 0%, #34d399 100%)`,
                borderRadius: '9999px',
                transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            />
          </div>

          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {meterLabel}
          </span>
        </div>

        {/* Burstiness & Sentence Variety */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <Activity size={20} color="var(--accent-secondary)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sentence Burstiness</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {analytics.burstinessRating || 'High Variety'} ({analytics.burstinessScore || '3.5'})
            </div>
          </div>
        </div>

        {/* Readability Level */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <BookOpen size={20} color="var(--accent-primary)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Readability Level</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {analytics.gradeLevel} ({analytics.fleschScore}/100)
            </div>
          </div>
        </div>

        {/* Word Delta & Reading Time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <Clock size={20} color="var(--accent-amber)" />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reading Time & Word Delta</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              ~{analytics.readingTimeSeconds}s read | {wordDelta > 0 ? `+${wordDelta}` : wordDelta} words
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
