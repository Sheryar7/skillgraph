'use client';

import React, { useState } from 'react';

interface DocumentUploaderProps {
    onUploadSuccess?: () => void;
}

export default function DocumentUploader({ onUploadSuccess }: DocumentUploaderProps) {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setStatus('idle');
            setErrorMessage('');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setStatus('uploading');
        setErrorMessage('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Endpoint target: POST http://localhost:4000/documents/upload
            const response = await fetch('http://localhost:4000/documents/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Failed to upload and process document.');
            }

            setStatus('success');
            setFile(null);
            if (onUploadSuccess) onUploadSuccess();
        } catch (err: any) {
            setStatus('error');
            setErrorMessage(err.message || 'An error occurred during upload.');
        }
    };

    return (
        <div className="p-6 bg-[#1E293B] border-slate-600 rounded-xl shadow-md text-white">
            <h2 className="text-xl font-bold mb-4">Upload Candidate Document</h2>

            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-slate-200 transition-colors cursor-pointer">
                <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-input"
                />
                <label htmlFor="file-input" className="cursor-pointer block">
                    <p className="text-sm text-slate-400 mb-2">
                        {file ? file.name : 'Click to upload or drag and drop a PDF file'}
                    </p>
                    <span className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-indigo-500/25 transition-all duration-150 ease-in-out border border-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
                        Select File
                    </span>
                </label>
            </div>

            <div className="mt-4 flex items-center justify-between">
                <button
                    onClick={handleUpload}
                    disabled={!file || status === 'uploading'}
                    className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-indigo-500/25 transition-all duration-150 ease-in-out border border-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    >
                    {status === 'uploading' ? 'Processing Vector Chunks...' : 'Upload & Index'}
                </button>

                {status === 'success' && (
                    <span className="text-emerald-400 text-sm font-medium">
                        ✓ Document processed successfully!
                    </span>
                )}

                {status === 'error' && (
                    <span className="text-rose-400 text-sm font-medium">{errorMessage}</span>
                )}
            </div>
        </div>
    );
}