import React from 'react';
import { APP_CONFIG } from '../../utils/constants';

const Header = ({ showSidebar, onToggleSidebar, onShowSettings, theme, aiStatus }) => {
  const getStatusIndicator = () => {
    switch (aiStatus) {
      case 'processing':
        return <span className="status-processing">🧠 AI ACTIVE</span>;
      case 'error':
        return <span className="status-error">⚠️ ERROR</span>;
      default:
        return <span className="status-online">🟢 ONLINE</span>;
    }
  };

  return (
    <header className="cyber-panel" style={{ 
      padding: '1rem 1.5rem',
      marginBottom: 0,
      borderRadius: 0,
      borderBottom: '2px solid rgba(0, 245, 255, 0.3)',
      backdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            className="cyber-button"
            onClick={onToggleSidebar}
            style={{ padding: '0.5rem', minWidth: 'auto' }}
          >
            ☰
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 className="cyber-title" style={{ 
              margin: 0, 
              fontSize: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{ fontSize: '1.2em' }}>🚀</span>
              {APP_CONFIG.name}
              <span style={{ 
                background: 'var(--gradient-neon)',
                color: 'var(--bg-primary)',
                padding: '0.2rem 0.5rem',
                borderRadius: '6px',
                fontSize: '0.6rem',
                fontWeight: '600'
              }}>
                {APP_CONFIG.version}
              </span>
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="cyber-text" style={{ 
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {getStatusIndicator()}
          </div>
          
          <button 
            className="cyber-button"
            onClick={onShowSettings}
            style={{ padding: '0.5rem 1rem' }}
          >
            ⚙️ SETTINGS
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;