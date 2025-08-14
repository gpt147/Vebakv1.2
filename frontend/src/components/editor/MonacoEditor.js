import React, { useEffect, useRef, useState } from 'react';

const MonacoEditor = ({ file, theme, fontSize, onChange }) => {
  const editorRef = useRef(null);
  const containerRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const [monaco, setMonaco] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load Monaco Editor dynamically
    const loadMonaco = async () => {
      try {
        // Load Monaco from CDN
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js';
        script.onload = () => {
          window.require.config({ 
            paths: { 
              vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' 
            } 
          });
          
          window.require(['vs/editor/editor.main'], (monacoInstance) => {
            setMonaco(monacoInstance);
            setIsLoading(false);
          });
        };
        document.head.appendChild(script);
      } catch (error) {
        console.error('Failed to load Monaco Editor:', error);
        setIsLoading(false);
      }
    };

    if (!window.monaco && !window.require) {
      loadMonaco();
    } else if (window.monaco) {
      setMonaco(window.monaco);
      setIsLoading(false);
    }
  }, []);

  // Initialize editor
  useEffect(() => {
    if (!monaco || !containerRef.current || editor) return;

    const editorTheme = theme === 'cyberpunk' || theme === 'neon' || theme === 'matrix' ? 'vs-dark' : 'vs';

    const editorInstance = monaco.editor.create(containerRef.current, {
      value: file?.content || '',
      language: getLanguageFromPath(file?.path || ''),
      theme: editorTheme,
      fontSize: fontSize || 14,
      fontFamily: "'Fira Code', 'JetBrains Mono', 'Monaco', 'Consolas', monospace",
      fontLigatures: true,
      automaticLayout: true,
      minimap: { enabled: window.innerWidth > 768 },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      lineNumbers: 'on',
      folding: true,
      selectOnLineNumbers: true,
      roundedSelection: false,
      readOnly: false,
      cursorStyle: 'line',
      mouseWheelZoom: true,
      contextmenu: true,
      copyWithSyntaxHighlighting: true,
      links: true,
      colorDecorators: true,
      codeLens: true,
      renderLineHighlight: 'line',
      renderWhitespace: 'selection',
      renderControlCharacters: false,
      bracketPairColorization: { enabled: true },
      guides: {
        bracketPairs: true,
        bracketPairsHorizontal: true,
        highlightActiveIndentation: true,
        indentation: true
      },
      suggest: {
        showMethods: true,
        showFunctions: true,
        showConstructors: true,
        showFields: true,
        showVariables: true,
        showClasses: true,
        showStructs: true,
        showInterfaces: true,
        showModules: true,
        showProperties: true,
        showEvents: true,
        showOperators: true,
        showUnits: true,
        showValues: true,
        showConstants: true,
        showEnums: true,
        showEnumMembers: true,
        showKeywords: true,
        showWords: true,
        showColors: true,
        showFiles: true,
        showReferences: true,
        showFolders: true,
        showTypeParameters: true,
        showSnippets: true,
      },
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false
      },
      parameterHints: {
        enabled: true
      },
      tabCompletion: 'on',
      acceptSuggestionOnCommitCharacter: true,
      acceptSuggestionOnEnter: 'on',
      snippetSuggestions: 'top',
      hover: {
        enabled: true,
        delay: 300
      },
      occurrencesHighlight: true,
      selectionHighlight: true,
      find: {
        seedSearchStringFromSelection: true,
        autoFindInSelection: 'never'
      }
    });

    // Define custom cyberpunk theme
    if (theme === 'cyberpunk') {
      monaco.editor.defineTheme('cyberpunk', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'comment', foreground: '#6c7293', fontStyle: 'italic' },
          { token: 'keyword', foreground: '#00f5ff', fontStyle: 'bold' },
          { token: 'string', foreground: '#39ff14' },
          { token: 'number', foreground: '#ff0080' },
          { token: 'regexp', foreground: '#bf00ff' },
          { token: 'type', foreground: '#ffff00' },
          { token: 'class', foreground: '#00f5ff' },
          { token: 'function', foreground: '#667eea' },
          { token: 'variable', foreground: '#ffffff' },
        ],
        colors: {
          'editor.background': '#0a0a0f',
          'editor.foreground': '#ffffff',
          'editorLineNumber.foreground': '#6c7293',
          'editorLineNumber.activeForeground': '#00f5ff',
          'editor.selectionBackground': '#00f5ff33',
          'editor.lineHighlightBackground': '#1a1a2e55',
          'editorCursor.foreground': '#00f5ff',
          'editorBracketMatch.background': '#00f5ff44',
          'editorBracketMatch.border': '#00f5ff',
          'editor.findMatchBackground': '#ff008066',
          'editor.findMatchHighlightBackground': '#ff008033'
        }
      });
      
      monaco.editor.setTheme('cyberpunk');
    }

    // Handle content changes
    editorInstance.onDidChangeModelContent(() => {
      if (onChange) {
        onChange(editorInstance.getValue());
      }
    });

    setEditor(editorInstance);
    editorRef.current = editorInstance;

    return () => {
      if (editorInstance) {
        editorInstance.dispose();
      }
    };
  }, [monaco, theme]);

  // Update editor content when file changes
  useEffect(() => {
    if (!editor || !file) return;

    const currentValue = editor.getValue();
    if (currentValue !== file.content) {
      editor.setValue(file.content || '');
      
      // Update language
      const language = getLanguageFromPath(file.path);
      const model = editor.getModel();
      if (model && monaco) {
        monaco.editor.setModelLanguage(model, language);
      }
    }
  }, [file, editor, monaco]);

  // Update theme
  useEffect(() => {
    if (monaco && editor) {
      const editorTheme = theme === 'cyberpunk' ? 'cyberpunk' : 
                         (theme === 'neon' || theme === 'matrix') ? 'vs-dark' : 'vs';
      monaco.editor.setTheme(editorTheme);
    }
  }, [theme, monaco, editor]);

  // Update font size
  useEffect(() => {
    if (editor) {
      editor.updateOptions({ 
        fontSize: fontSize || 14,
        fontFamily: "'Fira Code', 'JetBrains Mono', 'Monaco', 'Consolas', monospace"
      });
    }
  }, [fontSize, editor]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (editor) {
        editor.layout();
        
        // Update minimap based on screen size
        const showMinimap = window.innerWidth > 768;
        editor.updateOptions({ minimap: { enabled: showMinimap } });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [editor]);

  const getLanguageFromPath = (path) => {
    const ext = path.split('.').pop()?.toLowerCase();
    
    const languageMap = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'html': 'html',
      'css': 'css',
      'scss': 'scss',
      'sass': 'sass',
      'less': 'less',
      'json': 'json',
      'xml': 'xml',
      'yaml': 'yaml',
      'yml': 'yaml',
      'md': 'markdown',
      'sql': 'sql',
      'sh': 'shell',
      'bash': 'shell',
      'php': 'php',
      'java': 'java',
      'c': 'c',
      'cpp': 'cpp',
      'cs': 'csharp',
      'go': 'go',
      'rs': 'rust',
      'rb': 'ruby',
      'swift': 'swift',
      'kt': 'kotlin',
      'dart': 'dart',
      'vue': 'vue',
      'r': 'r',
      'dockerfile': 'dockerfile'
    };

    return languageMap[ext] || 'plaintext';
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontSize: '14px',
        flexDirection: 'column'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🧠</div>
          <div className="neon-text" style={{ marginBottom: '0.5rem' }}>
            Loading Neural Code Editor...
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Initializing Monaco with cyberpunk enhancements
          </div>
        </div>
      </div>
    );
  }

  if (!monaco) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontSize: '14px',
        flexDirection: 'column'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
          <div style={{ color: 'var(--accent-magenta)', marginBottom: '0.5rem' }}>
            Neural Editor Failed to Load
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Please refresh the interface
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      style={{ 
        height: '100%', 
        width: '100%',
        position: 'relative',
        border: '1px solid var(--border-cyber)',
        borderRadius: '8px',
        overflow: 'hidden'
      }}
    />
  );
};

export default MonacoEditor;