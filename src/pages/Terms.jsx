import React from 'react';
import Header from '../components/custom/Header';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft } from 'lucide-react';
import APP_CONFIG from '../config/appConfig';

export default function Terms() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-10 shadow-sm space-y-8">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
              <FileText className="h-3.5 w-3.5" /> Terms & Conditions
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Terms of Service</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">1. Acceptance of Terms</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              By accessing or using {APP_CONFIG.name}, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">2. Service Description & AI Usage</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {APP_CONFIG.name} provides AI-assisted resume building, cover letter writing, job application tracking, and career coaching tools.
            </p>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-amber-800 dark:text-amber-300 space-y-1">
              <strong>Important AI Disclosure:</strong>
              <p>
                AI-generated suggestions and estimated ATS match scores are provided for assistance and guidance. Users are responsible for reviewing and verifying all resume content, achievements, and qualifications prior to job submission. Estimated ATS scores do not guarantee employer recruitment outcomes.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">3. User Responsibilities</h2>
            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <li>You must provide accurate and truthful information when constructing your career records.</li>
              <li>You are responsible for keeping your login credentials confidential.</li>
              <li>You agree not to attempt unauthorized access to platform administrative systems or other user accounts.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">4. Subscriptions & Billing</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Paid subscriptions (Pro / Premium) are processed securely via Paystack. Plan features, quotas, and renewal terms are clearly described on our Pricing page. Subscriptions can be canceled at any time from your Billing settings.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">5. Limitation of Liability</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              To the maximum extent permitted by law, {APP_CONFIG.name} and its operators shall not be liable for any indirect, incidental, or consequential damages resulting from the use or inability to use our services or employment decisions made by third-party recruiters.
            </p>
          </section>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            For support or legal inquiries, reach out to <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-primary hover:underline">{APP_CONFIG.supportEmail}</a>.
          </div>
        </div>
      </main>

      <footer className="border-t py-6 text-center text-xs text-slate-500 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-center gap-4">
          <Link to="/terms" className="hover:underline">Terms of Service</Link>
          <span>•</span>
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
          <span>•</span>
          <Link to="/pricing" className="hover:underline">Pricing</Link>
        </div>
      </footer>
    </div>
  );
}
