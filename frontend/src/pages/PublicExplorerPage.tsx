import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import type { Region, CategorieDepense, PrixIndice } from "../types";
import { TableSkeleton } from "../components/LoadingSkeleton";
import {
  Database,
  Download,
  Filter,
  Search,
  Calendar,
  MapPin,
  Sparkles,
  BarChart2,
  FileSpreadsheet,
} from "lucide-react";

export const PublicExplorerPage: React.FC = () => {
  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<CategorieDepense[]>([]);
  const [indices, setIndices] = useState<PrixIndice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filtres
  const [selectedRegion, setSelectedRegion] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedAnnee, setSelectedAnnee] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    Promise.all([api.getRegions(), api.getCategories()])
      .then(([regList, catList]) => {
        setRegions(regList);
        setCategories(catList);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    loadIndices();
  }, [selectedRegion, selectedCategory, selectedAnnee]);

  const loadIndices = async () => {
    setLoading(true);
    try {
      const data = await api.getIndices({
        regionCode: selectedRegion || undefined,
        categorieId: selectedCategory ? Number(selectedCategory) : undefined,
        annee: selectedAnnee ? Number(selectedAnnee) : undefined,
      });
      setIndices(data);
    } catch (err) {
      console.error("Erreur chargement indices:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    const url = api.getExportCsvUrl({
      regionCode: selectedRegion || undefined,
      categorieId: selectedCategory ? Number(selectedCategory) : undefined,
      annee: selectedAnnee ? Number(selectedAnnee) : undefined,
    });
    window.open(url, "_blank");
  };

  // Filtrage local par recherche textuelle
  const filteredIndices = indices.filter((item) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      item.region.nom.toLowerCase().includes(query) ||
      item.categorie.nom.toLowerCase().includes(query) ||
      item.regionCode.toLowerCase().includes(query) ||
      String(item.annee).includes(query)
    );
  });

  // Calculs statistiques sur la sélection
  const values = filteredIndices.map((i) => i.valeurIndice);
  const avgVal = values.length > 0 ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2) : "0";
  const minVal = values.length > 0 ? Math.min(...values).toFixed(2) : "0";
  const maxVal = values.length > 0 ? Math.max(...values).toFixed(2) : "0";

  const MOIS_NOMS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* En-tête */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200 mb-2">
              <Database className="w-3.5 h-3.5" />
              <span>Portail Open Data Statistique Sénégal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Explorateur des Données Publiques ANSD
            </h1>
            <p className="text-sm text-slate-500 max-w-2xl leading-relaxed mt-1">
              Consultez l'historique complet des indices des prix à la consommation (IHPC) par région et catégorie, sans inscription préalable.
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-sm shadow-emerald-600/20 transition-all hover:scale-[1.02] self-start sm:self-center"
          >
            <Download className="w-4 h-4" />
            <span>Exporter en CSV (Excel)</span>
          </button>
        </div>
      </div>

      {/* Cartes Synthèse Statistiques de la sélection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Enregistrements</p>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">{filteredIndices.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Indice Moyen</p>
          <p className="text-2xl font-black text-emerald-600 font-mono mt-1">{avgVal}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Indice Minimum</p>
          <p className="text-2xl font-black text-slate-700 font-mono mt-1">{minVal}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Indice Maximum</p>
          <p className="text-2xl font-black text-rose-600 font-mono mt-1">{maxVal}</p>
        </div>
      </div>

      {/* Barre de Filtres & Recherche */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Région</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="">Toutes les régions</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.nom} ({r.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Catégorie</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icone} {c.nom}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Année</label>
          <select
            value={selectedAnnee}
            onChange={(e) => setSelectedAnnee(e.target.value)}
            className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="">Toutes les années</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Recherche</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tableau des Indices */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : filteredIndices.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <FileSpreadsheet className="w-10 h-10 mx-auto text-slate-300" />
            <p className="font-semibold text-slate-600">Aucun indice trouvé avec ces critères.</p>
            <p className="text-xs">Essayez d'élargir les filtres de recherche ci-dessus.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-4 px-6">Région</th>
                  <th className="py-4 px-6">Catégorie de Dépense</th>
                  <th className="py-4 px-6">Période</th>
                  <th className="py-4 px-6 text-right">Valeur de l'Indice</th>
                  <th className="py-4 px-6">Source Statistique</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIndices.map((idx) => (
                  <tr key={idx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-800 flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{idx.region.nom}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">
                        {idx.regionCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center space-x-2">
                        <span>{idx.categorie.icone}</span>
                        <span className="font-medium text-slate-800">{idx.categorie.nom}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-medium">
                      {MOIS_NOMS[idx.mois - 1]} {idx.annee}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-slate-900">
                      {idx.valeurIndice.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-slate-500 max-w-xs truncate">
                      {idx.source || "ANSD - IHPC"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
