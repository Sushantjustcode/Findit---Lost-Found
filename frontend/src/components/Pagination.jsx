/**
 * Pagination – simple clean pagination controls with Tailwind CSS.
 * Props:
 *   page: number (1-indexed)
 *   totalPages: number
 *   onPageChange(newPage: number): void
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-3.5 py-1.5 text-sm font-semibold rounded-lg border border-brandBorder bg-surface text-brandDark hover:bg-mintBg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        ← Previous
      </button>

      <span className="text-xs font-semibold text-brandMuted px-2">
        Page {page} of {totalPages}
      </span>

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="px-3.5 py-1.5 text-sm font-semibold rounded-lg border border-brandBorder bg-surface text-brandDark hover:bg-mintBg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        Next →
      </button>
    </div>
  );
}
