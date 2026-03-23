import React from 'react';

interface JsonViewerProps {
  data: any;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ data }) => {
  const jsonString = JSON.stringify(data, null, 2);

  return (
    <div className="bg-slate-900 rounded-lg p-4 overflow-auto max-h-[70vh] border border-slate-700">
      <pre className="code-font text-sm leading-relaxed text-blue-300">
        {jsonString.split('\n').map((line, i) => {

          const urlRegex = /(https?:\/\/[^\s"]+)/g;
          const parts = line.split(urlRegex);

          return (
            <span key={i}>
              {parts.map((part, index) => {

                if (urlRegex.test(part)) {
                  return (
                    <a
                      key={index}
                      href={part}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 underline hover:text-blue-300"
                    >
                      {part}
                    </a>
                  );
                }

                return <span key={index}>{part}</span>;
              })}
              {'\n'}
            </span>
          );

        })}
      </pre>
    </div>
  );
};

export default JsonViewer;