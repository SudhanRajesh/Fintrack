import React, { useState } from 'react';
import { ASSETS } from '../data/mockData';

interface LoginScreenProps {
  onLogin: (employeeId: string, password: string) => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [employeeId, setEmployeeId] = useState('EMP-2002');
  const [password, setPassword] = useState('sudhan@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    onLogin(employeeId || 'EMP-2002', password)
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : '';
        setLoginError(message.includes('401') ? 'Invalid employee ID or password.' : `Backend connection failed${message ? `: ${message}` : '. Check Wi-Fi and try again.'}`);
      })
      .finally(() => {
      setIsLoading(false);
      });
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1c1c] flex flex-col items-center justify-center p-4 sm:p-6 relative">
      {/* Decorative subtle ambient backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center items-center opacity-30">
        <div className="w-[120vw] h-[120vw] max-w-[800px] max-h-[800px] rounded-full bg-gradient-to-tr from-[#e0e0ff] via-[#f3f3f3] to-transparent blur-3xl" />
      </div>

      <main className="w-full max-w-md bg-white sm:bg-[#f9f9f9] rounded-2xl sm:border sm:border-[#e2e2e2] p-6 sm:p-8 flex flex-col items-center shadow-lg sm:shadow-sm relative z-10">
        {/* Logo Section */}
        <div className="mb-6 flex flex-col items-center w-full">
          <div className="w-48 h-28 flex items-center justify-center p-2 rounded-xl bg-white shadow-xs border border-[#eeeeee]">
            <img
              src={ASSETS.logo}
              alt="Finance Collection Agent App Logo"
              className="max-h-24 max-w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Login Form Section */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-6">
          {/* Welcome Text */}
          <div className="text-center">
            <h1 className="text-[28px] font-semibold text-[#000666] mb-1">
              Agent Portal
            </h1>
            <p className="text-[14px] text-[#454652]">
              Sign in to access your daily tasks.
            </p>
          </div>
          {loginError && <p className="text-sm text-[#ba1a1a] text-center">{loginError}</p>}

          {/* Employee ID / Mobile Input */}
          <div className="relative group">
            <input
              id="agent-id"
              name="agent-id"
              type="text"
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder=" "
              className="peer block w-full px-4 pt-5 pb-2 h-[56px] text-[16px] text-[#1a1c1c] bg-transparent border-2 border-[#767683] rounded-lg appearance-none focus:outline-none focus:border-[#000666] transition-colors"
            />
            <label
              htmlFor="agent-id"
              className="absolute text-[14px] text-[#454652] duration-200 transform -translate-y-3.5 scale-75 top-4 left-4 z-10 origin-[0] bg-[#f9f9f9] px-1 peer-focus:text-[#000666] peer-focus:font-medium peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:top-4 pointer-events-none transition-all"
            >
              Employee ID or Mobile
            </label>
          </div>

          {/* Password Input */}
          <div className="relative group">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder=" "
              className="peer block w-full px-4 pt-5 pb-2 pr-12 h-[56px] text-[16px] text-[#1a1c1c] bg-transparent border-2 border-[#767683] rounded-lg appearance-none focus:outline-none focus:border-[#000666] transition-colors"
            />
            <label
              htmlFor="password"
              className="absolute text-[14px] text-[#454652] duration-200 transform -translate-y-3.5 scale-75 top-4 left-4 z-10 origin-[0] bg-[#f9f9f9] px-1 peer-focus:text-[#000666] peer-focus:font-medium peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:top-4 pointer-events-none transition-all"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#454652] hover:text-[#000666] p-2 flex items-center justify-center focus:outline-none"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? 'visibility' : 'visibility_off'}
              </span>
            </button>
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end w-full -mt-2">
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-[13px] font-medium text-[#000666] hover:underline transition-colors cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[56px] bg-[#000666] text-white text-[15px] font-medium rounded-full flex items-center justify-center gap-2 hover:bg-[#1a237e] active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-75"
          >
            {isLoading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  sync
                </span>
                <span>Signing In...</span>
              </>
            ) : (
              'Login'
            )}
          </button>

          {/* Support Info */}
          <div className="mt-2 text-center">
            <button
              type="button"
              onClick={() => setShowSupportModal(true)}
              className="text-[14px] text-[#454652] hover:text-[#000666] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                support_agent
              </span>
              Need help? Contact IT Support
            </button>
          </div>
        </form>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#e2e2e2]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[18px] font-bold text-[#000666]">
                Reset Password
              </h3>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setForgotSubmitted(false);
                }}
                className="text-[#767683] hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {forgotSubmitted ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 rounded-full bg-[#e0e0ff] text-[#000666] flex items-center justify-center mx-auto mb-3">
                  <span className="material-symbols-outlined text-2xl icon-fill">
                    mark_email_read
                  </span>
                </div>
                <p className="text-[14px] text-[#1a1c1c] font-medium">
                  Reset Link Sent!
                </p>
                <p className="text-[13px] text-[#454652] mt-1">
                  A temporary password reset link has been dispatched to your branch supervisor.
                </p>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotSubmitted(false);
                  }}
                  className="mt-4 w-full h-11 bg-[#000666] text-white rounded-full text-[14px] font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[13px] text-[#454652]">
                  Enter your registered Employee ID or Corporate Email to receive an OTP.
                </p>
                <input
                  type="text"
                  placeholder="e.g. EMP-48501"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full h-12 px-3 border border-[#c6c5d4] rounded-lg text-[14px] focus:outline-none focus:border-[#000666]"
                />
                <button
                  onClick={() => setForgotSubmitted(true)}
                  className="w-full h-12 bg-[#000666] text-white rounded-full text-[14px] font-medium hover:bg-[#1a237e]"
                >
                  Send Recovery Link
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* IT Support Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#e2e2e2]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[18px] font-bold text-[#000666]">
                IT Helpdesk Support
              </h3>
              <button
                onClick={() => setShowSupportModal(false)}
                className="text-[#767683] hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3 text-[14px] text-[#454652]">
              <div className="p-3 bg-[#f3f3f3] rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-[#000666]">phone</span>
                <div>
                  <div className="text-[12px] text-[#767683]">Emergency Helpline</div>
                  <div className="font-semibold text-[#1a1c1c]">+1 (800) 555-0199</div>
                </div>
              </div>
              <div className="p-3 bg-[#f3f3f3] rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-[#000666]">mail</span>
                <div>
                  <div className="text-[12px] text-[#767683]">Support Email</div>
                  <div className="font-semibold text-[#1a1c1c]">field-support@apexfinance.corp</div>
                </div>
              </div>
              <div className="p-3 bg-[#f3f3f3] rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-[#000666]">schedule</span>
                <div>
                  <div className="text-[12px] text-[#767683]">Operating Hours</div>
                  <div className="font-medium text-[#1a1c1c]">24/7 Field Agent Support</div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowSupportModal(false)}
              className="mt-5 w-full h-11 bg-[#000666] text-white rounded-full text-[14px] font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
