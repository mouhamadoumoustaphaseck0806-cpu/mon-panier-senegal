import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { AlerteTrigger } from "../types";

interface AlertBannerProps {
  triggers: AlerteTrigger[];
  onDismiss?: (id: number) => void;
}

export const AlertNotificationBanner: React.FC<AlertBannerProps> = ({ triggers }) => {
  if (!triggers || triggers.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      {triggers.map((t) => (
        <div
          key={t.alerteId}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 shadow-sm"
        >
          <div className="flex items-center space-x-3 mb-2 sm:mb-0">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 flex-shrink-0">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                Seuil d'Alerte Dépassé • {t.categorieNom}
              </p>
              <p className="text-sm font-medium text-slate-800">{t.message}</p>
            </div>
          </div>
          <Link
            to="/alertes"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition-colors self-end sm:self-auto"
          >
            <span>Gérer mes alertes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ))}
    </div>
  );
};
