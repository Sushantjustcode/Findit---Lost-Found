import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReportForm from '../components/ReportForm';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import { toast } from '../utils/alert';

export default function EditReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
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

  const handleSubmit = async (formData, mode) => {
    setSubmitLoading(true);
    setError('');
    try {
      const res = await api.put(`/itemReport/${mode}/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const payload = res.data?.data || res.data;
      const updated = payload.report || payload.item || payload;
      toast.fire({
        icon: 'success',
        title: 'Report updated successfully!',
      });
      navigate(`/item/${updated._id || id}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to update report. Please try again.';
      setError(msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-surface rounded-brand border border-brandBorder p-8 shadow-brand">
          <span className="text-4xl">❌</span>
          <h3 className="mt-3 text-lg font-bold text-primary">Report Not Found</h3>
          <p className="mt-1 text-xs text-brandMuted">{error || 'This report may have been deleted.'}</p>
        </div>
      </div>
    );
  }

  const mode = report.reportType?.toLowerCase() === 'found' ? 'found' : 'lost';

  // Verify ownership
  const reporterIdVal =
    typeof report.reporterId === 'object' ? report.reporterId?._id : report.reporterId;
  if (user && reporterIdVal && reporterIdVal !== user._id) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-surface rounded-brand border border-brandBorder p-8 shadow-brand">
          <span className="text-4xl">🚫</span>
          <h3 className="mt-3 text-lg font-bold text-red-600">Access Denied</h3>
          <p className="mt-1 text-xs text-brandMuted">You do not have permission to edit this report.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[calc(100vh-64px)] w-full py-10 px-4 transition-colors duration-500 ${
        mode === 'lost' ? 'bg-[#164E63]' : 'bg-mintBg'
      }`}
    >
      <div className="max-w-2xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate(`/item/${id}`)}
          className={`mb-6 inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
            mode === 'lost'
              ? 'text-teal-100 hover:text-white'
              : 'text-brandMuted hover:text-primary'
          }`}
        >
          <i className="fa-solid fa-arrow-left"></i>
          <span>Back to report</span>
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            {mode === 'lost' ? (
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-black bg-[#FBBF24] px-2.5 py-0.5 rounded shadow-sm flex items-center gap-1.5">
                <i className="fa-solid fa-triangle-exclamation text-[10px] text-black"></i>
                <span className="text-black">LOST INCIDENT RECORD</span>
              </span>
            ) : (
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-teal-900 bg-teal-100 px-2.5 py-0.5 rounded shadow-sm flex items-center gap-1.5">
                <i className="fa-solid fa-hand-holding-heart text-[10px]"></i>
                <span>FOUND ITEM RECORD</span>
              </span>
            )}
          </div>

          <h1
            className={`text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5 ${
              mode === 'lost' ? 'text-white' : 'text-primary'
            }`}
          >
            <i
              className={`fa-solid fa-pen-to-square ${
                mode === 'lost' ? 'text-amber-400' : 'text-secondary'
              }`}
            ></i>
            <span>{mode === 'lost' ? 'Edit Lost Item Report' : 'Edit Found Item Report'}</span>
          </h1>
          <p
            className={`text-xs sm:text-sm mt-1 ${
              mode === 'lost' ? 'text-teal-100/90' : 'text-brandMuted'
            }`}
          >
            Update the details of your report below.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{error}</span>
          </div>
        )}

        <div
          className={`bg-surface rounded-brand p-6 sm:p-8 transition-all ${
            mode === 'lost'
              ? 'border-2 border-amber-400/50 shadow-2xl ring-4 ring-black/15'
              : 'border border-brandBorder shadow-brand'
          }`}
        >
          <ReportForm
            mode={mode}
            initialData={report}
            onSubmit={handleSubmit}
            loading={submitLoading}
          />
        </div>
      </div>
    </div>
  );
}
