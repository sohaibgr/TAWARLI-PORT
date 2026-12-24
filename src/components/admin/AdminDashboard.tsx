import { type ReactNode, useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  Database,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Home,
  Languages,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  RefreshCw,
  Share2,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  extractSupabaseProjectRef,
  isSupabaseConfigured,
  SUPABASE_STORAGE_BUCKET,
  supabaseProjectUrl,
} from '../../lib/supabase';
import {
  loadAdminCmsSnapshot,
  seedCurrentDefaultsToSupabase,
} from '../../services/cmsService';
import type { AdminCmsSnapshot } from '../../types/cms';
import { TawarliLogo } from '../TawarliLogo';
import { AdminLogin } from './AdminLogin';
import { type AdminToast, ConfirmDialog, ToastStack } from './AdminShared';
import { FounderRecordsManager } from './FounderRecordsManager';
import { ProjectsManager } from './ProjectsManager';
import { ServicesManager } from './ServicesManager';
import { SiteContentEditor } from './SiteContentEditor';

type AdminTab =
  | 'overview'
  | 'homepage'
  | 'services'
  | 'projects'
  | 'founder'
  | 'qualifications'
  | 'certifications'
  | 'ventures'
  | 'contact'
  | 'labels'
  | 'supabase';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onCmsPublished: () => Promise<void>;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'homepage', label: 'Homepage & Assets', icon: <Home className="w-4 h-4" /> },
  { id: 'services', label: 'Services (7)', icon: <Layers className="w-4 h-4" /> },
  { id: 'projects', label: 'Portfolio Projects', icon: <FolderKanban className="w-4 h-4" /> },
  { id: 'founder', label: 'Founder & Portrait', icon: <UserCheck className="w-4 h-4" /> },
  { id: 'qualifications', label: 'Academic Degrees', icon: <GraduationCap className="w-4 h-4" /> },
  { id: 'certifications', label: 'Certificates', icon: <Award className="w-4 h-4" /> },
  { id: 'ventures', label: 'GR AUDITNA & Ventures', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'contact', label: 'Contact & Social', icon: <Share2 className="w-4 h-4" /> },
  { id: 'labels', label: 'Translations (EN/FR/AR)', icon: <Languages className="w-4 h-4" /> },
  { id: 'supabase', label: 'Setup & Security', icon: <ShieldCheck className="w-4 h-4" /> },
];

export function AdminDashboard({ onBackToSite, onCmsPublished }: AdminDashboardProps) {
  const { authReady, user, isAdmin, checkingAdmin, signOutUser } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<AdminCmsSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedConfirmOpen, setSeedConfirmOpen] = useState(false);
  const [toasts, setToasts] = useState<AdminToast[]>([]);

  const pushToast = useCallback((kind: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadAdminCmsSnapshot();
      setSnapshot(data);
      await onCmsPublished();
    } catch (error) {
      pushToast(
        'error',
        error instanceof Error ? error.message : 'Unable to load CMS data from Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }, [onCmsPublished, pushToast]);

  useEffect(() => {
    if (authReady && !checkingAdmin && user?.id && isAdmin) {
      void refreshData();
    }
  }, [authReady, checkingAdmin, user?.id, isAdmin, refreshData]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedCurrentDefaultsToSupabase();
      setSeedConfirmOpen(false);
      await refreshData();
      pushToast('success', 'All current TAWARLI content has been synced to Supabase.');
    } catch (error) {
      pushToast('error', error instanceof Error ? error.message : 'Failed to sync defaults.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady || checkingAdmin || !user || !isAdmin) {
    return <AdminLogin onBackToSite={onBackToSite} />;
  }

  const publishedProjects = snapshot?.projects.filter((p) => p.status === 'published').length || 0;
  const draftProjects = snapshot?.projects.filter((p) => p.status === 'draft').length || 0;
  const projectRef = extractSupabaseProjectRef(supabaseProjectUrl);

  return (
    <div dir="ltr" className="min-h-screen bg-[#030712] text-white flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 h-16 px-4 bg-[#061225]/95 backdrop-blur-xl border-b border-white/[0.08] flex items-center justify-between">
        <TawarliLogo />
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="tawarli-icon-btn w-10 h-10 text-white"
          aria-label="Toggle admin menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex lg:sticky lg:top-0 lg:h-screen w-full lg:w-72 shrink-0 flex-col bg-[#061225] border-e border-white/[0.08] z-30`}
      >
        <div className="hidden lg:flex items-center justify-between h-[72px] px-6 border-b border-white/[0.08]">
          <TawarliLogo />
          <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#00D5FF] px-2 py-0.5 rounded border border-[#00D5FF]/35 bg-[#087BFF]/12">
            CMS
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3.5 space-y-1" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#087BFF]/25 to-[#00D5FF]/12 text-white border border-[#00D5FF]/40 shadow-[0_0_20px_-10px_rgba(0,213,255,0.65)]'
                    : 'text-[#A8B5C7] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className={active ? 'text-[#00D5FF]' : 'text-[#A8B5C7]'}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-3">
          <div className="text-xs min-w-0">
            <p className="text-[#A8B5C7]">Signed in as</p>
            <p className="font-medium text-white truncate">{user.email}</p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="tawarli-btn-secondary w-full min-h-[38px] px-3 text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-2 min-h-[38px] px-3 rounded-lg bg-white/[0.03] border border-white/[0.1] hover:border-red-400/50 hover:text-red-200 text-xs font-medium text-[#A8B5C7] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        {loading && !snapshot ? (
          <div className="py-24 flex flex-col items-center gap-3 text-sm text-[#A8B5C7]">
            <Loader2 className="w-7 h-7 text-[#00D5FF] animate-spin" />
            <span>Loading CMS records from Supabase...</span>
          </div>
        ) : snapshot ? (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#00D5FF] mb-1">
                      TAWARLI Content Management System
                    </p>
                    <h1 className="font-display text-3xl font-bold text-white tracking-tight">
                      Dashboard Overview
                    </h1>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void refreshData()}
                      className="tawarli-btn-secondary min-h-[40px] px-4 text-xs font-medium"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeedConfirmOpen(true)}
                      className="tawarli-btn-primary min-h-[40px] px-4 text-xs font-semibold"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Import Website Defaults</span>
                    </button>
                  </div>
                </div>

                {!snapshot.hasCloudData && (
                  <div className="rounded-xl bg-[#087BFF]/12 border border-[#00D5FF]/35 p-5 text-sm text-[#D8E7FF] leading-relaxed">
                    <strong className="text-white block mb-1">First-time Supabase CMS Setup</strong>
                    Your Supabase database is connected, but no CMS records exist yet. Click{' '}
                    <strong>Import Website Defaults</strong> above to load your current homepage, 7
                    services, 6 portfolio projects, founder profile, degrees, HP LIFE certificate,
                    GR AUDITNA, contact info, and EN/FR/AR translations into Supabase PostgreSQL so
                    you can manage them anytime.
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Published Projects', value: publishedProjects, hint: `${draftProjects} draft` },
                    { label: 'Services', value: snapshot.services.length, hint: 'Target: 7 disciplines' },
                    { label: 'Academic Degrees', value: snapshot.qualifications.length, hint: 'Text-only cards' },
                    { label: 'Certificates & Ventures', value: snapshot.certifications.length + snapshot.ventures.length, hint: `${snapshot.certifications.length} cert · ${snapshot.ventures.length} venture` },
                  ].map((stat) => (
                    <div key={stat.label} className="tawarli-glass rounded-xl p-5">
                      <p className="text-xs text-[#A8B5C7]">{stat.label}</p>
                      <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-[11px] text-[#00D5FF]">{stat.hint}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {NAV_ITEMS.filter((i) => i.id !== 'overview' && i.id !== 'supabase').map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className="tawarli-glass-interactive rounded-xl p-5 text-start flex items-center gap-3.5 cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-lg bg-[#087BFF]/14 border border-[#00D5FF]/30 text-[#00D5FF] flex items-center justify-center shrink-0">
                        {item.icon}
                      </span>
                      <span className="font-display font-semibold text-white text-sm">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(activeTab === 'homepage' ||
              activeTab === 'contact' ||
              activeTab === 'founder' ||
              activeTab === 'labels') && (
              <SiteContentEditor
                docId={activeTab}
                snapshot={snapshot}
                onRefresh={refreshData}
                onToast={pushToast}
              />
            )}

            {activeTab === 'services' && (
              <ServicesManager
                services={snapshot.services}
                onRefresh={refreshData}
                onToast={pushToast}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsManager
                projects={snapshot.projects}
                onRefresh={refreshData}
                onToast={pushToast}
              />
            )}

            {(activeTab === 'qualifications' ||
              activeTab === 'certifications' ||
              activeTab === 'ventures') && (
              <FounderRecordsManager
                mode={activeTab}
                qualifications={snapshot.qualifications}
                certifications={snapshot.certifications}
                ventures={snapshot.ventures}
                onRefresh={refreshData}
                onToast={pushToast}
              />
            )}

            {activeTab === 'supabase' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Supabase Setup & Security Checklist
                  </h2>
                  <p className="text-sm text-[#A8B5C7] mt-1">
                    Project Ref:{' '}
                    <code className="text-[#00D5FF] font-mono">{projectRef}</code>{' '}
                    ({isSupabaseConfigured ? 'Configured' : 'Missing env vars'})
                  </p>
                </div>

                <div className="tawarli-glass rounded-xl p-6 space-y-5 text-sm text-[#A8B5C7] leading-relaxed">
                  <div>
                    <h3 className="font-display font-semibold text-white mb-1">
                      1. PostgreSQL Schema & Row Level Security (RLS)
                    </h3>
                    <p>
                      Execute <code className="text-[#00D5FF] font-mono">supabase/schema.sql</code>{' '}
                      once inside your <em>Supabase Dashboard → SQL Editor</em>. It creates all 8
                      tables (<code className="text-white">admins</code>,{' '}
                      <code className="text-white">site_content</code>,{' '}
                      <code className="text-white">site_drafts</code>,{' '}
                      <code className="text-white">services</code>,{' '}
                      <code className="text-white">projects</code>,{' '}
                      <code className="text-white">qualifications</code>,{' '}
                      <code className="text-white">certifications</code>,{' '}
                      <code className="text-white">ventures</code>). Public visitors can read{' '}
                      <code className="text-white">status = &apos;published&apos;</code> rows only;
                      drafts and all write actions require a verified admin user.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-white mb-1">
                      2. Supabase Auth (Email & Password — Owner Only)
                    </h3>
                    <p>
                      Only the confirmed owner account{' '}
                      <strong className="text-white">{user.email}</strong> can access the admin
                      dashboard. Manage or reset the owner password directly in{' '}
                      <em>Supabase Dashboard → Authentication → Users</em>. Public sign-ups should
                      remain disabled under <em>Authentication → Sign In / Providers</em>. All
                      existing <code className="text-white">public.admins</code> and RLS policies
                      remain fully enforced on the database server.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-white mb-1">
                      3. Supabase Storage Bucket & Policies
                    </h3>
                    <p>
                      Bucket:{' '}
                      <code className="text-white font-mono">{SUPABASE_STORAGE_BUCKET}</code>{' '}
                      (public read, 10 MB image cap, JPEG/PNG/WebP/AVIF). Created automatically when
                      you run <code className="text-[#00D5FF] font-mono">supabase/schema.sql</code>{' '}
                      with admin-only upload, update, and delete policies scoped to{' '}
                      <code className="text-white">projects/</code>,{' '}
                      <code className="text-white">founder/</code>,{' '}
                      <code className="text-white">certificates/</code>, and{' '}
                      <code className="text-white">assets/</code>.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-white mb-1">
                      4. Migration Safety
                    </h3>
                    <p>
                      Your existing Firebase configuration files remain preserved in the repository
                      until you verify all Supabase tables, Auth sign-in, and image uploads. See{' '}
                      <code className="text-[#00D5FF] font-mono">SUPABASE_SETUP.md</code> for full
                      key setup and verification steps.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </main>

      <ConfirmDialog
        open={seedConfirmOpen}
        title="Import Current Website Defaults?"
        message="This writes the current homepage copy, contact/social links, founder bio, 7 services, 6 demo projects, 3 academic degrees, HP LIFE certificate, and GR AUDITNA entries into Supabase PostgreSQL as published records. Existing entries with matching IDs will be updated."
        confirmLabel="Import & Publish Defaults"
        busy={seeding}
        onConfirm={() => void handleSeedDefaults()}
        onCancel={() => setSeedConfirmOpen(false)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
