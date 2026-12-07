import React, { useState } from 'react';
import { Check, Copy, Database, Sparkles } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { seedStarterArticlesToSupabase } from '../../lib/articleService';

interface SupabaseSetupPanelProps {
  onSeeded?: () => void;
}

export const SupabaseSetupPanel: React.FC<SupabaseSetupPanelProps> = ({
  onSeeded,
}) => {
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const handleSeed = async () => {
    try {
      setSeeding(true);
      setSeedMessage(null);
      const count = await seedStarterArticlesToSupabase();
      setSeedMessage(
        count > 0
          ? `Imported ${count} starter editorial articles into Supabase.`
          : 'Starter articles already exist in Supabase.'
      );
      onSeeded?.();
    } catch (err) {
      setSeedMessage(
        err instanceof Error ? err.message : 'Failed to seed starter articles.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const copyEnvSnippet = () => {
    navigator.clipboard?.writeText(
      'VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co\nVITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY'
    );
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-3xl text-white font-light">
          Database &amp; <span className="italic text-[#E5D5C5]">Deployment</span>
        </h2>
        <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">
          Supabase connection status for GitHub Pages
        </p>
      </div>

      {/* Status Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isSupabaseConfigured ? 'bg-emerald-400' : 'bg-[#E5D5C5]'
              }`}
            />
            <span className="text-xs font-mono uppercase tracking-widest text-white">
              {isSupabaseConfigured
                ? 'Connected to Supabase PostgreSQL + Auth'
                : 'Local Preview Mode (Browser Storage)'}
            </span>
          </div>
          <p className="text-sm text-zinc-400 font-light max-w-2xl">
            {isSupabaseConfigured
              ? 'Articles and visitor logs are stored live in Supabase and synced for all visitors on regentina.github.io.'
              : 'Your CMS and Visitor Dashboard are fully interactive locally right now. Connect a free Supabase project to publish articles globally and collect cross-visitor analytics on GitHub Pages.'}
          </p>
        </div>

        {isSupabaseConfigured && (
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="shrink-0 px-5 py-2.5 rounded-full border border-white/20 text-xs font-mono uppercase tracking-widest text-white hover:bg-white hover:text-black transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{seeding ? 'Importing...' : 'Import 3 Starter Articles'}</span>
          </button>
        )}
      </div>

      {seedMessage && (
        <div className="p-4 rounded-2xl bg-[#121212] border border-[#E5D5C5]/30 text-sm text-[#E5D5C5]">
          {seedMessage}
        </div>
      )}

      {/* Setup Steps */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10 space-y-6">
        <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-[#E5D5C5]">
          <Database className="w-4 h-4" />
          <span>4-Step Live Supabase Setup (Free Tier)</span>
        </div>

        <ol className="space-y-4 text-sm text-zinc-300 font-light list-decimal list-inside">
          <li>
            Create a free project at <span className="text-white font-mono">supabase.com</span>.
          </li>
          <li>
            Open <span className="text-white font-mono">SQL Editor</span> in Supabase and execute the file{' '}
            <span className="text-[#E5D5C5] font-mono">supabase/schema.sql</span> from this repository.
          </li>
          <li>
            In <span className="text-white font-mono">Authentication → Users</span>, create your admin account (and optionally disable public signups under Authentication → Providers → Email).
          </li>
          <li>
            Add your Project URL &amp; Anon Key to <span className="text-white font-mono">.env</span> locally and to GitHub{' '}
            <span className="text-white font-mono">Settings → Secrets and variables → Actions</span>:
          </li>
        </ol>

        <div className="relative p-4 rounded-2xl bg-[#060606] border border-white/10 font-mono text-xs text-zinc-300">
          <button
            onClick={copyEnvSnippet}
            className="absolute top-3 right-3 px-3 py-1 rounded-full border border-white/10 text-[10px] uppercase tracking-widest text-zinc-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            {copiedKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedKey ? 'Copied' : 'Copy'}</span>
          </button>
          <pre className="overflow-x-auto pr-20">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY`}
          </pre>
        </div>
      </div>
    </div>
  );
};
