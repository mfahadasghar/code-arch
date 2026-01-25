'use client';

import dynamic from 'next/dynamic';

const ReactDiffViewer = dynamic(() => import('react-diff-viewer-continued'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-900 text-gray-400">
      Loading diff viewer...
    </div>
  ),
});

interface DiffViewerProps {
  originalCode: string;
  refactoredCode: string;
  splitView?: boolean;
}

export default function DiffViewer({
  originalCode,
  refactoredCode,
  splitView = true,
}: DiffViewerProps) {
  return (
    <div className="h-full w-full overflow-auto rounded-lg border border-gray-700 bg-gray-900">
      <ReactDiffViewer
        oldValue={originalCode}
        newValue={refactoredCode}
        splitView={splitView}
        leftTitle="Original (Obfuscated)"
        rightTitle="Refactored (Clean)"
        useDarkTheme={true}
        styles={{
          variables: {
            dark: {
              diffViewerBackground: '#1a1a2e',
              addedBackground: '#1e3a29',
              removedBackground: '#3a1e1e',
              wordAddedBackground: '#2d5a3d',
              wordRemovedBackground: '#5a2d2d',
              addedGutterBackground: '#1e3a29',
              removedGutterBackground: '#3a1e1e',
              gutterBackground: '#16162a',
              gutterBackgroundDark: '#0d0d1a',
              highlightBackground: '#2a2a4a',
              highlightGutterBackground: '#1a1a3a',
              codeFoldGutterBackground: '#1a1a2e',
              codeFoldBackground: '#1a1a2e',
              emptyLineBackground: '#1a1a2e',
            },
          },
          contentText: {
            fontFamily: 'JetBrains Mono, Menlo, Monaco, monospace',
            fontSize: '13px',
          },
        }}
      />
    </div>
  );
}
