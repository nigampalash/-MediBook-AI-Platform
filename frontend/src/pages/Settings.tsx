import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Shield, Moon, Sun, CheckCircle, Save } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, updateProfile, mfaToggle } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mfa, setMfa] = useState(user?.mfaEnabled || false);
  
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [mfaSuccess, setMfaSuccess] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name, email });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleMfaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setMfa(checked);
    await mfaToggle(checked);
    setMfaSuccess(true);
    setTimeout(() => setMfaSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">System Settings</h2>
        <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Configure accounts, notifications, and cybersecurity preferences</p>
      </div>

      {/* Profile Form */}
      <div className="p-6 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <User size={14} /> Profile Configurations
        </h3>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5"
            >
              <Save size={14} /> Save Profile
            </button>
            {saveSuccess && (
              <span className="text-xs text-emerald-500 font-bold flex items-center gap-1">
                <CheckCircle size={14} /> Changes saved successfully!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Security Section */}
      <div className="p-6 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Shield size={14} /> Security & 2FA
        </h3>

        <div className="flex items-start justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Two-Factor Authentication (2FA)</p>
            <p className="text-[10px] text-slate-400 leading-relaxed max-w-sm">
              Protect your clinical medical details with an extra layer of defense. A secure code will be requested upon log in attempts.
            </p>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="2fa-toggle"
              checked={mfa}
              onChange={handleMfaChange}
              className="w-9 h-5 bg-slate-200 dark:bg-slate-700 checked:bg-primary rounded-full appearance-none cursor-pointer transition-colors relative before:absolute before:h-4 before:w-4 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 checked:before:translate-x-4 before:transition-transform"
            />
          </div>
        </div>
        {mfaSuccess && (
          <p className="text-xs text-emerald-500 font-bold flex items-center gap-1">
            <CheckCircle size={14} /> 2FA settings synced successfully.
          </p>
        )}
      </div>

      {/* Styling preferences */}
      <div className="p-6 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Moon size={14} /> Design Display Preferences
        </h3>

        <div className="flex items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Dark Theme</p>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Switch between Light and Dark visual modes dynamically.
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
          >
            {theme === 'light' ? (
              <>
                <Moon size={14} /> <span>Toggle Dark</span>
              </>
            ) : (
              <>
                <Sun size={14} /> <span>Toggle Light</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
