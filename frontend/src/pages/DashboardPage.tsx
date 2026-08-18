import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Region, CategorieDepense, InflationSummary, TimelineDataPoint, AlerteTrigger } from "../types";
import { InflationMetricCard } from "../components/InflationMetricCard";
import { PriceTrendChart } from "../components/PriceTrendChart";
import { RegionalComparisonChart } from "../components/RegionalComparisonChart";
import { AlertNotificationBanner } from "../components/AlertNotificationBanner";
import { CardSkeleton, ChartSkeleton } from "../components/LoadingSkeleton";
import {
  MapPin,
  Calendar,
  Filter,
  ArrowRight,
  TrendingUp,
  ShoppingBag,
  Sparkles,
  Info,
} from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<CategorieDepense[]>([]);
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>("DKR");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined);

  const [summary, setSummary] = useState<InflationSummary | null>(null);
  const [timeline, setTimeline] = useState<TimelineDataPoint[]>([]);
  const [triggers, setTriggers] = useState<AlerteTrigger[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [chartLoading, setChartLoading] = useState<boolean>(false);

  // Charger les régions et catégories
  useEffect(() => {
    Promise.all([api.getRegions(), api.getCategories()])
      .then(([regList, catList]) => {
        setRegions(regList);
        setCategories(catList);

        // Si l'utilisateur est connecté et a une région, la présélectionner
        if (user?.region?.code) {
          setSelectedRegionCode(user.region.code);
        } else if (regList.length > 0) {
          setSelectedRegionCode(regList[0].code);
        }
      })
      .catch((err) => console.error("Erreur chargement métadonnées:", err));
  }, [user]);

  // Charger le résumé d'inflation et la chronologie
  useEffect(() => {
    if (!selectedRegionCode) return;

    setLoading(true);
    Promise.all([
      api.getInflationSummary(selectedRegionCode),
      api.getRegionalComparison(selectedRegionCode, selectedCategoryId),
      isAuthenticated ? api.getAlerteTriggers() : Promise.resolve({ declenchements: [] }),
    ])
      .then(([sumRes, timeRes, trigRes]) => {
        setSummary(sumRes);
        setTimeline(timeRes);
        if (trigRes?.declenchements) {
          setTriggers(trigRes.declenchements);
        }
      })
      .catch((err) => console.error("Erreur chargement données dashboard:", err))
      .finally(() => setLoading(false));
  }, [selectedRegionCode]);

  // Recharger le graphique lors du changement de catégorie
  useEffect(() => {
    if (!selectedRegionCode) return;
    setChartLoading(true);
    api
      .getRegionalComparison(selectedRegionCode, selectedCategoryId)
      .then((timeRes) => setTimeline(timeRes))
      .catch((err) => console.error(err))
      .finally(() => setChartLoading(false));
  }, [selectedCategoryId]);

  const currentRegion = regions.find((r) => r.code === selectedRegionCode);
  const currentCategory = categories.find((c) => c.id === selectedCategoryId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Alertes Actives Banner */}
      <AlertNotificationBanner triggers={triggers} />

      {/* Header & Filtre Région */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Indicateurs Statistiques Officiels ANSD</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Évolution des Prix & Coût de la Vie
          </h1>
          <p className="text-sm text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              Période récente :{" "}
              {summary?.latestPeriod
                ? `Mois ${summary.latestPeriod.mois} / ${summary.latestPeriod.annee}`
                : "Données en cours..."}
            </span>
          </p>
        </div>

        {/* Sélecteur de Région */}
        <div className="flex items-center space-x-3 bg-slate-50 p-2 rounded-2xl border border-slate-200">
          <MapPin className="w-5 h-5 text-emerald-600 ml-2" />
          <div className="flex flex-col">
            <label htmlFor="region-select" className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Région observée
            </label>
            <select
              id="region-select"
              value={selectedRegionCode}
              onChange={(e) => setSelectedRegionCode(e.target.value)}
              className="bg-transparent font-bold text-slate-900 text-sm focus:outline-none cursor-pointer pr-4"
            >
              {regions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.nom} ({r.population.toLocaleString()} hab.)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cartes Métriques (1M, 3M, 12M) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <InflationMetricCard
            title="Inflation Mensuelle"
            period="Sur 1 mois"
            value={summary?.inflation1M || 0}
            description={`Variation des prix par rapport au mois précédent à ${currentRegion?.nom || "Dakar"}`}
            icon="📅"
          />
          <InflationMetricCard
            title="Inflation Trimestrielle"
            period="Sur 3 mois"
            value={summary?.inflation3M || 0}
            description="Tendance à court terme sur le dernier trimestre"
            icon="📈"
          />
          <InflationMetricCard
            title="Inflation Annuelle (Glissement)"
            period="Sur 12 mois"
            value={summary?.inflation12M || 0}
            description="Hausse des prix comparée à la même période l'an dernier"
            icon="📊"
            highlight
          />
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider bg-amber-700/50 px-2.5 py-1 rounded-full">
                Simulateur Personnel
              </span>
              <h3 className="text-base font-bold mt-3">Mon Panier de Courses</h3>
              <p className="text-xs text-amber-100 mt-1">
                Calculez l'impact réel de l'inflation sur vos dépenses mensuelles en FCFA.
              </p>
            </div>
            <Link
              to="/panier"
              className="mt-4 inline-flex items-center justify-between px-4 py-2.5 bg-white text-amber-900 rounded-xl text-xs font-bold hover:bg-amber-50 transition-colors shadow-sm"
            >
              <span>Créer mon panier</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Graphiques Principaux */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Graphique d'Évolution Temporelle (2 colonnes) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <span>Évolution Temporelle de l'Indice des Prix</span>
              </h2>
              <p className="text-xs text-slate-500">
                Comparaison : Région de {currentRegion?.nom} vs Moyenne Nationale (24 mois)
              </p>
            </div>

            {/* Filtre Catégorie */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedCategoryId || ""}
                onChange={(e) => setSelectedCategoryId(e.target.value ? Number(e.target.value) : undefined)}
                className="bg-slate-50 border border-slate-200 text-xs font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icone} {c.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chartLoading ? (
            <ChartSkeleton />
          ) : (
            <PriceTrendChart
              data={timeline}
              regionNom={currentRegion?.nom || "Dakar"}
              categoryNom={currentCategory?.nom}
            />
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-emerald-600 rounded-full" /> Indice Régional {currentRegion?.nom}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-amber-500 rounded-full border-dashed" /> Moyenne Nationale
            </span>
            <span className="text-[11px] text-slate-400">Source : ANSD - Indice Harmonisé</span>
          </div>
        </div>

        {/* Comparaison Régionale par Catégorie (1 colonne) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Indices par Catégorie
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Niveau de prix actuel à {currentRegion?.nom}
            </p>
            <RegionalComparisonChart
              categories={summary?.categories || []}
              regionNom={currentRegion?.nom || "Dakar"}
            />
          </div>

          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <p>
              L'indice est normalisé en base 100. Une valeur de 108 signifie une hausse globale de 8% par rapport à l'année de référence.
            </p>
          </div>
        </div>
      </div>

      {/* Tableau détaillé des Catégories de Dépenses */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Détail par Catégorie de Dépense à {currentRegion?.nom}
            </h2>
            <p className="text-xs text-slate-500">
              Suivi mensuel des 6 composantes majeures du panier de la ménagère sénégalaise
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-4 px-6">Catégorie</th>
                <th className="py-4 px-6 text-right">Indice Actuel</th>
                <th className="py-4 px-6 text-right">Variation 1M</th>
                <th className="py-4 px-6 text-right">Variation 3M</th>
                <th className="py-4 px-6 text-right">Glissement 12M</th>
                <th className="py-4 px-6 text-center">Tendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary?.categories.map((cat) => {
                const isHigh = cat.var12M > 4;
                const isModerate = cat.var12M > 2;

                return (
                  <tr key={cat.categorieId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-medium text-slate-900 flex items-center space-x-3">
                      <span className="text-xl">{cat.icone}</span>
                      <span className="font-semibold">{cat.nom}</span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-slate-800">
                      {cat.valeurIndice.toFixed(2)}
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-medium">
                      <span className={cat.var1M > 0 ? "text-rose-600" : "text-emerald-600"}>
                        {cat.var1M > 0 ? `+${cat.var1M.toFixed(2)}` : cat.var1M.toFixed(2)} %
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-medium">
                      <span className={cat.var3M > 0 ? "text-rose-600" : "text-emerald-600"}>
                        {cat.var3M > 0 ? `+${cat.var3M.toFixed(2)}` : cat.var3M.toFixed(2)} %
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold">
                      <span className={cat.var12M > 0 ? "text-rose-700" : "text-emerald-700"}>
                        {cat.var12M > 0 ? `+${cat.var12M.toFixed(2)}` : cat.var12M.toFixed(2)} %
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isHigh
                            ? "bg-rose-100 text-rose-800"
                            : isModerate
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {isHigh ? "Forte hausse" : isModerate ? "Hausse modérée" : "Faible variation"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
