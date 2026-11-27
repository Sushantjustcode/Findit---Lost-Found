import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import VerifyEmailModal from './VerifyEmailModal';
import { confirmDialog, toast } from '../utils/alert';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  const handleLogout = async () => {
    const result = await confirmDialog({
      title: 'Log out?',
      text: 'Are you sure you want to end your session?',
      icon: 'question',
      confirmButtonText: 'Yes, Log Out',
      cancelButtonText: 'Stay Logged In',
    });

    if (result.isConfirmed) {
      logout();
      setMenuOpen(false);
      navigate('/');
      toast.fire({
        icon: 'success',
        title: 'Logged out successfully',
      });
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav className="sticky top-0 z-40 bg-surface border-b border-brandBorder shadow-brand">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="text-xl font-extrabold text-primary hover:text-secondary transition-colors flex items-center gap-2 flex-shrink-0"
            onClick={closeMenu}
          >
            <i className="fa-solid fa-magnifying-glass-location text-secondary text-lg"></i>
            <span>FindIt</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-2 flex-1 justify-center">
            <NavLink
              to="/browse"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? "bg-teal-50 text-secondary"
                    : "text-brandMuted hover:text-secondary hover:bg-mintBg"
                }`
              }
            >
              <i className="fa-solid fa-compass text-xs"></i>
              <span>Browse Items</span>
            </NavLink>
            {/* {user && (
              <NavLink
                to="/report"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-teal-50 text-secondary'
                      : 'text-brandMuted hover:text-secondary hover:bg-mintBg'
                  }`
                }
              >
                <i className="fa-solid fa-plus-circle text-xs"></i>
                <span>Report Item</span>
              </NavLink>
            )} */}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5 flex-shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-primary max-w-[130px] truncate flex items-center gap-1.5">
                  <i className="fa-regular fa-user text-secondary"></i>
                  <span>{user.name}</span>
                </span>

                {/* Email Verification Button or Verified Badge */}
                {user.emailVerifiedAt ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg select-none">
                    <i className="fa-solid fa-circle-check text-emerald-600"></i>
                    <span>Verified</span>
                  </span>
                ) : (
                  <button
                    onClick={() => setVerifyModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg shadow-sm transition-all animate-pulse"
                    title="Click to verify your email via OTP"
                  >
                    <i className="fa-solid fa-triangle-exclamation text-amber-600"></i>
                    <span>Verify Email</span>
                  </button>
                )}

                <NavLink
                  to="/my-reports"
                  className={({ isActive }) =>
                    `px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors flex items-center gap-1.5 ${
                      isActive
                        ? "border-secondary bg-teal-50 text-secondary"
                        : "border-brandBorder text-brandMuted hover:text-primary hover:bg-gray-50"
                    }`
                  }
                >
                  <i className="fa-solid fa-list-check text-xs"></i>
                  <span>My Reports</span>
                </NavLink>

                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-xs font-semibold text-secondary hover:text-white border border-secondary hover:bg-secondary rounded-lg transition-all flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-arrow-right-from-bracket text-xs"></i>
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-sm font-semibold text-brandMuted hover:text-primary rounded-lg border border-brandBorder hover:bg-gray-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 text-sm font-semibold text-white bg-secondary hover:bg-secondary-hover rounded-lg shadow-sm transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            className="md:hidden p-2 rounded-lg text-primary hover:bg-mintBg transition-colors"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <i
              className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"} text-lg`}
            ></i>
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="md:hidden bg-surface border-t border-brandBorder px-4 pt-3 pb-5 flex flex-col gap-2 shadow-lg">
            {user && (
              <div className="pb-2 border-b border-brandBorder flex items-center justify-between">
                <span className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <i className="fa-regular fa-user text-secondary"></i>
                  <span>{user.name}</span>
                </span>
                {user.emailVerifiedAt ? (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                    <i className="fa-solid fa-check text-emerald-600"></i>
                    <span>Verified</span>
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      closeMenu();
                      setVerifyModalOpen(true);
                    }}
                    className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded flex items-center gap-1"
                  >
                    <i className="fa-solid fa-triangle-exclamation text-amber-600"></i>
                    <span>Verify Email</span>
                  </button>
                )}
              </div>
            )}

            <NavLink
              to="/browse"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                  isActive
                    ? "bg-teal-50 text-secondary"
                    : "text-brandDark hover:bg-mintBg"
                }`
              }
              onClick={closeMenu}
            >
              <i className="fa-solid fa-compass text-xs hover:"></i>
              <span>Browse Items</span>
            </NavLink>
            {user && (
              <NavLink
                to="/report"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                    isActive
                      ? "bg-teal-50 text-secondary"
                      : "text-brandDark hover:bg-mintBg"
                  }`
                }
                onClick={closeMenu}
              >
                <i className="fa-solid fa-plus-circle text-xs"></i>
                <span>Report Item</span>
              </NavLink>
            )}

            {user ? (
              <>
                <NavLink
                  to="/my-reports"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                      isActive
                        ? "bg-teal-50 text-secondary"
                        : "text-brandDark hover:bg-mintBg"
                    }`
                  }
                  onClick={closeMenu}
                >
                  <i className="fa-solid fa-list-check text-xs"></i>
                  <span>My Reports</span>
                </NavLink>
                <div className="pt-2 border-t border-brandBorder">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <i className="fa-solid fa-arrow-right-from-bracket text-xs"></i>
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2 border-t border-brandBorder flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center py-2 text-sm font-semibold text-brandDark border border-brandBorder rounded-lg hover:bg-mintBg"
                  onClick={closeMenu}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center py-2 text-sm font-semibold text-white bg-secondary rounded-lg hover:bg-secondary-hover"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Verify Email Modal */}
      <VerifyEmailModal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
      />
    </>
  );
}
