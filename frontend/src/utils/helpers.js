/**
 * Format a date string into a human-readable form.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  if (isNaN(date)) return 'N/A';

  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} min${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;

  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Returns a CSS hex string for a given report/claim status.
 * @param {string} status
 * @returns {string}
 */
export function getStatusColor(status) {
  switch (status?.toUpperCase()) {
    case 'OPEN': return '#0D9488';
    case 'UNDER_REVIEW': return '#F59E0B';
    case 'RESOLVED': return '#16a34a';
    case 'CLOSED': return '#6b7280';
    case 'EXPIRED': return '#dc2626';
    case 'PENDING': return '#F59E0B';
    case 'APPROVED': return '#16a34a';
    case 'REJECTED': return '#dc2626';
    case 'WITHDRAWN': return '#6b7280';
    default: return '#6b7280';
  }
}

/**
 * Returns custom-engineered registry tag styling and display label for report type.
 * @param {'LOST'|'FOUND'} type
 * @returns {{ className: string, label: string, icon: string }}
 */
export function getReportTypeBadge(type) {
  if (type?.toUpperCase() === 'LOST') {
    return {
      className: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#164E63] text-amber-300 border border-[#0e3847] text-xs font-mono font-extrabold uppercase tracking-widest shadow-sm',
      icon: 'fa-solid fa-circle-exclamation text-amber-400',
      label: 'LOST REPORT',
    };
  }
  if (type?.toUpperCase() === 'FOUND') {
    return {
      className: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0D9488] text-white border border-teal-700 text-xs font-mono font-extrabold uppercase tracking-widest shadow-sm',
      icon: 'fa-solid fa-hand-holding-heart text-teal-100',
      label: 'FOUND ITEM',
    };
  }
  return {
    className: 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700 text-xs font-mono font-bold uppercase tracking-widest',
    icon: 'fa-solid fa-tag text-slate-400',
    label: type || 'REPORT',
  };
}

/**
 * Returns structured configuration for professional, self-developed status chips.
 * @param {string} status
 */
export function getStatusBadgeConfig(status) {
  switch (status?.toUpperCase()) {
    case 'OPEN':
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-teal-500/30 bg-teal-500/10 text-teal-800 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: 'w-1.5 h-1.5 rounded-full bg-secondary',
        icon: null,
        label: 'OPEN',
      };
    case 'UNDER_REVIEW':
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-900 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: 'w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse',
        icon: null,
        label: 'UNDER REVIEW',
      };
    case 'RESOLVED':
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-600/30 bg-emerald-600/10 text-emerald-800 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: null,
        icon: 'fa-solid fa-check text-[10px] text-emerald-600',
        label: 'RESOLVED',
      };
    case 'CLOSED':
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-300 bg-slate-100 text-slate-700 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: 'w-1.5 h-1.5 rounded-full bg-slate-400',
        icon: null,
        label: 'CLOSED',
      };
    case 'EXPIRED':
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-rose-300 bg-rose-50 text-rose-700 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: 'w-1.5 h-1.5 rounded-full bg-rose-500',
        icon: null,
        label: 'EXPIRED',
      };
    default:
      return {
        className: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-300 bg-slate-100 text-slate-700 text-[11px] font-mono font-bold tracking-wider uppercase',
        dot: 'w-1.5 h-1.5 rounded-full bg-slate-400',
        icon: null,
        label: (status || 'UNKNOWN').replace('_', ' '),
      };
  }
}

/**
 * Legacy compatibility helper.
 */
export function getStatusBadgeClass(status) {
  return getStatusBadgeConfig(status).className;
}

/**
 * Truncate a string to a given length, appending "..." if truncated.
 */
export function truncate(str, maxLen = 80) {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str;
}
