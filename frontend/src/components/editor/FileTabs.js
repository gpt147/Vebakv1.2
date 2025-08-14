import React from 'react';
import { LANGUAGES } from '../../utils/constants';

const FileTabs = ({ files, openTabs, activeFileIndex, onFileSelect, onTabClose }) => {
  const getFileIcon = (filePath) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    return LANGUAGES[ext]?.icon || LANGUAGES.default.icon;
  };

  const getFileColor = (filePath) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    return LANGUAGES[ext]?.color || LANGUAGES.default.color;
  };

  return (
    <div style={{
      display: 'flex',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-cyber)',
      overflowX: 'auto',
      flexShrink: 0
    }}>
      {openTabs.map(tabIndex => {
        const file = files[tabIndex];
        if (!file) return null;
        
        const isActive = tabIndex === activeFileIndex;
        const fileName = file.path.split('/').pop();

        return (
          <div 
            key={tabIndex}
            style={{
              display: 'flex',
              alignItems: 'center',
              minWidth: '120px',
              maxWidth: '200px',
              background: isActive ? 'var(--bg-primary)' : 'var(--bg-tertiary)',
              borderRight: '1px solid var(--border-cyber)',
              borderBottom: isActive ? '2px solid var(--accent-cyan)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <button
              onClick={() => onFileSelect(tabIndex)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                background: 'transparent',
                border: 'none',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '0.8rem',
                cursor: 'pointer',
                overflow: 'hidden'
              }}
            >
              <span style={{ 
                color: getFileColor(file.path),
                fontSize: '1rem',
                flexShrink: 0
              }}>
                {getFileIcon(file.path)}
              </span>
              <span style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {fileName}
              </span>
            </button>
            
            <button
              onClick={() => onTabClose(tabIndex)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                padding: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.9rem',
                lineHeight: 1,
                transition: 'all 0.2s ease',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.target.style.color = 'var(--accent-magenta)';
                e.target.style.background = 'rgba(255, 0, 128, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = 'var(--text-muted)';
                e.target.style.background = 'none';
              }}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default FileTabs;