'use client';

import React, { useState } from 'react';

interface ChunkResult {
  id: string;
  content: string;
  similarity: number;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
  sources?: ChunkResult[];
}

export default function KnowledgeChat() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userQuery = question;
    setQuestion('');
    
    // Add User Message immediately
    setMessages((prev) => [...prev, { sender: 'user', text: userQuery }]);
    setLoading(true);

    try {
      // Endpoint target: POST http://localhost:4000/documents/query
      const response = await fetch('http://localhost:4000/documents/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userQuery }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch results.');
      }

      // Add AI Answer & Context Chunks
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.answer || 'Search completed. Retrieved relevant chunks below.',
          sources: data.results || [],
        },
      ]);
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: `Error: ${error.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-[#1E293B] border border-slate-600 rounded-xl shadow-md text-white">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-800 font-semibold text-lg">
        SkillGraph AI Assistant
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-white mt-20 text-sm">
            Ask a question based on uploaded candidate resumes or document context.
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-slate-800 text-slate-200 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>

            {/* Display Context Source Chunks if available */}
            {msg.sources && msg.sources.length > 0 && (
              <details className="mt-2 max-w-[80%] bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs text-slate-400">
                <summary className="cursor-pointer font-medium text-slate-300 hover:text-indigo-400">
                  View {msg.sources.length} Context Sources Used
                </summary>
                <div className="mt-2 space-y-2">
                  {msg.sources.map((src) => (
                    <div key={src.id} className="p-2 bg-slate-900 rounded border border-slate-800">
                      <p className="line-clamp-2">{src.content}</p>
                      <span className="text-[10px] text-indigo-400 mt-1 block">
                        Similarity: {(src.similarity * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start">
            <div className="bg-slate-800 text-slate-400 rounded-2xl rounded-bl-none px-4 py-3 text-sm animate-pulse">
              Searching vector embeddings & generating answer...
            </div>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSearch} className="p-4 border-t border-slate-800 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something (e.g. What frontend skills does Sheryar have?)..."
          className="flex-1 bg-white border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-black focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-indigo-500/25 transition-all duration-150 ease-in-out border border-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
          Send
        </button>
      </form>
    </div>
  );
}