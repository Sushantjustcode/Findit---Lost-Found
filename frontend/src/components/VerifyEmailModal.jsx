import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import api from '../api/axios';
import { toast } from '../utils/alert';



export default function VerifyEmailModal({ isOpen, onClose }) {
  const { user, updateUserData } = useAuth();

  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('ready'); // 'ready' | 'sent' | 'success'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // Countdown timer effect
  useEffect(() => {
    let interval = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  if (!isOpen || !user) return null;

  const handleSendOtp = async () => {
    setLoading(true);
    setError('');
    setInfo('');
    try {
      const res = await api.post('/auth/send-otp');
      const msg = res.data?.message || 'Verification code sent to your email!';
      setInfo(msg);
      setStep('sent');
      setResendTimer(60); // 60 seconds cooldown timer
      toast.fire({
        icon: 'info',
        title: 'Verification code sent to your email',
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to send verification code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/verify-otp', { otp: otp.trim() });
      const payload = res.data?.data || res.data;
      if (payload.user) {
        updateUserData(payload.user);
      }
      setStep('success');
      toast.fire({
        icon: 'success',
        title: 'Email verified successfully!',
      });
      setTimeout(() => {
        onClose();
        setStep('ready');
        setOtp('');
        setResendTimer(0);
      }, 1600);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid or expired verification code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setInfo('');
    setOtp('');
    setStep('ready');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-surface rounded-brand border border-brandBorder shadow-brand-hover p-6 relative">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-brandMuted hover:text-brandDark text-sm p-1.5 rounded-lg"
          aria-label="Close"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>

        {step === 'success' ? (
          <div className="text-center py-6">
            <i className="fa-solid fa-circle-check text-5xl text-emerald-500"></i>
            <h3 className="mt-4 text-xl font-extrabold text-primary">Email Verified!</h3>
            <p className="mt-1 text-xs text-brandMuted">
              Your email ({user.email}) is now verified and active.
            </p>
          </div>
        ) : (
          <div>
            <div className="text-center mb-6">
              <i className="fa-solid fa-envelope-circle-check text-4xl text-secondary"></i>
              <h3 className="mt-2 text-xl font-extrabold text-primary">Verify Your Email</h3>
              <p className="mt-1 text-xs text-brandMuted">
                {step === 'sent'
                  ? `Enter the 6-digit code sent to ${user.email}`
                  : `We will send a one-time verification code (OTP) to ${user.email}`}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                <i className="fa-solid fa-circle-exclamation"></i>
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="mb-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs text-secondary font-medium flex items-center gap-2">
                <i className="fa-solid fa-circle-info"></i>
                <span>{info}</span>
              </div>
            )}

            {step === 'ready' ? (
              <div className="space-y-4">
                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm bg-secondary hover:bg-secondary-hover shadow-sm active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-paper-plane text-xs"></i>
                      <span>Send Verification Code</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-brandDark mb-1">
                    Enter 6-Digit Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="e.g. 123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    autoFocus
                    className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-center tracking-[6px] text-lg font-bold text-primary placeholder:tracking-normal placeholder:font-normal placeholder:text-sm placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm bg-secondary hover:bg-secondary-hover shadow-sm active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-check text-xs"></i>
                      <span>Verify Code</span>
                    </>
                  )}
                </button>

                {/* Resend with Countdown Timer */}
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading || resendTimer > 0}
                    className="text-xs text-secondary hover:underline font-semibold disabled:opacity-60 disabled:hover:no-underline disabled:cursor-not-allowed flex items-center justify-center gap-1.5 mx-auto transition-opacity"
                  >
                    <i className={`fa-solid fa-rotate-right text-[10px] ${loading ? 'animate-spin' : ''}`}></i>
                    {resendTimer > 0 ? (
                      <span>
                        Resend code in <strong className="text-primary font-bold">{resendTimer}s</strong>
                      </span>
                    ) : (
                      <span>Didn't receive code? Resend OTP</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
