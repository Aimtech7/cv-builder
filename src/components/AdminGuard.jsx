import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { useNavigate } from "react-router-dom";
import { AdminApi } from "@/service/AdminApi";
import { Loader2, ShieldAlert } from "lucide-react";

/**
 * AdminGuard Component
 * Guarantees that only the authorized platform administrator can access /admin routes.
 * Server authorization check is executed before rendering any admin content.
 */
export default function AdminGuard({ children }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function verifyAdmin() {
      if (!isLoaded) return;

      if (!isSignedIn || !user) {
        navigate("/auth/sign-in");
        return;
      }

      const primaryEmail =
        user.primaryEmailAddress?.emailAddress ||
        user.emailAddresses?.[0]?.emailAddress ||
        "";

      try {
        // Server-side check
        const res = await AdminApi.checkAdminAuth(primaryEmail);
        if (res && res.isAdmin) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
          setErrorMsg("Access Denied: You are not authorized to view the Platform Admin Panel.");
          // Redirect unauthorized users to user dashboard after brief notice
          setTimeout(() => {
            navigate("/dashboard");
          }, 1500);
        }
      } catch (err) {
        console.error("Admin verification error:", err);
        setAuthorized(false);
        setErrorMsg("Failed to verify admin privileges.");
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } finally {
        setChecking(false);
      }
    }

    verifyAdmin();
  }, [isLoaded, isSignedIn, user, navigate]);

  if (!isLoaded || checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6">
        <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Verifying Platform Administrator Credentials...</p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6 text-center">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Access Restricted</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">{errorMsg || "This area is strictly restricted to the platform administrator."}</p>
          <p className="text-[11px] text-slate-500">Redirecting to your user dashboard...</p>
        </div>
      </div>
    );
  }

  return children;
}
