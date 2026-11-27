import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import VerifyEmailModal from './VerifyEmailModal';


export default function EmailBanner() {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!user || user.emailVerifiedAt || dismissed) return null;

  return (
    <>
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3 transition-all">
        <div className="flex items-center gap-2 max-w-6xl mx-auto w-full justify-between">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation text-amber-600"></i>
            <span>
              Your email <strong>{user.email}</strong> is not verified yet. Verify it to secure your account.
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setModalOpen(true)}
              className="px-3 py-1 font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white rounded-md shadow-sm transition-colors flex items-center gap-1.5"
            >
              <i className="fa-solid fa-envelope-circle-check text-[10px]"></i>
              <span>Verify Email</span>
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="text-amber-700 hover:text-amber-900 text-xs px-1.5 py-1"
              title="Dismiss for this session"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      </div>

      <VerifyEmailModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
