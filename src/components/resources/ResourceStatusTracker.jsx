import { AlertCircle, CheckCircle2, LoaderCircle, Trash2 } from 'lucide-react';

const STATUS_DETAILS = {
  processing: { label: 'Processing', className: 'border-amber-400/20 bg-amber-400/10 text-amber-300', icon: LoaderCircle },
  active: { label: 'Active', className: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300', icon: CheckCircle2 },
  failed: { label: 'Failed', className: 'border-rose-400/20 bg-rose-400/10 text-rose-300', icon: AlertCircle },
  replaced: { label: 'Replaced', className: 'border-slate-500/30 bg-slate-500/10 text-slate-400', icon: CheckCircle2 },
  deleted: { label: 'Deleted', className: 'border-slate-500/30 bg-slate-500/10 text-slate-400', icon: Trash2 }
};

export default function ResourceStatusTracker({ status = 'processing', errorMessage = '' }) {
  const detail = STATUS_DETAILS[status] || STATUS_DETAILS.processing;
  const Icon = detail.icon;

  return (
    <span
      title={status === 'failed' ? (errorMessage || 'Resource processing failed.') : undefined}
      aria-label={status === 'failed' && errorMessage ? `Failed: ${errorMessage}` : detail.label}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${detail.className}`}
    >
      <Icon size={13} className={status === 'processing' ? 'animate-spin' : ''} aria-hidden="true" />
      {detail.label}
    </span>
  );
}
