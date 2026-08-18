import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Heart } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🇸🇳</span>
              <span className="font-extrabold text-white text-base">Mon Panier Sénégal</span>
              <span className="text-xs bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800 font-semibold">
                ANSD 20 Ans
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Plateforme citoyenne et institutionnelle développée pour célébrer les 20 ans de l'Agence Nationale de la Statistique et de la Démographie (ANSD). Suivez l'Indice Harmonisé des Prix à la Consommation (IHPC) en temps réel.
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">Tableau de bord</Link>
              </li>
              <li>
                <Link to="/panier" className="hover:text-emerald-400 transition-colors">Simulateur Mon Panier</Link>
              </li>
              <li>
                <Link to="/explorer" className="hover:text-emerald-400 transition-colors">Explorateur Public & Export CSV</Link>
              </li>
              <li>
                <Link to="/alertes" className="hover:text-emerald-400 transition-colors">Alertes Inflation</Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">Sources & Partenaires</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://www.ansd.sn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 hover:text-emerald-400 transition-colors"
                >
                  <span>Portail Officiel ANSD</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.uemoa.int"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 hover:text-emerald-400 transition-colors"
                >
                  <span>Harmonisation UEMOA</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <span className="text-slate-500">Données ouvertes sous licence publique</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} ANSD — République du Sénégal. Tous droits réservés.</p>
          <div className="flex items-center space-x-1 text-slate-400">
            <span>Conçu avec rigueur statistique & engagement citoyen</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
