"use client";

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Plane, Eye, EyeOff, AlertCircle } from "lucide-react";
import { RootState } from "@/store/store";
import { setAuthModalOpen, setCredentials } from "@/store/authSlice";
import { loginUser, registerUser } from "@/services/authService";

export default function AuthModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector((s: RootState) => s.auth.authModalOpen);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const extractErrorMessage = (err: any): string => {
    if (!err?.response) {
      return "Unable to reach the MakeMyTour backend server. Please check your connection or try again in a moment.";
    }
    const status = err.response.status;
    const msg = err.response.data?.message;
    if (msg) return msg;
    if (status === 401) return "Invalid email or password.";
    if (status === 409) return "Account already exists.";
    return "Authentication failed. Please check your details.";
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Required fields missing. Please enter both email and password.");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setError("Required fields missing. Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const res =
        mode === "login"
          ? await loginUser(trimmedEmail, password)
          : await registerUser(name.trim(), trimmedEmail, password);
      dispatch(setCredentials({ user: res.user, token: res.token }));
      resetForm();
    } catch (err: any) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginUser(demoEmail, demoPass);
      dispatch(setCredentials({ user: res.user, token: res.token }));
      resetForm();
    } catch (err: any) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Plane className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              {mode === "login" ? "Login to MakeMyTour" : "Create Account"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setAuthModalOpen(false))}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Account"}
          </button>

          {mode === "login" && (
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-[11px] font-semibold text-slate-500 text-center">
                Demo Account Credentials
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <div>
                  <p className="font-bold text-slate-800">Demo User (USER)</p>
                  <p className="text-slate-600">demo@makemytour.com</p>
                  <p className="text-slate-500">Pass: Demo@123</p>
                </div>
                <div>
                  <p className="font-bold text-blue-800">Demo Admin (ADMIN)</p>
                  <p className="text-slate-600">admin@makemytour.com</p>
                  <p className="text-slate-500">Pass: Admin@123</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin("demo@makemytour.com", "Demo@123")}
                  className="py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  Login as Demo User
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin("admin@makemytour.com", "Admin@123")}
                  className="py-2 px-3 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-blue-700"
                >
                  Login as Demo Admin
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-center text-slate-500 pt-1">
            {mode === "login" ? "New to MakeMyTour? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                resetForm();
              }}
              className="text-blue-600 font-semibold hover:underline"
            >
              {mode === "login" ? "Create Account" : "Login"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
