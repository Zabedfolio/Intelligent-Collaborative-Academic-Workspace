'use client';

import { useRef, useState } from 'react';
import { FileUp, FileText, Image as ImageIcon, Presentation, X } from 'lucide-react';

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPTED_FILES = {
  '.pdf': ['application/pdf'],
  '.ppt': ['application/vnd.ms-powerpoint'],
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.png': ['image/png'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg']
};
const ACCEPT_ATTRIBUTE = Object.keys(ACCEPTED_FILES).join(',');

function validateFile(file) {
  const extension = `.${file.name.split('.').pop()}`.toLowerCase();
  const acceptedMimeTypes = ACCEPTED_FILES[extension];

  if (!acceptedMimeTypes) {
    return 'Unsupported file format. Choose a PDF, PPT/PPTX, DOC/DOCX, PNG, or JPG file.';
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'This file is larger than the 50 MB limit.';
  }

  if (file.type && !acceptedMimeTypes.includes(file.type)) {
    return 'The file type does not match its extension.';
  }

  return null;
}

export default function ResourceUploadDropzone({ onFileSelected, disabled = false }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  function handleFile(file) {
    if (!file || disabled) return;

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    onFileSelected(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <section
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
      }}
      onDrop={handleDrop}
      className={`rounded-2xl border border-dashed p-6 transition sm:p-8 ${
        isDragging
          ? 'border-indigo-400 bg-indigo-400/10'
          : 'border-slate-700 bg-slate-900/50 hover:border-slate-500'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
          <FileUp size={26} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-white">Add course materials</h2>
        <p className="mt-1 text-sm text-slate-400">
          Drag and drop a file here, or browse from your device.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="mt-5 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Choose a file
        </button>
        <p className="mt-4 text-xs text-slate-500">
          PDF, PPT/PPTX, DOC/DOCX, PNG, JPG · Up to 50 MB
        </p>
        <div className="mt-4 flex items-center gap-3 text-slate-500" aria-hidden="true">
          <FileText size={17} />
          <Presentation size={17} />
          <ImageIcon size={17} />
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="hidden"
        aria-label="Choose course document"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
        disabled={disabled}
      />
      {error && (
        <div className="mx-auto mt-5 flex max-w-xl items-start justify-between gap-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-left text-sm text-rose-200" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error" className="shrink-0 text-rose-300 hover:text-white">
            <X size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
