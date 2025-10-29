
import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const renderLine = (line: string, index: number) => {
    // Bold text
    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Headings
    if (line.startsWith('### ')) {
      return <h3 key={index} className="text-lg font-semibold mt-4 mb-2" dangerouslySetInnerHTML={{ __html: line.substring(4) }} />;
    }
    if (line.startsWith('## ')) {
      return <h2 key={index} className="text-xl font-bold mt-6 mb-3" dangerouslySetInnerHTML={{ __html: line.substring(3) }} />;
    }
    if (line.startsWith('# ')) {
      return <h1 key={index} className="text-2xl font-bold mt-8 mb-4" dangerouslySetInnerHTML={{ __html: line.substring(2) }} />;
    }

    // Unordered list items
    if (line.startsWith('* ') || line.startsWith('- ')) {
      return <li key={index} className="mb-1" dangerouslySetInnerHTML={{ __html: line.substring(2) }} />;
    }
    
     // Numbered list items (e.g., "1. ")
    if (/^\d+\.\s/.test(line)) {
        return <li key={index} className="mb-1" dangerouslySetInnerHTML={{ __html: line.replace(/^\d+\.\s/, '') }} />;
    }

    // Default paragraph
    return <p key={index} className="mb-2" dangerouslySetInnerHTML={{ __html: line }} />;
  };

  const lines = content.split('\n');
  const elements = [];
  let listType: 'ul' | 'ol' | null = null;
  let listItems: React.ReactNode[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === 'ul') {
        elements.push(<ul key={elements.length} className="list-disc list-inside space-y-1 pr-4 mb-4">{listItems}</ul>);
      } else if (listType === 'ol') {
        elements.push(<ol key={elements.length} className="list-decimal list-inside space-y-1 pr-4 mb-4">{listItems}</ol>);
      }
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((line, index) => {
    const isUlItem = line.startsWith('* ') || line.startsWith('- ');
    const isOlItem = /^\d+\.\s/.test(line);

    if (isUlItem) {
      if (listType !== 'ul') {
        flushList();
        listType = 'ul';
      }
      listItems.push(renderLine(line, index));
    } else if (isOlItem) {
      if (listType !== 'ol') {
        flushList();
        listType = 'ol';
      }
      listItems.push(renderLine(line, index));
    } else {
      flushList();
      if (line.trim()) { // Only render non-empty lines
        elements.push(renderLine(line, index));
      }
    }
  });

  flushList(); // Flush any remaining list items at the end

  return <div className="prose-custom text-right">{elements}</div>;
};

export default MarkdownRenderer;
