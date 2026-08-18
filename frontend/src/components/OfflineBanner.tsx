import React, { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-amber-600 text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between shadow-md">
      <div className="flex items-center space-x-2 max-w-7xl mx-auto">
        <WifiOff className="w-4 h-4 text-amber-200 animate-pulse" />
        <span>
          <strong>Mode Hors-Ligne (PWA) :</strong> Vous consultez actuellement les dernières données statistiques mises en cache localement.
        </span>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="flex items-center space-x-1 bg-amber-700 hover:bg-amber-800 px-2 py-1 rounded text-[11px] transition-colors"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Réessayer</span>
      </button>
    </div>
  );
};
