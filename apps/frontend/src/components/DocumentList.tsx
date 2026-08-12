'use client';

import React, { useEffect, useState, useCallback } from 'react';

export interface DocumentItem {
  id: string;
  name: string;
  file_type: string;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
  created_at: string;
}

interface DocumentListProps {
  refreshTrigger?: number; // Pass a counter to force refetch after an upload
}

export default function DocumentList({ refreshTrigger = 0 }: DocumentListProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      // Endpoint target: GET http://localhost:4000/documents
      const response = await fetch('http://localhost:4000/documents');
      if (!response.ok) {
        throw new Error('Failed to load documents.');
      }
      const data = await response.json();
      setDocuments(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching document list.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments, refreshTrigger]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
            Ready
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full animate-pulse">
            Processing...
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2 py-0.5 text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full">
            Failed
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 text-xs font-semibold bg-slate-800 text-slate-400 rounded-full">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="p-6 bg-[#1E293B] border border-slate-600 rounded-xl shadow-md text-white">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Uploaded Documents</h2>
        <button
          onClick={fetchDocuments}
          className="text-xs text-indigo-700 hover:text-indigo-300 font-medium transition"
        >
          Refresh List
        </button>
      </div>

      {loading && (
        <div className="text-sm text-slate-400 py-4 text-center animate-pulse">
          Loading document repository...
        </div>
      )}

      {error && <div className="text-sm text-rose-400 py-2">{error}</div>}

      {!loading && !error && documents.length === 0 && (
        <p className="text-sm text-slate-500 text-center py-4">
          No documents uploaded yet.
        </p>
      )}

      {!loading && !error && documents.length > 0 && (
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800/80 rounded-lg text-sm"
            >
              <div className="overflow-hidden pr-2">
                <p className="font-medium text-slate-200 truncate">{doc.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {new Date(doc.created_at).toLocaleDateString()} • {doc.file_type.split('/')[1]?.toUpperCase() || 'FILE'}
                </p>
              </div>
              <div>{getStatusBadge(doc.status)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}