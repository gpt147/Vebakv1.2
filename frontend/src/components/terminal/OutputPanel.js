import React, { useEffect, useRef } from 'react';

const OutputPanel = ({ content, onClear }) => {
  const terminalRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to bottom when new content is added
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [content]);

  const formatOutput = (text) => {
    if (!text) return '';
    
    // Color coding for different log levels
    return text
      .split('\n')
      .map((line, index) => {
        let className = '';
        let processedLine = line;
        
        if (line.includes('✅') || line.includes('SUCCESS')) {
          className = 'log-success';
        } else if (line.includes('❌') || line.includes('ERROR') || line.includes('Failed')) {
          className = 'log-error';
        } else if (line.includes('⚠️') || line.includes('WARN')) {
          className = 'log-warn';
        } else if (line.includes('ℹ️') || line.includes('INFO') || line.includes('🚀') || line.includes('🔮')) {
          className = 'log-info';
        }
        
        return (
          <div key={index} className={className}>
            {processedLine}
          </div>
        );
      });
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      background: 'var(--bg-primary)'
    }}>
      {/* Terminal Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 1.5rem',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-cyber)'
      }}>
        <h3 className="neon-text" style={{ 
          margin: 0,
          fontSize: '1rem',
          fontWeight: '600'
        }}>
          💻 NEURAL TERMINAL
        </h3>
        
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{
            display: 'flex',
            gap: '0.25rem'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: 'var(--accent-magenta)'
            }} />
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: 'var(--accent-yellow)'
            }} />
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: 'var(--accent-green)'
            }} />
          </div>
          
          <button 
            className="cyber-button"
            onClick={onClear}
            style={{ 
              padding: '0.5rem 1rem',
              fontSize: '0.8rem'
            }}
          >
            CLEAR
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      <div 
        ref={terminalRef}
        className="cyber-terminal"
        style={{
          flex: 1,
          padding: '1.5rem',
          overflow: 'auto',
          fontFamily: "'Fira Code', 'JetBrains Mono', 'Monaco', monospace",
          fontSize: '0.85rem',
          lineHeight: '1.4',
          background: 'var(--bg-primary)',
          border: 'none'
        }}
      >
        {content ? (
          <pre style={{ 
            margin: 0, 
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            color: 'var(--accent-green)'
          }}>
            {formatOutput(content)}
          </pre>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '200px',
            flexDirection: 'column',
            color: 'var(--text-muted)',
            fontStyle: 'italic'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>💻</div>
            <div>Terminal ready for output...</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
              Execute code or generate projects to see activity here
            </div>
          </div>
        )}
      </div>

      {/* Terminal Footer - Status Bar */}
      <div style={{
        padding: '0.5rem 1.5rem',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-cyber)',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <span>Lines: {content ? content.split('\n').length : 0}</span>
        <span className="neon-text">VEBAK NEXUS v2.0</span>
      </div>
    </div>
  );
};

export default OutputPanel;