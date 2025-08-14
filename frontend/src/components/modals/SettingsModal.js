import React from 'react';
import { THEMES } from '../../utils/constants';

const SettingsModal = ({ settings, onSettingsChange, onClose, availableThemes }) => {
  const handleSettingChange = (key, value) => {
    onSettingsChange({ [key]: value });
  };

  return (
    <div 
      className="modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(12px)'
      }}
    >
      <div 
        className="cyber-panel"
        onClick={e => e.stopPropagation()}
        style={{
          width: '90%',
          maxWidth: '500px',
          maxHeight: '80vh',
          overflow: 'hidden',
          padding: 0
        }}
      >
        {/* Modal Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.5rem',
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-cyber)'
        }}>
          <h3 className="cyber-title" style={{ 
            margin: 0,
            fontSize: '1.2rem'
          }}>
            ⚙️ NEXUS CONFIGURATION
          </h3>
          
          <button
            className="cyber-button"
            onClick={onClose}
            style={{ 
              padding: '0.5rem',
              minWidth: 'auto',
              fontSize: '1.2rem'
            }}
          >
            ×
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ 
          padding: '2rem',
          overflow: 'auto',
          maxHeight: '60vh'
        }}>
          {/* Theme Selection */}
          <div style={{ marginBottom: '2rem' }}>
            <label className="neon-text" style={{ 
              display: 'block',
              marginBottom: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              🎨 VISUAL THEME
            </label>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: '0.75rem'
            }}>
              {availableThemes.map(theme => (
                <button
                  key={theme}
                  className={`cyber-button ${settings.theme === theme ? 'cyber-button-primary' : ''}`}
                  onClick={() => handleSettingChange('theme', theme)}
                  style={{
                    padding: '0.75rem',
                    textTransform: 'uppercase',
                    fontSize: '0.8rem',
                    fontWeight: '600'
                  }}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div style={{ marginBottom: '2rem' }}>
            <label className="neon-text" style={{ 
              display: 'block',
              marginBottom: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              📝 FONT SIZE
            </label>
            <select 
              className="cyber-input"
              value={settings.fontSize}
              onChange={(e) => handleSettingChange('fontSize', parseInt(e.target.value))}
              style={{ width: '100%' }}
            >
              <option value={12}>12px - Compact</option>
              <option value={14}>14px - Standard</option>
              <option value={16}>16px - Large</option>
              <option value={18}>18px - Extra Large</option>
              <option value={20}>20px - Accessibility</option>
            </select>
          </div>

          {/* AI Provider */}
          <div style={{ marginBottom: '2rem' }}>
            <label className="neon-text" style={{ 
              display: 'block',
              marginBottom: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              🧠 AI PROVIDER
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                className={`cyber-button ${settings.aiProvider === 'emergent' ? 'cyber-button-primary' : ''}`}
                onClick={() => handleSettingChange('aiProvider', 'emergent')}
                style={{ flex: 1 }}
              >
                🚀 EMERGENT.SH
              </button>
              <button
                className={`cyber-button ${settings.aiProvider === 'openrouter' ? 'cyber-button-primary' : ''}`}
                onClick={() => handleSettingChange('aiProvider', 'openrouter')}
                style={{ flex: 1 }}
              >
                🔀 OPENROUTER
              </button>
            </div>
          </div>

          {/* Feature Toggles */}
          <div style={{ marginBottom: '2rem' }}>
            <label className="neon-text" style={{ 
              display: 'block',
              marginBottom: '1rem',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              🎯 FEATURES
            </label>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer'
              }}>
                <input 
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: 'var(--accent-cyan)'
                  }}
                />
                <span className="cyber-text">💾 Auto-save files</span>
              </label>
              
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer'
              }}>
                <input 
                  type="checkbox"
                  checked={settings.animations}
                  onChange={(e) => handleSettingChange('animations', e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: 'var(--accent-cyan)'
                  }}
                />
                <span className="cyber-text">✨ Neural animations</span>
              </label>
              
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer'
              }}>
                <input 
                  type="checkbox"
                  checked={settings.holographicEffects}
                  onChange={(e) => handleSettingChange('holographicEffects', e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: 'var(--accent-cyan)'
                  }}
                />
                <span className="cyber-text">🔮 Holographic effects</span>
              </label>
            </div>
          </div>

          {/* System Info */}
          <div className="cyber-panel" style={{
            padding: '1rem',
            background: 'rgba(0, 245, 255, 0.05)',
            border: '1px solid rgba(0, 245, 255, 0.2)'
          }}>
            <div className="neon-text" style={{ 
              fontSize: '0.8rem',
              marginBottom: '0.5rem',
              fontWeight: '600'
            }}>
              🔧 SYSTEM STATUS
            </div>
            <div style={{ 
              fontSize: '0.7rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.4'
            }}>
              • Vebak V-Next 2.0.0<br/>
              • Emergent.sh Integration: Active<br/>
              • Neural Processing: Online<br/>
              • Termux Optimized: Enabled
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '1rem',
          padding: '1.5rem',
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-cyber)'
        }}>
          <button 
            className="cyber-button"
            onClick={onClose}
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;