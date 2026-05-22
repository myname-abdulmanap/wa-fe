'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, CheckCircle2, QrCode, AlertTriangle, Link2 } from 'lucide-react';

interface StatusData {
  sessionName: string;
  status: 'INITIALIZING' | 'QR_READY' | 'CONNECTED' | 'DISCONNECTED';
  lastConnected: string | null;
  updatedAt: string;
}

export default function WhatsAppStatus() {
  const [statusInfo, setStatusInfo] = useState<StatusData | null>(null);
  const [qrCodeString, setQrCodeString] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  // Fungsi fetch data status dan qr sekaligus
  const fetchStatusAndQr = async () => {
    try {
      const resStatus = await fetch(`${API_URL}/wa/status`);
      const jsonStatus = await resStatus.json();
      
      if (jsonStatus.success) {
        setStatusInfo(jsonStatus.data);
        
        // Jika statusnya butuh scan, ambil string QR-nya
        if (jsonStatus.data.status === 'QR_READY') {
          const resQr = await fetch(`${API_URL}/wa/qr`);
          const jsonQr = await resQr.json();
          if (jsonQr.success) setQrCodeString(jsonQr.qrCode);
        } else {
          setQrCodeString(null);
        }
      }
    } catch (err) {
      console.error('Gagal menghubungi API server backend:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatusAndQr();
    // Auto-polling setiap 5 detik agar QR code tersinkronisasi live
    const interval = setInterval(fetchStatusAndQr, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleReconnect = async () => {
    setActionLoading(true);
    try {
      await fetch(`${API_URL}/wa/reconnect`, { method: 'POST' });
      await fetchStatusAndQr();
    } catch (err) {
      alert('Gagal mengirim perintah reconnect');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 p-4">
        <RefreshCw className="h-5 w-5 animate-spin text-zinc-500" />
      </div>
    );
  }

  const status = statusInfo?.status || 'DISCONNECTED';

  return (
    <div className="w-full max-w-sm rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-zinc-100 shadow-xl">
      {/* Header Sesi (Compact) */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h3 className="text-xs font-semibold text-zinc-400 tracking-wider uppercase">WhatsApp Engine</h3>
          <p className="text-sm font-medium text-zinc-200">{statusInfo?.sessionName || 'default-session'}</p>
        </div>
        
        {/* Badge Status Ringkas */}
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium border ${
          status === 'CONNECTED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
          status === 'QR_READY' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
          'bg-rose-500/10 text-rose-400 border-rose-500/20'
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${
            status === 'CONNECTED' ? 'bg-emerald-400 animate-pulse' :
            status === 'QR_READY' ? 'bg-amber-400 animate-pulse' : 'bg-rose-400'
          }`} />
          {status.replace('_', ' ')}
        </span>
      </div>

      {/* Main Panel Content */}
      <div className="my-5 flex flex-col items-center justify-center">
        {status === 'CONNECTED' && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-xs text-zinc-400 max-w-[200px]">Sistem terhubung aman. Siap merouting alert MQTT.</p>
          </div>
        )}

        {status === 'QR_READY' && qrCodeString ? (
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-lg bg-white p-2.5 shadow-md">
              <QRCodeSVG value={qrCodeString} size={160} level="M" includeMargin={false} />
            </div>
            <p className="text-[11px] text-zinc-400 text-center max-w-[220px]">
              Silakan pindai QR Code di atas melalui menu *Linked Devices* di aplikasi WhatsApp Anda.
            </p>
          </div>
        ) : null}

        {(status === 'INITIALIZING' || (status === 'QR_READY' && !qrCodeString)) && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <RefreshCw className="h-6 w-6 animate-spin text-amber-400" />
            <p className="text-xs text-zinc-400">Menyiapkan enkripsi sesi...</p>
          </div>
        )}

        {status === 'DISCONNECTED' && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <div className="rounded-full bg-rose-500/10 p-3 text-rose-400">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <p className="text-xs text-zinc-400">Koneksi terputus dari server internal.</p>
          </div>
        )}
      </div>

      {/* Footer Action Button (Minimalist) */}
      <div className="mt-2 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
        <span>Aktif sejak: {statusInfo?.lastConnected ? new Date(statusInfo.lastConnected).toLocaleTimeString() : '-'}</span>
        <button
          onClick={handleReconnect}
          disabled={actionLoading}
          className="inline-flex items-center gap-1 rounded bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-750 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors disabled:opacity-50"
        >
          <Link2 className={`h-3 w-3 ${actionLoading ? 'animate-spin' : ''}`} />
          Reset Sesi
        </button>
      </div>
    </div>
  );
}