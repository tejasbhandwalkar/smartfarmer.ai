import React from 'react';

export const FormattedText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const lines = text.split('\n');
  return (
    <div className={`space-y-1 leading-relaxed ${className}`}>
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1.5" />;
        }
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={lineIdx}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                return (
                  <strong key={pIdx} className="font-bold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
                return (
                  <em key={pIdx} className="italic opacity-90">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
};
