import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, X, ExternalLink, ArrowRight, Laptop, Smartphone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SyncStatusBanner: React.FC = () => {
  const { isFirestoreQuotaExceeded, setIsSyncModalOpen } = useApp();
  const [isDismissed, setIsDismissed] = useState(false);

  if (!isFirestoreQuotaExceeded || isDismissed) {
    return null;
  }

  const firestoreConsoleUrl =
    'https://console.firebase.google.com/project/stoked-sandbox-hf6jr/firestore/databases/ai-studio-schoolactivityin-d469f115-eac1-49ba-b817-66830ea24347/data?openUpgradeDialog=true';

  return (
    <div className="bg-linear-to-r from-amber-600 to-amber-700 text-white px-4 py-2.5 shadow-sm text-xs font-medium z-20">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
          <span>
            <strong>Sinkronisasi Cloud Tertunda:</strong> Kuota baca harian Firestore (Free Tier) tercapai. Data tersimpan aman di cache lokal perangkat Anda.
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsSyncModalOpen(true)}
            className="px-3 py-1 rounded-lg bg-white text-amber-900 font-bold hover:bg-amber-50 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
            <span>Migrasi Data HP & Laptop</span>
          </button>

          <a
            href={firestoreConsoleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 text-amber-200 hover:text-white transition"
            title="Buka Firebase Console Database"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="p-1 text-amber-200 hover:text-white transition cursor-pointer"
            title="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
