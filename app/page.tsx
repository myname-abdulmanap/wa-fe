import WhatsAppStatus from '@/components/WhatsAppStatus';
import AdminPanel from '@/components/AdminPanel';
import { ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col antialiased">
      {/* Top Navigation */}
      <header className="border-b border-zinc-900 bg-zinc-950/50 backdrop-blur px-4 py-3 sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded bg-emerald-500/10 p-1 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h1 className="text-sm font-semibold tracking-tight">PQ Gateway Dashboard</h1>
        </div>
        <div className="text-[11px] font-medium text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
          v1.0.0 Stable
        </div>
      </header>

      {/* Grid Layout Container */}
      <section className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Kolom Kiri: Status Engine */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold tracking-wider text-zinc-500 uppercase px-1">Sesi Gerbang WhatsApp</h2>
          <WhatsAppStatus />
        </div>

        {/* Kolom Kanan: CRUD Rules */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-xs font-bold tracking-wider text-zinc-500 uppercase px-1">Manajemen Aturan Routing & CRUD</h2>
          <AdminPanel />
        </div>
      </section>
    </main>
  );
}