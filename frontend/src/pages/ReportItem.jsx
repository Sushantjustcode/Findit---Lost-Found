import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import ReportForm from '../components/ReportForm';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import { toast } from '../utils/alert';

export default function ReportItem() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const [mode, setMode] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-surface rounded-brand border border-brandBorder p-8 text-center shadow-brand">
          <i className="fa-solid fa-lock text-4xl text-primary/60"></i>
          <h2 className="mt-4 text-xl font-bold text-primary">Sign In Required</h2>
          <p className="mt-2 text-xs sm:text-sm text-brandMuted">
            You must be signed in to submit a lost or found report.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2 text-sm font-semibold text-white bg-secondary hover:bg-secondary-hover rounded-lg shadow-sm"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2 text-sm font-semibold text-brandDark border border-brandBorder hover:bg-mintBg rounded-lg"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (formData, currentMode) => {
    setLoading(true);
    setError('');
    try {
      formData.append('reporterId', user._id);
      const res = await api.post(`/itemReport/${currentMode}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const payload = res.data?.data || res.data;
      const created = payload.report || payload.item || payload;
      const id = created._id || created.id;
      toast.fire({
        icon: 'success',
        title: currentMode === 'lost' ? 'Lost item reported successfully!' : 'Found item reported successfully!',
      });
      navigate(`/item/${id}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to submit report. Please check the fields and try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-[calc(100vh-64px)] w-full py-10 px-4 transition-colors duration-500 ${
        mode === 'lost' ? 'bg-[#164E63]' : 'bg-mintBg'
      }`}
    >
      <div className="max-w-2xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            {mode === 'lost' ? (
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-black bg-[#FBBF24] px-2.5 py-0.5 rounded shadow-sm flex items-center gap-1.5">
                <i className="fa-solid fa-triangle-exclamation text-[10px] text-black"></i>
                <span className="text-black">LOST INCIDENT INTAKE</span>
              </span>
            ) : (
              <span className="font-mono text-[11px] font-extrabold uppercase tracking-widest text-teal-900 bg-teal-100 px-2.5 py-0.5 rounded shadow-sm flex items-center gap-1.5">
                <i className="fa-solid fa-hand-holding-heart text-[10px]"></i>
                <span>FOUND ITEM REGISTRATION</span>
              </span>
            )}
          </div>

          <h1
            className={`text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5 transition-colors ${
              mode === 'lost' ? 'text-white' : 'text-primary'
            }`}
          >
            {mode === 'lost' ? (
              <>
                <i className="fa-solid fa-magnifying-glass text-amber-400"></i>
                <span>Report a Lost Item</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-box-open text-secondary"></i>
                <span>Report a Found Item</span>
              </>
            )}
          </h1>
          <p
            className={`text-xs sm:text-sm mt-1 transition-colors ${
              mode === 'lost' ? 'text-teal-100/90' : 'text-brandMuted'
            }`}
          >
            {mode === 'lost'
              ? 'Fill out the details about your lost item to let the community help locate it.'
              : 'Help reunite an item with its owner by submitting the details.'}
          </p>
        </div>

        {/* Switch Mode Buttons */}
        <div
          className={`mb-6 p-1.5 rounded-xl flex gap-2 shadow-sm border transition-colors ${
            mode === 'lost'
              ? 'bg-[#0f3746] border-teal-800'
              : 'bg-surface border-brandBorder'
          }`}
        >
          <button
            type="button"
            onClick={() => setMode('lost')}
            className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all text-black ${
              mode === 'lost'
                ? 'bg-[#FBBF24] border border-amber-400 shadow-md scale-[1.01]'
                : 'hover:bg-mintBg'
            }`}
          >
            <i className="fa-solid fa-face-frown text-sm text-black"></i>
            <span className="text-black">I Lost Something</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('found')}
            className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
              mode === 'found'
                ? 'bg-secondary text-white border border-teal-600 shadow-md scale-[1.01]'
                : 'text-teal-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <i className="fa-solid fa-hand-holding-heart text-sm"></i>
            <span>I Found Something</span>
          </button>
        </div>

        {/* Error alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{error}</span>
          </div>
        )}

        {/* Form Card */}
        <div
          className={`bg-surface rounded-brand p-6 sm:p-8 transition-all ${
            mode === 'lost'
              ? 'border-2 border-amber-400/50 shadow-2xl ring-4 ring-black/15'
              : 'border border-brandBorder shadow-brand'
          }`}
        >
          <ReportForm
            key={mode}
            mode={mode}
            onSubmit={handleSubmit}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
