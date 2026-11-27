import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { formatDate, getReportTypeBadge } from '../utils/helpers';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/itemReport/${id}`);
        const payload = res.data?.data || res.data;
        setReport(payload.report || payload.item || payload);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load report.');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-surface rounded-brand border border-brandBorder p-8 shadow-brand">
          <i className="fa-solid fa-triangle-exclamation text-4xl text-red-500"></i>
          <h3 className="mt-3 text-lg font-bold text-primary">Report Not Found</h3>
          <p className="mt-1 text-xs text-brandMuted">{error || 'This report may have been deleted.'}</p>
          <Link
            to="/browse"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-secondary hover:bg-secondary-hover rounded-lg shadow-sm"
          >
            <i className="fa-solid fa-arrow-left text-xs"></i>
            <span>Back to Browse</span>
          </Link>
        </div>
      </div>
    );
  }

  const {
    title,
    reportType,
    reportStatus,
    description,
    images,
    categoryId,
    location,
    eventDate,
    createdAt,
    onFindPrize,
    reporterId,
  } = report;

  const typeBadge = getReportTypeBadge(reportType);
  const categoryName = typeof categoryId === 'object' ? categoryId?.name : null;
  const reporterName = typeof reporterId === 'object' ? reporterId?.name : null;
  const reporterPhone = typeof reporterId === 'object' ? reporterId?.phoneNumber : null;
  const reporterEmail = typeof reporterId === 'object' ? reporterId?.email : null;
  const reporterInitial = reporterName ? reporterName.charAt(0).toUpperCase() : '?';

  const isOwner =
    user &&
    reporterId &&
    (typeof reporterId === 'object' ? reporterId._id === user._id : reporterId === user._id);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-brandMuted hover:text-primary transition-colors"
      >
        <i className="fa-solid fa-arrow-left text-xs"></i>
        <span>Back to results</span>
      </button>

      <div className="bg-surface rounded-brand border border-brandBorder shadow-brand overflow-hidden">
        {/* Images Banner / Gallery */}
        <div className="w-full bg-teal-50 border-b border-brandBorder">
          {images && images.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto p-4 snap-x">
              {images.map((img, idx) => (
                <img
                  key={idx}
                  src={img.url}
                  alt={`${title} - image ${idx + 1}`}
                  className="h-64 sm:h-80 object-cover rounded-lg border border-brandBorder shadow-sm flex-shrink-0 snap-center"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-5xl text-secondary/30 select-none">
              {reportType === 'LOST' ? (
                <i className="fa-solid fa-magnifying-glass"></i>
              ) : (
                <i className="fa-solid fa-box-open"></i>
              )}
            </div>
          )}
        </div>

        {/* Content Container */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Header Badges & Title */}
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className={typeBadge.className}>
                {typeBadge.icon && <i className={typeBadge.icon}></i>}
                <span>{typeBadge.label}</span>
              </span>
              <StatusBadge status={reportStatus} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary">{title}</h1>
          </div>

          {/* Description */}
          {description && (
            <div className="text-sm text-brandDark leading-relaxed whitespace-pre-line bg-mintBg/50 p-4 rounded-lg border border-brandBorder/60">
              {description}
            </div>
          )}

          {/* Reward Callout – if LOST */}
          {reportType === 'LOST' && onFindPrize != null && onFindPrize !== '' && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex items-center gap-3">
              <i className="fa-solid fa-trophy text-amber-500 text-3xl"></i>
              <div>
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
                  Reward / Finder's Prize
                </span>
                <span className="text-xl font-extrabold text-amber-900">₹{onFindPrize}</span>
              </div>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-brandBorder text-xs sm:text-sm">
            {categoryName && (
              <div className="p-3 bg-mintBg rounded-lg border border-brandBorder/60">
                <span className="text-xs font-semibold text-brandMuted flex items-center gap-1.5">
                  <i className="fa-solid fa-tag text-secondary text-xs"></i>
                  <span>Category</span>
                </span>
                <span className="font-bold text-brandDark mt-1 block">{categoryName}</span>
              </div>
            )}

            {eventDate && (
              <div className="p-3 bg-mintBg rounded-lg border border-brandBorder/60">
                <span className="text-xs font-semibold text-brandMuted flex items-center gap-1.5">
                  <i className="fa-regular fa-calendar-days text-secondary text-xs"></i>
                  <span>Date of Event</span>
                </span>
                <span className="font-bold text-brandDark mt-1 block">{formatDate(eventDate)}</span>
              </div>
            )}

            {location?.description && (
              <div className="p-3 bg-mintBg rounded-lg border border-brandBorder/60">
                <span className="text-xs font-semibold text-brandMuted flex items-center gap-1.5">
                  <i className="fa-solid fa-location-dot text-secondary text-xs"></i>
                  <span>Location</span>
                </span>
                <span className="font-bold text-brandDark mt-1 block">
                  {location.description}
                  {location.googleMapsUrl && (
                    <a
                      href={location.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-xs font-semibold text-secondary underline hover:text-secondary-hover inline-flex items-center gap-1"
                    >
                      <span>(View on Map)</span>
                      <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    </a>
                  )}
                </span>
              </div>
            )}

            <div className="p-3 bg-mintBg rounded-lg border border-brandBorder/60">
              <span className="text-xs font-semibold text-brandMuted flex items-center gap-1.5">
                <i className="fa-regular fa-clock text-secondary text-xs"></i>
                <span>Reported At</span>
              </span>
              <span className="font-bold text-brandDark mt-1 block">{formatDate(createdAt)}</span>
            </div>
          </div>

          {/* Reporter Contact Info */}
          {reporterName && (
            <div className="pt-4 border-t border-brandBorder">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-3 flex items-center gap-1.5">
                <i className="fa-solid fa-address-card text-secondary"></i>
                <span>Contact Reporter</span>
              </h3>
              <div className="flex items-center gap-3 p-3 bg-mintBg rounded-lg border border-brandBorder/60">
                <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center flex-shrink-0">
                  {reporterInitial}
                </div>
                <div className="text-xs sm:text-sm">
                  <span className="font-bold text-primary block">{reporterName}</span>
                  {reporterPhone && (
                    <span className="text-brandMuted flex items-center gap-1.5 mt-0.5">
                      <i className="fa-solid fa-phone text-xs text-secondary"></i>
                      <span>{reporterPhone}</span>
                    </span>
                  )}
                  {reporterEmail && (
                    <span className="text-brandMuted flex items-center gap-1.5 mt-0.5">
                      <i className="fa-solid fa-envelope text-xs text-secondary"></i>
                      <span>{reporterEmail}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Owner Action Buttons */}
          {isOwner && (
            <div className="pt-4 border-t border-brandBorder flex gap-3">
              <Link
                to={`/edit/${id}`}
                className="px-5 py-2.5 rounded-lg text-xs font-bold text-white bg-secondary hover:bg-secondary-hover shadow-sm transition-colors flex items-center gap-2"
              >
                <i className="fa-solid fa-pen-to-square"></i>
                <span>Edit This Report</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
