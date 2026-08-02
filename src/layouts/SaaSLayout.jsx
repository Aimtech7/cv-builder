import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  LayoutTemplate,
  Sparkles,
  Briefcase,
  CreditCard,
  Settings,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Target,
  MessageSquare,
  Search,
  UserCheck,
  Milestone,
  Compass,
  Globe,
  Globe2,
  Award,
  TrendingUp,
  FolderKanban,
  FolderLock,
  Share2,
  Building2,
  Layout,
} from 'lucide-react';
import { UserButton, useUser } from '@clerk/react';
import APP_CONFIG from '@/config/appConfig';
import ThemeToggle from '@/components/custom/ThemeToggle';

function SaaSLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useUser();

  const userEmail = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress || '';
  const isAdmin = userEmail === 'austinemakwaka254@gmail.com';

  const baseNavGroups = [
    {
      group: 'CAREER PLATFORM',
      items: [
        { label: 'Career Dashboard', path: '/dashboard/career', icon: Target },
        { label: 'AI Job Search', path: '/dashboard/career/job-search', icon: Search },
        { label: 'Recruiter Simulator', path: '/dashboard/career/recruiter-simulator', icon: UserCheck },
        { label: 'Applications Tracker', path: '/dashboard/applications', icon: Briefcase },
        { label: 'AI Tools', path: '/dashboard/ai-tools', icon: Sparkles },
      ],
    },
    {
      group: 'RESUME & DOCUMENTS',
      items: [
        { label: 'My Resumes', path: '/dashboard/resumes', icon: FileText },
        { label: 'Document Center', path: '/dashboard/career/document-center', icon: FolderKanban },
        { label: 'Cover Letters', path: '/dashboard/cover-letters', icon: FileText },
        { label: 'Template Marketplace', path: '/dashboard/career/template-marketplace', icon: Layout },
        { label: 'Career Vault', path: '/dashboard/career/vault', icon: FolderLock },
      ],
    },
    {
      group: 'SKILLS & GROWTH',
      items: [
        { label: 'Career Timeline', path: '/dashboard/career/timeline', icon: Milestone },
        { label: 'Skill Roadmaps', path: '/dashboard/career/skill-roadmaps', icon: Compass },
        { label: 'Certifications', path: '/dashboard/career/certifications', icon: Award },
        { label: 'Salary Intelligence', path: '/dashboard/career/salary', icon: TrendingUp },
        { label: 'Interview Prep', path: '/dashboard/interview-prep', icon: MessageSquare },
      ],
    },
    {
      group: 'GLOBAL & BRANDING',
      items: [
        { label: 'Freelancer Profile', path: '/dashboard/career/freelancer', icon: Globe },
        { label: 'International Resume', path: '/dashboard/career/international', icon: Globe2 },
        { label: 'Immigration Docs', path: '/dashboard/career/immigration-docs', icon: FileText },
        { label: 'Personal Branding', path: '/dashboard/career/personal-branding', icon: Share2 },
        { label: 'Company Insights', path: '/dashboard/career/company-insights', icon: Building2 },
      ],
    },
    {
      group: 'ACCOUNT',
      items: [
        { label: 'Billing & Plans', path: '/dashboard/billing', icon: CreditCard },
        { label: 'Settings', path: '/dashboard/settings', icon: Settings },
      ],
    },
  ];

  const navGroups = isAdmin
    ? [
        {
          group: 'ADMINISTRATION',
          items: [
            { label: 'Admin Platform', path: '/admin', icon: ShieldCheck },
          ],
        },
        ...baseNavGroups,
      ]
    : baseNavGroups;

  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r bg-white dark:bg-slate-900 sticky top-0 h-screen z-30">
        
        {/* Brand Header */}
        <div className="p-5 border-b flex items-center gap-3">
          <Link to="/dashboard" className="flex items-center gap-2">
            <img src="/logo.svg" alt="AimnexTech Logo" className="h-8 w-auto" />
            <span className="font-bold text-lg text-primary tracking-tight">AimnexTech</span>
          </Link>
        </div>

        {/* Navigation links */}
        <div className="flex-1 py-4 px-3 space-y-4 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.group} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                {group.group}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </div>
                    {active && <ChevronRight className="h-4 w-4 opacity-70" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* User Info Footer */}
        <div className="p-4 border-t bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <UserButton />
          </div>
          <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {APP_CONFIG.defaultRole}
          </span>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="h-16 border-b bg-white dark:bg-slate-900 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Security Layer Active</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle showLabel={false} />
            <UserButton />
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative flex-1 max-w-xs w-full bg-white dark:bg-slate-900 flex flex-col h-full shadow-2xl">
              <div className="p-4 border-b flex items-center justify-between">
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
                  <img src="/logo.svg" alt="AimnexTech Logo" className="h-7 w-auto" />
                  <span className="font-bold text-base text-primary">AimnexTech</span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 py-4 px-3 space-y-4 overflow-y-auto">
                {navGroups.map((group) => (
                  <div key={group.group} className="space-y-1">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                      {group.group}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                            active
                              ? 'bg-primary text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-500'}`} />
                            <span>{item.label}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default SaaSLayout;
