import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { AdminStats, Region, CategorieDepense } from "../types";
import {
  Shield,
  Users,
  Database,
  ShoppingBag,
  Bell,
  Upload,
  Trash2,
  CheckCircle,
  FileText,
  RefreshCw,
  PlusCircle,
} from "lucide-react";

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<CategorieDepense[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Formulaire d'import rapide
  const [importRegionCode, setImportRegionCode] = useState<string>("DKR");
  const [importCatId, setImportCatId] = useState<number>(1);
  const [importAnnee, setImportAnnee] = useState<number>(2026);
  const [importMois, setImportMois] = useState<number>(6);
  const [importValeur, setImportValeur] = useState<number>(109.5);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, regList, catList] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getRegions(),
        api.getCategories(),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setRegions(regList);
      setCategories(catList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: number, email: string) => {
    if (!confirm(`Confirmez-vous la suppression du compte ${email} ?`)) return;
    try {
      await api.deleteAdminUser(userId);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression.");
    }
  };

  const handleManualImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const item = {
        regionCode: importRegionCode,
        categorieId: Number(importCatId),
        annee: Number(importAnnee),
        mois: Number(importMois),
        valeurIndice: Number(importValeur),
        source: "Saisie Manuelle Superviseur ANSD",
      };

      await api.importIndices([item]);
      setImportSuccess("Indice de prix importé et synchronisé en base !");
      setTimeout(() => setImportSuccess(null), 4000);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || "Erreur lors de l'importation.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* En-tête */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-slate-900 text-white rounded-full text-xs font-bold">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>Console de Supervision ANSD</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Panneau d'Administration & Gestion
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Supervisez l'usage de la plateforme citoyenne, gérez les comptes utilisateurs et injectez les nouvelles séries statistiques de l'IHPC.
        </p>
      </div>

      {importSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-sm flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{importSuccess}</span>
        </div>
      )}

      {/* Cartes KPI Globales */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Utilisateurs</p>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">{stats?.statistiques.totalUsers || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Paniers créés</p>
          <p className="text-2xl font-black text-emerald-600 font-mono mt-1">{stats?.statistiques.totalPaniers || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Alertes actives</p>
          <p className="text-2xl font-black text-amber-600 font-mono mt-1">{stats?.statistiques.totalAlertes || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Indices en base</p>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">{stats?.statistiques.totalIndices || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Régions couvertes</p>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">{stats?.statistiques.totalRegions || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Catégories</p>
          <p className="text-2xl font-black text-slate-900 font-mono mt-1">{stats?.statistiques.totalCategories || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Module d'injection manuelle d'indice (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-600" />
              <span>Injecter un Indice Prix</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Mise à jour rapide sans fichier CSV</p>
          </div>

          <form onSubmit={handleManualImport} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Région</label>
              <select
                value={importRegionCode}
                onChange={(e) => setImportRegionCode(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
              >
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.nom} ({r.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Catégorie</label>
              <select
                value={importCatId}
                onChange={(e) => setImportCatId(Number(e.target.value))}
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icone} {c.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Mois (1-12)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={importMois}
                  onChange={(e) => setImportMois(Number(e.target.value))}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Année</label>
                <input
                  type="number"
                  value={importAnnee}
                  onChange={(e) => setImportAnnee(Number(e.target.value))}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Valeur de l'indice (Base 100)</label>
              <input
                type="number"
                step="0.01"
                value={importValeur}
                onChange={(e) => setImportValeur(Number(e.target.value))}
                className="w-full text-sm font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Enregistrer l'indice</span>
            </button>
          </form>
        </div>

        {/* Liste des Utilisateurs (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <span>Utilisateurs Enregistrés ({users.length})</span>
              </h2>
              <p className="text-xs text-slate-500">Supervision des comptes citoyens et administrateurs</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Utilisateur</th>
                  <th className="py-3 px-4">Région</th>
                  <th className="py-3 px-4">Rôle</th>
                  <th className="py-3 px-4 text-center">Paniers</th>
                  <th className="py-3 px-4 text-center">Alertes</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{u.nom}</p>
                      <p className="text-[11px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {u.region?.nom || "Non définie"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.role === "ADMIN" ? "bg-purple-100 text-purple-800" : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{u.totalPaniers}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{u.totalAlertes}</td>
                    <td className="py-3 px-4 text-right">
                      {u.role !== "ADMIN" && (
                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                          title="Supprimer l'utilisateur"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
