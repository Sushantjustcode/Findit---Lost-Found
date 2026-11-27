import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { formatDate, getReportTypeBadge } from '../utils/helpers';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import { confirmDialog, toast } from '../utils/alert';

const CLIENT_PAGE_SIZE = 8;

export default function MyReports() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [allReports, setAllReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const fetchMyReports = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get('/itemReport', { params: { limit: 200, page: 1 } });
      const payload = res.data?.data || res.data;
      const all = payload.reports || payload.items || [];
      const mine = all.filter((r) => {
        const rid = typeof r.reporterId === 'object' ? r.reporterId?._id : r.reporterId;
        return rid === user._id;
      });
      setAllReports(mine);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, [user]);

  const totalPages = Math.ceil(allReports.length / CLIENT_PAGE_SIZE);
  const pageReports = allReports.slice((page - 1) * CLIENT_PAGE_SIZE, page * CLIENT_PAGE_SIZE);

  const handleDelete = async (report) => {
    const result = await confirmDialog({
      title: 'Delete Report?',
      text: `Are you sure you want to delete "${report.title}"? This action cannot be undone.`,
      icon: 'warning',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      isDanger: true,
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/itemReport/sdelete/${report._id}`);
        setAllReports((prev) => prev.filter((r) => r._id !== report._id));
        toast.fire({
          icon: 'success',
          title: 'Report deleted successfully',
        });
      } catch (err) {
        toast.fire({
          icon: 'error',
          title: err.response?.data?.message || 'Failed to delete report',
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary flex items-center gap-2">
            <i className="fa-solid fa-list-check text-secondary"></i>
            <span>My Reports</span>
          </h1>
          <p className="text-xs sm:text-sm text-brandMuted mt-1">
            {allReports.length} report{allReports.length !== 1 ? 's' : ''} submitted by you
          </p>
        </div>
        <Link
          to="/report"
          className="px-4 py-2 rounded-lg text-xs sm:text-sm font-bold text-white bg-secondary hover:bg-secondary-hover shadow-sm transition-colors inline-flex items-center gap-2 self-start"
        >
          <i className="fa-solid fa-plus text-xs"></i>
          <span>New Report</span>
        </Link>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium flex items-center gap-2">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      {allReports.length === 0 ? (
        <div className="bg-surface rounded-brand border border-brandBorder p-12 text-center shadow-brand">
          <i className="fa-regular fa-clipboard text-4xl text-brandMuted"></i>
          <h3 className="mt-3 font-bold text-base text-primary">No reports yet</h3>
          <p className="text-xs text-brandMuted mt-1">You haven't submitted any lost or found reports.</p>
          <Link
            to="/report"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-secondary hover:bg-secondary-hover rounded-lg shadow-sm"
          >
            <i className="fa-solid fa-plus text-xs"></i>
            <span>Create Your First Report</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-surface rounded-brand border border-brandBorder shadow-brand overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-mintBg border-b border-brandBorder text-[11px] sm:text-xs font-bold uppercase tracking-wider text-primary">
                <tr>
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brandBorder">
                {pageReports.map((report) => {
                  const typeBadge = getReportTypeBadge(report.reportType);
                  return (
                    <tr key={report._id} className="hover:bg-mintBg/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => navigate(`/item/${report._id}`)}
                          className="font-bold text-primary hover:text-secondary text-left line-clamp-1"
                        >
                          {report.title}
                        </button>
                        {report.location?.description && (
                          <span className="text-[11px] text-brandMuted flex items-center gap-1 mt-0.5 truncate max-w-xs">
                            <i className="fa-solid fa-location-dot text-red-500 text-[10px]"></i>
                            <span>{report.location.description}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={typeBadge.className}>
                          {typeBadge.icon && <i className={typeBadge.icon}></i>}
                          <span>{typeBadge.label}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={report.reportStatus} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-brandMuted text-xs">
                        {formatDate(report.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/edit/${report._id}`}
                            className="px-2.5 py-1 text-xs font-semibold text-primary border border-brandBorder rounded hover:bg-mintBg transition-colors flex items-center gap-1"
                          >
                            <i className="fa-solid fa-pen-to-square text-xs"></i>
                            <span>Edit</span>
                          </Link>

                          <button
                            onClick={() => handleDelete(report)}
                            className="px-2.5 py-1 text-xs font-semibold text-red-600 border border-red-200 rounded hover:bg-red-50 transition-colors flex items-center gap-1"
                          >
                            <i className="fa-solid fa-trash-can text-xs"></i>
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
