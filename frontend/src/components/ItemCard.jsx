import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate, truncate } from '../utils/helpers';

/**
 * ItemCard – professional registry card for lost and found reports.
 * Features an engineered Lost/Found status bar and clean tracking metadata.
 */
export default function ItemCard({ report }) {
  if (!report) return null;

  const {
    _id,
    title,
    reportType,
    reportStatus,
    images,
    categoryId,
    location,
    eventDate,
    createdAt,
    reporterId,
    onFindPrize,
  } = report;

  const firstImage = images && images.length > 0 ? images[0]?.url : null;
  const categoryName = typeof categoryId === 'object' ? categoryId?.name : null;
  const locationDesc = location?.description || null;
  const reporterName = typeof reporterId === 'object' ? reporterId?.name : null;
  const isLost = reportType === 'LOST';

  return (
    <Link
      to={`/item/${_id}`}
      className="group bg-surface rounded-brand border border-brandBorder shadow-brand hover:shadow-brand-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
    >
      {/* Engineered Registry Bar for Lost or Found */}
      {isLost ? (
        <div className="w-full bg-[#164E63] text-white border-b border-[#0f3746] px-3.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span className="font-mono text-[11px] font-extrabold tracking-widest text-amber-300 uppercase">
              LOST INCIDENT
            </span>
          </div>

          {onFindPrize != null && onFindPrize !== '' ? (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-extrabold text-amber-950 bg-amber-400 px-2 py-0.5 rounded shadow-sm">
              <i className="fa-solid fa-trophy text-[9px]"></i>
              <span>₹{onFindPrize} REWARD</span>
            </span>
          ) : (
            <span className="font-mono text-[10px] font-semibold text-teal-200/80 uppercase tracking-wider">
              MISSING
            </span>
          )}
        </div>
      ) : (
        <div className="w-full bg-[#0D9488] text-white border-b border-teal-700 px-3.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-hand-holding-heart text-teal-100 text-xs"></i>
            <span className="font-mono text-[11px] font-extrabold tracking-widest text-white uppercase">
              FOUND ITEM
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-teal-900 bg-teal-100 px-2 py-0.5 rounded uppercase tracking-wider">
            SECURED
          </span>
        </div>
      )}

      {/* Image Preview / Placeholder (Clean without floating badges) */}
      <div className="w-full h-44 bg-teal-50 flex items-center justify-center overflow-hidden relative">
        {firstImage ? (
          <img
            src={firstImage}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <span className="text-4xl text-secondary/40 select-none">
            {isLost ? (
              <i className="fa-solid fa-magnifying-glass"></i>
            ) : (
              <i className="fa-solid fa-box-open"></i>
            )}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-bold text-base text-primary group-hover:text-secondary transition-colors line-clamp-1">
            {title}
          </h3>

          {/* Metadata Rows */}
          <div className="mt-2.5 flex flex-col gap-1.5 text-xs text-brandMuted">
            {categoryName && (
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-tag text-secondary text-[11px] w-3.5 text-center"></i>
                <span className="font-medium text-brandDark">{categoryName}</span>
              </div>
            )}
            {locationDesc && (
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-location-dot text-red-500 text-[11px] w-3.5 text-center"></i>
                <span className="truncate">{truncate(locationDesc, 40)}</span>
              </div>
            )}
            {(eventDate || createdAt) && (
              <div className="flex items-center gap-2">
                <i className="fa-regular fa-calendar text-brandMuted text-[11px] w-3.5 text-center"></i>
                <span>{formatDate(eventDate || createdAt)}</span>
              </div>
            )}
            {reporterName && (
              <div className="flex items-center gap-2">
                <i className="fa-regular fa-user text-brandMuted text-[11px] w-3.5 text-center"></i>
                <span className="truncate">{reporterName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Card Footer */}
        <div className="pt-3 border-t border-brandBorder flex items-center justify-between">
          <StatusBadge status={reportStatus} />
          <span className="text-[11px] font-mono text-brandMuted font-medium">
            {formatDate(createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
