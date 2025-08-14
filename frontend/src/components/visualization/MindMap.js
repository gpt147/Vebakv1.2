import React, { useEffect, useRef, useState } from 'react';

const MindMap = ({ aiResult }) => {
  const containerRef = useRef(null);
  const [mermaidLoaded, setMermaidLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load Mermaid dynamically
    const loadMermaid = async () => {
      try {
        if (window.mermaid) {
          setMermaidLoaded(true);
          return;
        }

        // Import mermaid
        const mermaid = await import('mermaid');
        
        // Initialize mermaid with cyber theme
        mermaid.default.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            primaryColor: '#00f5ff',
            primaryTextColor: '#ffffff',
            primaryBorderColor: '#00f5ff',
            lineColor: '#667eea',
            secondaryColor: '#764ba2',
            tertiaryColor: '#1a1a2e',
            background: '#0a0a0f',
            mainBkg: '#1a1a2e',
            secondBkg: '#16213e',
            tertiaryBkg: '#0a0a0f'
          },
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis'
          }
        });

        window.mermaid = mermaid.default;
        setMermaidLoaded(true);
      } catch (err) {
        console.error('Failed to load Mermaid:', err);
        setError('Failed to load visualization engine');
      }
    };

    loadMermaid();
  }, []);

  useEffect(() => {
    if (!mermaidLoaded || !aiResult?.mind_map || !containerRef.current) return;

    const renderDiagram = async () => {
      try {
        const element = containerRef.current;
        element.innerHTML = '';

        // Create a unique ID for the diagram
        const diagramId = `mermaid-${Date.now()}`;
        
        // Render the diagram
        const { svg } = await window.mermaid.render(diagramId, aiResult.mind_map);
        
        // Insert the SVG
        element.innerHTML = svg;
        
        // Style the SVG for cyber theme
        const svgElement = element.querySelector('svg');
        if (svgElement) {
          svgElement.style.background = 'var(--bg-primary)';
          svgElement.style.border = '1px solid var(--border-cyber)';
          svgElement.style.borderRadius = '12px';
          svgElement.style.padding = '20px';
          svgElement.style.width = '100%';
          svgElement.style.height = 'auto';
        }

      } catch (err) {
        console.error('Failed to render mind map:', err);
        setError('Failed to generate mind map visualization');
      }
    };

    renderDiagram();
  }, [mermaidLoaded, aiResult?.mind_map]);

  if (error) {
    return (
      <div style={{ 
        padding: '2rem',
        textAlign: 'center',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div className="cyber-panel" style={{ padding: '2rem', maxWidth: '400px' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
          <h3 className="neon-text" style={{ marginBottom: '1rem' }}>
            Visualization Error
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {error}
          </p>
          <button 
            className="cyber-button"
            onClick={() => {
              setError(null);
              window.location.reload();
            }}
          >
            🔄 RETRY
          </button>
        </div>
      </div>
    );
  }

  if (!aiResult?.mind_map) {
    return (
      <div style={{ 
        padding: '2rem',
        textAlign: 'center',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div className="cyber-panel" style={{ padding: '3rem', maxWidth: '500px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
          <h3 className="cyber-title" style={{ marginBottom: '1rem' }}>
            Neural Structure Map
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Generate a project to visualize its neural architecture and component relationships
          </p>
          <div className="cyber-panel" style={{ 
            padding: '1rem',
            background: 'rgba(0, 245, 255, 0.05)',
            border: '1px solid rgba(0, 245, 255, 0.2)'
          }}>
            <div className="neon-text" style={{ fontSize: '0.9rem' }}>
              🧠 AI will analyze your project structure<br/>
              🔗 Map component relationships<br/>
              📊 Generate interactive mind map
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!mermaidLoaded) {
    return (
      <div style={{ 
        padding: '2rem',
        textAlign: 'center',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔄</div>
          <div className="neon-text">Loading Neural Visualization Engine...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '2rem',
      height: '100%',
      overflow: 'auto',
      background: 'var(--bg-primary)'
    }}>
      <div style={{ marginBottom: '2rem' }}>
        <h3 className="cyber-title" style={{ 
          fontSize: '1.5rem',
          marginBottom: '0.5rem'
        }}>
          🗺️ Project Neural Map
        </h3>
        <p style={{ 
          color: 'var(--text-secondary)',
          fontSize: '0.9rem'
        }}>
          Interactive visualization of your project's architecture and component relationships
        </p>
      </div>

      <div 
        ref={containerRef}
        className="cyber-panel"
        style={{
          minHeight: '400px',
          padding: '1rem',
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-cyber)',
          borderRadius: '12px',
          overflow: 'auto'
        }}
      />

      {/* Mind Map Controls */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginTop: '1rem',
        justifyContent: 'center'
      }}>
        <button 
          className="cyber-button"
          onClick={() => {
            const svg = containerRef.current?.querySelector('svg');
            if (svg) {
              const svgData = new XMLSerializer().serializeToString(svg);
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              const img = new Image();
              img.onload = function() {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                const pngFile = canvas.toDataURL('image/png');
                const downloadLink = document.createElement('a');
                downloadLink.download = 'vebak-mind-map.png';
                downloadLink.href = pngFile;
                downloadLink.click();
              };
              img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
            }
          }}
          style={{ fontSize: '0.8rem' }}
        >
          💾 SAVE MAP
        </button>
        
        <button 
          className="cyber-button"
          onClick={() => {
            if (containerRef.current) {
              containerRef.current.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
              });
            }
          }}
          style={{ fontSize: '0.8rem' }}
        >
          🎯 CENTER VIEW
        </button>
      </div>
    </div>
  );
};

export default MindMap;