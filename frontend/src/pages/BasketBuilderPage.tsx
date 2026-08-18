import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Region, CategorieDepense, BasketSimulationResult, PanierUtilisateur } from "../types";
import {
  ShoppingBag,
  Calculator,
  Save,
  Trash2,
  FolderOpen,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  CheckCircle,
  HelpCircle,
  RefreshCw,
  Plus,
} from "lucide-react";

export const BasketBuilderPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<CategorieDepense[]>([]);
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>("DKR");

  // Allocation de budget par catégorie { [catId]: number }
  const [allocations, setAllocations] = useState<Record<number, number>>({
    1: 150000, // Alimentation
    2: 80000,  // Logement
    3: 45000,  // Transport
    4: 30000,  // Santé
    5: 25000,  // Éducation
    6: 40000,  // Autres
  });

  const [simulation, setSimulation] = useState<BasketSimulationResult | null>(null);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [basketName, setBasketName] = useState<string>("Mon Panier Familial");
  const [savedBaskets, setSavedBaskets] = useState<PanierUtilisateur[]>([]);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Charger régions, catégories et paniers de l'utilisateur
  useEffect(() => {
    Promise.all([api.getRegions(), api.getCategories()])
      .then(([regList, catList]) => {
        setRegions(regList);
        setCategories(catList);

        if (user?.region?.code) {
          setSelectedRegionCode(user.region.code);
        } else if (regList.length > 0) {
          setSelectedRegionCode(regList[0].code);
        }
      })
      .catch((err) => console.error("Erreur chargement:", err));

    if (isAuthenticated) {
      loadSavedBaskets();
    }
  }, [isAuthenticated, user]);

  const loadSavedBaskets = async () => {
    try {
      const data = await api.getUserPaniers();
      setSavedBaskets(data);
    } catch (err) {
      console.error("Erreur récupération paniers:", err);
    }
  };

  // Exécuter la simulation à chaque modification des allocations ou de la région
  useEffect(() => {
    runSimulation();
  }, [allocations, selectedRegionCode]);

  const runSimulation = async () => {
    if (!selectedRegionCode) return;

    const lignes = Object.entries(allocations)
      .map(([catId, budget]) => ({
        categorieId: Number(catId),
        quantiteEstimee: 1,
        budgetAlloue: Number(budget) || 0,
      }))
      .filter((l) => l.budgetAlloue > 0);

    if (lignes.length === 0) {
      setSimulation(null);
      return;
    }

    setSimulating(true);
    try {
      const result = await api.simulateBasket(selectedRegionCode, lignes);
      setSimulation(result);
    } catch (err: any) {
      console.error("Erreur simulation:", err);
    } finally {
      setSimulating(false);
    }
  };

  const handleBudgetChange = (catId: number, value: string) => {
    const num = parseInt(value, 10);
    setAllocations((prev) => ({
      ...prev,
      [catId]: isNaN(num) ? 0 : Math.max(0, num),
    }));
  };

  // Profils prédéfinis
  const applyPreset = (type: "famille" | "etudiant" | "celibataire") => {
    if (type === "famille") {
      setBasketName("Panier Famille (Dakar)");
      setAllocations({ 1: 180000, 2: 90000, 3: 50000, 4: 35000, 5: 30000, 6: 45000 });
    } else if (type === "etudiant") {
      setBasketName("Panier Étudiant / Jeune Diplômé");
      setAllocations({ 1: 45000, 2: 30000, 3: 15000, 4: 5000, 5: 15000, 6: 15000 });
    } else if (type === "celibataire") {
      setBasketName("Panier Actif Célibataire");
      setAllocations({ 1: 90000, 2: 60000, 3: 35000, 4: 15000, 5: 0, 6: 25000 });
    }
  };

  const handleSaveBasket = async () => {
    if (!isAuthenticated) {
      setErrorMsg("Veuillez vous connecter pour sauvegarder vos paniers personnels.");
      return;
    }

    const lignes = Object.entries(allocations)
      .map(([catId, budget]) => ({
        categorieId: Number(catId),
        quantiteEstimee: 1,
        budgetAlloue: Number(budget) || 0,
      }))
      .filter((l) => l.budgetAlloue > 0);

    if (lignes.length === 0) {
      setErrorMsg("Votre panier ne contient aucune dépense.");
      return;
    }

    try {
      setErrorMsg(null);
      await api.createPanier(basketName, lignes);
      setSaveSuccess("Panier sauvegardé avec succès dans votre espace !");
      setTimeout(() => setSaveSuccess(null), 4000);
      loadSavedBaskets();
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la sauvegarde.");
    }
  };

  const handleLoadBasket = (panier: PanierUtilisateur) => {
    setBasketName(panier.nomPanier);
    const newAlloc: Record<number, number> = {};
    panier.lignes.forEach((l) => {
      newAlloc[l.categorieId] = l.budgetAlloue;
    });
    setAllocations(newAlloc);
  };

  const handleDeleteBasket = async (id: number) => {
    if (!confirm("Voulez-vous supprimer ce panier sauvegardé ?")) return;
    try {
      await api.deletePanier(id);
      loadSavedBaskets();
    } catch (err) {
      console.error(err);
    }
  };

  const totalBudgetActuel = Object.values(allocations).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* En-tête */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-bold border border-amber-200">
          <Calculator className="w-3.5 h-3.5" />
          <span>Simulateur d'Inflation Personnalisé</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Constructeur & Simulateur « Mon Panier »
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          Personnalisez votre budget mensuel par poste de dépense. Le simulateur applique les indices statistiques réels de l'ANSD pour révéler combien ce même panier vous coûtait il y a 6 mois et 12 mois.
        </p>

        {/* Profils prédéfinis */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Profils types :</span>
          <button
            onClick={() => applyPreset("famille")}
            className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-200"
          >
            👨‍👩‍👧‍👦 Ménage Famille (~430k)
          </button>
          <button
            onClick={() => applyPreset("celibataire")}
            className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-200"
          >
            🧑 Actif Seul (~225k)
          </button>
          <button
            onClick={() => applyPreset("etudiant")}
            className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-200"
          >
            🎓 Étudiant (~125k)
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-sm flex items-center space-x-2 animate-in fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-900 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Colonne Gauche : Configuration du Panier (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Nom de votre panier
              </label>
              <input
                type="text"
                value={basketName}
                onChange={(e) => setBasketName(e.target.value)}
                className="w-full text-base font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="Ex : Panier Mensuel Famille"
              />
            </div>

            <div className="w-full sm:w-48">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Région de résidence
              </label>
              <select
                value={selectedRegionCode}
                onChange={(e) => setSelectedRegionCode(e.target.value)}
                className="w-full text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.nom} ({r.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Liste des postes de dépenses */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Allocations Budgétaires Mensuelles (FCFA)
            </h3>

            <div className="space-y-3">
              {categories.map((cat) => {
                const currentVal = allocations[cat.id] || 0;
                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-slate-200/60">
                        {cat.icone || "📦"}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{cat.nom}</h4>
                        <p className="text-[11px] text-slate-500 max-w-xs line-clamp-1">{cat.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-auto">
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          step="1000"
                          value={currentVal === 0 ? "" : currentVal}
                          onChange={(e) => handleBudgetChange(cat.id, e.target.value)}
                          placeholder="0"
                          className="w-36 text-right font-mono font-bold text-sm bg-white border border-slate-300 rounded-xl px-3 py-2 pr-12 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <span className="absolute right-3 top-2.5 text-xs font-semibold text-slate-400 pointer-events-none">
                          FCFA
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions & Sauvegarde */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left w-full sm:w-auto">
              <span className="text-xs text-slate-500">Budget total alloué :</span>
              <p className="text-2xl font-black text-slate-900 font-mono">
                {totalBudgetActuel.toLocaleString("fr-FR")} <span className="text-sm text-slate-600 font-sans">FCFA / mois</span>
              </p>
            </div>

            <button
              onClick={handleSaveBasket}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-600/20 transition-all hover:scale-[1.02]"
            >
              <Save className="w-4 h-4" />
              <span>Sauvegarder ce panier</span>
            </button>
          </div>
        </div>

        {/* Colonne Droite : Résultats de la Simulation (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Carte Résultat Synthèse */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-700 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xl">📊</span>
                <h3 className="font-bold text-base text-slate-200">Impact de l'Inflation Réelle</h3>
              </div>
              {simulating && <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />}
            </div>

            {simulation ? (
              <div className="space-y-6">
                {/* Comparaison Coût Aujourd'hui vs Passé */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
                    <p className="text-xs text-slate-300 uppercase font-semibold">Coût Actuel Estimé</p>
                    <p className="text-3xl font-black font-mono text-emerald-400 mt-1">
                      {simulation.totalActuel.toLocaleString("fr-FR")} <span className="text-sm text-white">FCFA</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[11px] text-slate-400">Il y a 6 mois</p>
                      <p className="text-lg font-bold font-mono text-slate-200 mt-0.5">
                        {simulation.totalIlYA6Mois.toLocaleString("fr-FR")} F
                      </p>
                      <span className="inline-flex items-center text-xs font-semibold text-rose-400 mt-1">
                        <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                        +{simulation.variation6MoisPct}%
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[11px] text-slate-400">Il y a 12 mois</p>
                      <p className="text-lg font-bold font-mono text-slate-200 mt-0.5">
                        {simulation.totalIlYA12Mois.toLocaleString("fr-FR")} F
                      </p>
                      <span className="inline-flex items-center text-xs font-semibold text-rose-400 mt-1">
                        <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                        +{simulation.variation12MoisPct}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Surcoût Monétaire Net */}
                <div className="p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl">
                  <p className="text-xs text-emerald-200 font-semibold">Surcoût annuel pour votre ménage :</p>
                  <p className="text-xl font-extrabold font-mono text-emerald-300 mt-1">
                    +{simulation.difference12MoisFCFA.toLocaleString("fr-FR")} FCFA / mois
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Soit environ +{(simulation.difference12MoisFCFA * 12).toLocaleString("fr-FR")} FCFA supplémentaires dépensés par an pour le même panier.
                  </p>
                </div>

                {/* Détail par Catégorie de Dépense */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Hausse sur 12 mois par catégorie
                  </h4>
                  <div className="space-y-2 text-xs">
                    {simulation.detailsParCategorie.map((item) => (
                      <div key={item.categorieId} className="flex items-center justify-between text-slate-300 py-1 border-b border-white/5">
                        <span className="flex items-center gap-1.5">
                          <span>{item.icone}</span>
                          <span>{item.categorieNom}</span>
                        </span>
                        <span className="font-mono font-bold text-rose-400">
                          +{item.variation12MoisPct}% (+{(item.budgetActuel - item.budgetIlYA12Mois).toLocaleString("fr-FR")} F)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">
                Renseignez vos montants de dépenses à gauche pour calculer la simulation en temps réel.
              </p>
            )}
          </div>

          {/* Paniers Enregistrés par l'Utilisateur */}
          {isAuthenticated && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-emerald-600" />
                <span>Mes Paniers Sauvegardés</span>
              </h3>

              {savedBaskets.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Vous n'avez pas encore de panier enregistré. Créez et sauvegardez vos configurations pour les retrouver à tout moment.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {savedBaskets.map((p) => {
                    const totalP = p.lignes.reduce((a, b) => a + b.budgetAlloue, 0);
                    return (
                      <div
                        key={p.id}
                        className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 flex items-center justify-between hover:bg-slate-100/80 transition-colors"
                      >
                        <div>
                          <p className="font-bold text-sm text-slate-900">{p.nomPanier}</p>
                          <p className="text-xs text-slate-500 font-mono">
                            {totalP.toLocaleString("fr-FR")} FCFA • {p.lignes.length} catégories
                          </p>
                        </div>

                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleLoadBasket(p)}
                            className="px-2.5 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold hover:bg-emerald-200 transition-colors"
                          >
                            Charger
                          </button>
                          <button
                            onClick={() => handleDeleteBasket(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
