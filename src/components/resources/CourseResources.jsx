'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FileImage,
  FileText,
  Presentation,
  Search,
  UploadCloud
} from 'lucide-react';
import ResourceMetadataModal from './ResourceMetadataModal';
import ResourceStatusTracker from './ResourceStatusTracker';
import ResourceUploadDropzone from './ResourceUploadDropzone';
import ResourceVersionBadge from './ResourceVersionBadge';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api/v1').replace(/\/+$/, '');

function getResourceEndpoint(courseId) {
  return `${API_BASE_URL}/courses/${encodeURIComponent(courseId)}/resources`;
}

async function readApiResponse(response) {
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error(`The server returned an unreadable response (HTTP ${response.status}).`);
    }
  }

  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (HTTP ${response.status}).`);
  }
  return payload;
}

function normalizeResources(payload) {
  const resources = Array.isArray(payload) ? payload : payload?.resources;
  if (!Array.isArray(resources)) {
    throw new Error('The resources API returned an unexpected response. Expected a resource list.');
  }
  return resources;
}

function filePresentation(fileType, filename = '') {
  const extension = filename.split('.').pop()?.toLowerCase();
  if (fileType === 'image' || ['png', 'jpg', 'jpeg'].includes(extension)) {
    return { Icon: FileImage, label: extension?.toUpperCase() || 'IMAGE', color: 'text-fuchsia-300 bg-fuchsia-400/10' };
  }
  if (fileType === 'pptx' || ['ppt', 'pptx'].includes(extension)) {
    return { Icon: Presentation, label: extension?.toUpperCase() || 'PPTX', color: 'text-orange-300 bg-orange-400/10' };
  }
  return { Icon: FileText, label: extension?.toUpperCase() || 'PDF', color: 'text-sky-300 bg-sky-400/10' };
}

function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function displayExamType(value = 'general') {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function CourseResources({ courseId, courseName = 'Course resources' }) {
  const [resources, setResources] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  const loadResources = useCallback(async () => {
    if (!courseId) return;
    const response = await fetch(getResourceEndpoint(courseId), {
      headers: { Accept: 'application/json' }
    });
    const payload = await readApiResponse(response);
    return normalizeResources(payload);
  }, [courseId]);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!courseId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');
      try {
        const nextResources = await loadResources();
        if (active) setResources(nextResources);
      } catch (error) {
        if (active) setLoadError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [courseId, loadResources]);

  const hasProcessingResources = resources.some((resource) => resource.status === 'processing');
  useEffect(() => {
    if (!hasProcessingResources) return undefined;

    let active = true;
    const intervalId = window.setInterval(async () => {
      try {
        const nextResources = await loadResources();
        if (active) {
          setResources(nextResources);
          setLoadError('');
        }
      } catch (error) {
        if (active) setLoadError(`Could not refresh resource status: ${error.message}`);
      }
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [hasProcessingResources, loadResources]);

  const visibleResources = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return resources;
    return resources.filter((resource) =>
      [resource.title, resource.topic, resource.originalFilename, resource.category, resource.examType]
        .some((value) => String(value || '').toLowerCase().includes(query))
    );
  }, [resources, search]);

  async function handleUpload(metadata) {
    if (!selectedFile || !courseId) return;
    setSubmitting(true);
    setUploadError('');
    setNotice('');

    try {
      const body = new FormData();
      body.append('file', selectedFile);
      body.append('title', metadata.title);
      body.append('topic', metadata.topic);
      body.append('examType', metadata.examType);
      body.append('category', metadata.category);

      const response = await fetch(getResourceEndpoint(courseId), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body
      });
      const payload = await readApiResponse(response);
      const resource = payload?.resource || payload;

      if (!resource || typeof resource !== 'object' || !resource._id) {
        throw new Error('The server accepted the upload but did not return a created resource record.');
      }

      setResources((current) => [resource, ...current.filter((item) => item._id !== resource._id)]);
      setSelectedFile(null);
      setNotice('Resource uploaded. Document processing has started.');
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const activeCount = resources.filter((resource) => resource.status === 'active').length;
  const processingCount = resources.filter((resource) => resource.status === 'processing').length;

  return (
    <main className="min-h-screen bg-background text-slate-100">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-200">
              <BookOpen size={14} aria-hidden="true" />
              COURSE LIBRARY
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{courseName}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Keep lecture notes, handouts, and exam materials organized by topic for student revision.
            </p>
          </div>
          <div className="flex gap-5 rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-3">
            <div>
              <p className="text-xs text-slate-500">Resources</p>
              <p className="mt-1 text-lg font-semibold text-white">{resources.length}</p>
            </div>
            <div className="w-px bg-slate-800" />
            <div>
              <p className="text-xs text-slate-500">Active</p>
              <p className="mt-1 text-lg font-semibold text-emerald-300">{activeCount}</p>
            </div>
            <div className="w-px bg-slate-800" />
            <div>
              <p className="text-xs text-slate-500">Processing</p>
              <p className="mt-1 text-lg font-semibold text-amber-300">{processingCount}</p>
            </div>
          </div>
        </header>

        {!courseId && (
          <div className="mb-6 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100" role="alert">
            Set <code className="rounded bg-slate-950/60 px-1.5 py-0.5">NEXT_PUBLIC_COURSE_ID</code> to enable course uploads.
          </div>
        )}

        <ResourceUploadDropzone
          onFileSelected={(file) => {
            setUploadError('');
            setSelectedFile(file);
          }}
          disabled={!courseId}
        />

        {uploadError && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200" role="alert">
            Upload failed: {uploadError}
          </div>
        )}
        {notice && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200" role="status">
            {notice}
          </div>
        )}

        <section className="mt-11">
          <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-white">All materials</h2>
              <p className="mt-1 text-sm text-slate-500">Browse and track the documents in this course.</p>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title or topic"
                aria-label="Search resources"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/70 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400"
              />
            </label>
          </div>

          {loadError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100" role="alert">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={async () => {
                  setLoadError('');
                  try {
                    setResources(await loadResources());
                  } catch (error) {
                    setLoadError(error.message);
                  }
                }}
                className="font-medium underline underline-offset-2 hover:text-white"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-400">Loading course resources…</div>
            ) : visibleResources.length ? (
              <ul className="divide-y divide-slate-800">
                {visibleResources.map((resource) => {
                  const { Icon, label, color } = filePresentation(resource.fileType, resource.originalFilename);
                  return (
                    <li key={resource._id} className="flex flex-col gap-4 p-4 transition hover:bg-slate-800/30 sm:flex-row sm:items-center sm:px-5">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
                        <Icon size={20} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="max-w-full truncate text-sm font-medium text-slate-100">{resource.title || resource.originalFilename}</h3>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-400">{label}</span>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {resource.topic || 'Uncategorized'}{resource.category ? ` · ${resource.category}` : ''}{resource.fileSizeBytes ? ` · ${formatBytes(resource.fileSizeBytes)}` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                        <span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs text-slate-400">
                          {displayExamType(resource.examType)}
                        </span>
                        <ResourceVersionBadge version={resource.version || 1} versions={resource.versions || []} />
                        <ResourceStatusTracker status={resource.status} errorMessage={resource.errorMessage} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-400">
                  <UploadCloud size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-200">
                  {search ? 'No matching resources' : 'No resources yet'}
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  {search ? 'Try another title or topic.' : 'Upload course materials to build a searchable revision library.'}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {selectedFile && (
        <ResourceMetadataModal
          file={selectedFile}
          onClose={() => {
            if (!submitting) setSelectedFile(null);
          }}
          onSubmit={handleUpload}
          submitting={submitting}
        />
      )}
    </main>
  );
}
