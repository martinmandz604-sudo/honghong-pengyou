'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

export default function GenerateArticleButton() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setMessage(null);

    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage('success');
        // Refresh the page to show the new article
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setMessage('error');
      }
    } catch {
      setMessage('error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="text-center mt-8">
      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            正在生成文章...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            AI 生成新文章
          </>
        )}
      </button>
      {message === 'success' && (
        <p className="mt-3 text-green-600 text-sm">文章生成成功！正在刷新...</p>
      )}
      {message === 'error' && (
        <p className="mt-3 text-red-500 text-sm">生成失败，请稍后重试</p>
      )}
    </div>
  );
}
