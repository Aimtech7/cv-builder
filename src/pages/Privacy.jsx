import React from 'react';
import Header from '../components/custom/Header';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import APP_CONFIG from '../config/appConfig';

export default function Privacy() {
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
              <Shield className="h-3.5 w-3.5" /> Privacy & Data Protection
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">1. Overview</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              At {APP_CONFIG.name}, we are committed to safeguarding your personal data and privacy. This Privacy Policy explains how your information is collected, processed, and secured when using our AI-powered resume builder, cover letter engine, and career management tools.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">2. Data We Collect</h2>
            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <li><strong>Account & Authentication Information:</strong> Managed securely via Clerk / Google OAuth, including your name and email address.</li>
              <li><strong>Resume & Career Data:</strong> Work history, educational background, skills, contact details, projects, job tracker records, and cover letters provided by you.</li>
              <li><strong>Payment Information:</strong> Processed securely via Paystack. We do not directly handle or store raw payment card credentials.</li>
              <li><strong>Usage & AI Interactions:</strong> Aggregated usage metadata and prompts submitted for resume analysis and content generation.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">3. How We Use Your Data</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your data is utilized solely to deliver, improve, and secure our SaaS platform features, including generating tailored resume suggestions, calculating job alignment metrics, processing subscription billing, and preventing platform abuse.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">4. Third-Party Services & AI Disclosure</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              We leverage trusted infrastructure providers to power our platform:
            </p>
            <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <li><strong>Authentication:</strong> Clerk Authentication & Google Identity Services.</li>
              <li><strong>AI Processing:</strong> Google Gemini API for intelligent content generation. Prompts are used strictly for immediate request execution.</li>
              <li><strong>Payments:</strong> Paystack for secure transaction initialization and subscription management.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">5. User Control & Data Deletion</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              You retain full ownership of your career assets. You can edit or delete individual resumes, applications, cover letters, or your entire account at any time directly through your user settings or by contacting our support team at <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-primary hover:underline">{APP_CONFIG.supportEmail}</a>.
            </p>
          </section>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            For questions regarding this policy or data safety, contact us at <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-primary hover:underline">{APP_CONFIG.supportEmail}</a>.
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
