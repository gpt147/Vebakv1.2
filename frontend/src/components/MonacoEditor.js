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

    const editorInstance = monaco.editor.create(containerRef.current, {
      value: file?.content || '',
      language: getLanguageFromPath(file?.path || ''),
      theme: theme === 'dark' ? 'vs-dark' : 'vs',
      fontSize: fontSize || 14,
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
      codeLens: false,
      renderLineHighlight: 'line',
      renderWhitespace: 'selection',
      renderControlCharacters: false,
      fontLigatures: true,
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
      snippetSuggestions: 'top'
    });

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
  }, [monaco]);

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
      monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs');
    }
  }, [theme, monaco, editor]);

  // Update font size
  useEffect(() => {
    if (editor) {
      editor.updateOptions({ fontSize: fontSize || 14 });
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
      'r': 'r'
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
        background: theme === 'dark' ? '#1e1e1e' : '#ffffff',
        color: theme === 'dark' ? '#cccccc' : '#333333',
        fontSize: '14px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>🔄</div>
          <div>Loading Monaco Editor...</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.7 }}>
            Optimizing for your device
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
        background: theme === 'dark' ? '#1e1e1e' : '#ffffff',
        color: theme === 'dark' ? '#cccccc' : '#333333',
        fontSize: '14px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>⚠️</div>
          <div>Failed to load code editor</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.7 }}>
            Please refresh the page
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
        position: 'relative'
      }}
    />
  );
};

export default MonacoEditor;