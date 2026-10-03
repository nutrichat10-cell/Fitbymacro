import React, { useState } from 'react';
import { ShieldCheck, Key, ArrowRight, X, ExternalLink } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface TokenAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitToken: (token: string) => void;
}

export const TokenAccessModal: React.FC<TokenAccessModalProps> = ({
  isOpen,
  onClose,
  onSubmitToken,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) {
      setErrorMsg('Please enter a valid token');
      return;
    }
    onSubmitToken(tokenInput.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white text-[#1B3E09] w-full max-w-md rounded-3xl p-6 sm:p-7 border border-[#1B3E09]/[0.06] shadow-[0_20px_50px_-20px_rgba(27,62,9,0.12)] relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#EBF3EC] hover:bg-[#1B3E09] flex items-center justify-center text-[#1B3E09] hover:text-[#EBF3EC] transition-all cursor-pointer border border-[#1B3E09]/[0.06]"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/[0.06] flex items-center justify-center shadow-xs">
            <Key className="w-5 h-5 text-[#1B3E09]" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#1B3E09] tracking-tight">Access Personal Dashboard</h3>
            <p className="text-xs text-[#1B3E09]/70 font-medium">Enter your WhatsApp private session token</p>
          </div>
        </div>

        <p className="text-xs text-[#1B3E09]/75 font-medium leading-relaxed">
          Every Fitbymacro user is assigned a private encryption token so you can view your personal calorie balance,
          macros, and meals in any web browser without needing a password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black text-[#1B3E09] uppercase tracking-wider mb-1.5">
              Dashboard Token / Secret Key
            </label>
            <input
              type="text"
              required
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g. demo_user or usr_7f9b8c"
              className="w-full px-4 py-3 rounded-xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] text-[#1B3E09] placeholder-[#1B3E09]/40 font-mono text-sm font-bold focus:border-[#1B3E09] focus:ring-1 focus:ring-[#1B3E09] focus:outline-none"
            />
            {errorMsg && <p className="text-xs text-rose-600 mt-1 font-bold">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-2xl font-black text-sm text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white shadow-xl shadow-[#1B3E09]/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Open My Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-[#1B3E09]/[0.06] flex items-center justify-between text-xs text-[#1B3E09]/75">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1B3E09]" />
            End-to-end encrypted
          </span>
          <button
            type="button"
            onClick={() => {
              setTokenInput('demo_user');
            }}
            className="text-xs text-[#1B3E09] hover:underline font-bold cursor-pointer"
          >
            Use Demo Token
          </button>
        </div>
      </div>
    </div>
  );
};
