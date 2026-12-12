'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  LoaderCircle,
  MoreVertical,
  RefreshCw,
  ShieldOff,
  Trash2
} from 'lucide-react';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '/api/v1').replace(/\/+$/, '');

export default function ResourceActionMenu({
  resource,
  onReplace,
  onEditMetadata,
  onResourceUpdated,
  onResourceDeleted,
  onError
}) {
  const [open, setOpen] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);

  const resourceId = resource?._id || resource?.id;
  const isApproved = (resource?.approvalStatus || 'approved') === 'approved';

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
        setConfirmDelete(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        setConfirmDelete(false);
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  async function handleToggleApproval() {
    if (!resourceId || busyAction) return;
    setBusyAction('approval');
    try {
      const response = await fetch(
        `${API_BASE_URL}/resources/${encodeURIComponent(resourceId)}/approval`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            approvalStatus: isApproved ? 'pending' : 'approved'
          })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to update approval status');
      }
      setOpen(false);
      onResourceUpdated?.(data.resource || { ...resource, approvalStatus: data.approvalStatus });
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusyAction('');
    }
  }

  async function handleDelete() {
    if (!resourceId || busyAction) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setBusyAction('delete');
    try {
      const response = await fetch(
        `${API_BASE_URL}/resources/${encodeURIComponent(resourceId)}`,
        {
          method: 'DELETE',
          headers: { Accept: 'application/json' },
          credentials: 'include'
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to delete resource');
      }
      setOpen(false);
      setConfirmDelete(false);
      onResourceDeleted?.(resourceId, data);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusyAction('');
    }
  }

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setConfirmDelete(false);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${resource?.title || 'resource'}`}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-52 origin-top-right rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl ring-1 ring-black/40"
        >
          <button
            type="button"
            role="menuitem"
            disabled={Boolean(busyAction)}
            onClick={() => {
              setOpen(false);
              onReplace?.(resource);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={15} className="text-indigo-400" />
            <span>Replace File</span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={Boolean(busyAction)}
            onClick={() => {
              setOpen(false);
              onEditMetadata?.(resource);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <Edit3 size={15} className="text-sky-400" />
            <span>Edit Metadata</span>
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={Boolean(busyAction)}
            onClick={handleToggleApproval}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            {busyAction === 'approval' ? (
              <LoaderCircle size={15} className="animate-spin text-amber-400" />
            ) : isApproved ? (
              <ShieldOff size={15} className="text-amber-400" />
            ) : (
              <CheckCircle2 size={15} className="text-emerald-400" />
            )}
            <span>{isApproved ? 'Un-approve' : 'Approve'}</span>
          </button>

          <div className="my-1 border-t border-slate-800" />

          <button
            type="button"
            role="menuitem"
            disabled={Boolean(busyAction)}
            onClick={handleDelete}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition disabled:opacity-50 ${
              confirmDelete
                ? 'bg-rose-500/20 font-medium text-rose-300 hover:bg-rose-500/30'
                : 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300'
            }`}
          >
            {busyAction === 'delete' ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            <span>{confirmDelete ? 'Confirm Delete' : 'Delete'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
