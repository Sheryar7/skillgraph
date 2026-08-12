'use client';

import React, { useState } from 'react';
import DocumentUploader from '@/src/components/DocumentUploader';
import DocumentList from '@/src/components/DocumentList';
import KnowledgeChat from '@/src/components/KnowledgeChat';

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Trigger document list refresh on successful upload
  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0B0F19] border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white text-xs sm:text-sm shadow-lg shadow-indigo-500/20">
              SG
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                SkillGraph
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                RAG Engine v1.0
              </span>
            </div>
          </div>

          {/* System Status Pill */}
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-medium text-slate-400">
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-900 border border-slate-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Supabase Vector Sync</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800/60 pb-5 sm:pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Candidate Knowledge Search
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Upload candidate PDFs, extract context chunks, and query vector similarity using Gemini & Supabase pgvector.
            </p>
          </div>
        </div>

        {/* Clean Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Column: Upload & Document History (4 cols) */}
          <div className="lg:col-span-4 space-y-6 order-1">
            <DocumentUploader onUploadSuccess={handleUploadSuccess} />
            <DocumentList refreshTrigger={refreshTrigger} />
          </div>

          {/* Right Column: AI Chat Interface (8 cols) */}
          <div className="lg:col-span-8 order-2">
            <KnowledgeChat />
          </div>
        </div>
      </main>
    </div>
  );
}