'use client';

import dynamic from 'next/dynamic';
import { useCallback } from 'react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-900 text-gray-400">
      Loading editor...
    </div>
  ),
});

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  language?: string;
  placeholder?: string;
}

export default function CodeEditor({
  value,
  onChange,
  readOnly = false,
  language = 'javascript',
  placeholder = '// Paste your obfuscated JavaScript code here...',
}: CodeEditorProps) {
  const handleChange = useCallback(
    (newValue: string | undefined) => {
      if (onChange && newValue !== undefined) {
        onChange(newValue);
      }
    },
    [onChange]
  );

  const displayValue = value || (readOnly ? '' : placeholder);

  return (
    <div className="h-full w-full rounded-lg overflow-hidden border border-gray-700">
      <MonacoEditor
        height="100%"
        language={language}
        value={displayValue}
        onChange={handleChange}
        theme="vs-dark"
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          tabSize: 2,
          padding: { top: 16 },
          folding: true,
          bracketPairColorization: { enabled: true },
        }}
      />
    </div>
  );
}
