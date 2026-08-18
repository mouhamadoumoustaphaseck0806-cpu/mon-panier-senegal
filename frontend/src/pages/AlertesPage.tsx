import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { CategorieDepense, Alerte, AlerteTrigger } from "../types";
import {
  Bell,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Send,
  ArrowUpRight,
} from "lucide-react";

export const AlertesPage: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<CategorieDepense[]>([]);
  const [alertes, setAlertes] = useState<Alerte[]>([]);
  const [triggers, setTriggers] = useState<AlerteTrigger[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Formulaire nouvelle alerte
  const [selectedCatId, setSelectedCatId] = useState<number>(1);
  const [seuilVariation, setSeuilVariation] = useState<number>(3.0);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [testPushSent, setTestPushSent] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [catList, alerteList, triggerData] = await Promise.all([
        api.getCategories(),
        api.getUserAlertes(),
        api.getAlerteTriggers(),
      ]);
      setCategories(catList);
      setAlertes(alerteList);
      if (triggerData?.declenchements) {
        setTriggers(triggerData.declenchements);
      }
      if (catList.length > 0) {
        setSelectedCatId(catList[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlerte = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createAlerte(Number(selectedCatId), Number(seuilVariation));
      setSuccessMsg("Alerte d'inflation activée avec succès !");
      setTimeout(() => setSuccessMsg(null), 3000);
      loadData();
    } catch (err: any) {
      alert(err.message || "Erreur lors de la création.");
    }
  };

  const handleToggleActive = async (alerte: Alerte) => {
    try {
      await api.updateAlerte(alerte.id, undefined, !alerte.actif);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer cette alerte ?")) return;
    try {
      await api.deleteAlerte(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulatePush = () => {
    setTestPushSent(true);
    setTimeout(() => setTestPushSent(false), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* En-tête */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-xs font-bold border border-rose-200">
          <Bell className="w-3.5 h-3.5" />
          <span>Système d'Alerte Précose</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Surveillance & Alertes Personnalisées
        </h1>
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Définissez vos seuils de tolérance face à l'inflation pour votre région ({user?.region?.nom || "Sénégal"}). Vous serez notifié dès qu'un poste de dépense dépasse vos critères.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-sm flex items-center space-x-2">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Alertes Déclenchées (En direct) */}
      {triggers.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-rose-600 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Alertes Actuellement Déclenchées ({triggers.length})</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {triggers.map((t) => (
              <div
                key={t.alerteId}
                className="p-5 rounded-3xl bg-gradient-to-br from-rose-500/10 to-amber-500/10 border border-rose-300 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-rose-200">
                      {t.icone}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{t.categorieNom}</h3>
                      <p className="text-xs text-slate-500">Région : {t.region}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-rose-600 text-white rounded-full text-xs font-black">
                    +{t.variationObservee}% (1M)
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-white/70 p-3 rounded-xl border border-rose-200/50">
                  {t.message}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Seuil configuré : <strong>+{t.seuilConfigure}%</strong></span>
                  <span>Détecté via IHPC ANSD</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Formulaire Création d'Alerte (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Configurer une Nouvelle Alerte</h2>
            <p className="text-xs text-slate-500 mt-1">
              Soyez averti dès qu'une hausse mensuelle anormale est enregistrée.
            </p>
          </div>

          <form onSubmit={handleCreateAlerte} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Catégorie de dépense surveillée
              </label>
              <select
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(Number(e.target.value))}
                className="w-full text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icone} {c.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Seuil de hausse critique (% sur 1 mois)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="50"
                  value={seuilVariation}
                  onChange={(e) => setSeuilVariation(Number(e.target.value))}
                  className="w-full font-mono font-bold text-base text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-10 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <span className="absolute right-3.5 top-3 text-xs font-bold text-slate-400 pointer-events-none">
                  %
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Exemple : 3.0% pour recevoir une notification dès qu'une hausse de 3% survient sur le mois.
              </p>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-600/20 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Créer cette alerte</span>
            </button>
          </form>

          {/* Simulateur Push/Email notification */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Canal de Notification</h3>
            <p className="text-xs text-slate-500">
              Notification Push Mobile (PWA) & Email institutionnel connectés.
            </p>
            <button
              type="button"
              onClick={handleSimulatePush}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Tester une notification push de démonstration</span>
            </button>

            {testPushSent && (
              <div className="p-3 bg-slate-900 text-white text-xs rounded-xl flex items-center space-x-2 animate-in fade-in">
                <span>🔔 Notification push simulée avec succès sur votre appareil !</span>
              </div>
            )}
          </div>
        </div>

        {/* Liste des Alertes Configurées (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Mes Alertes Actives ({alertes.length})</h2>
              <p className="text-xs text-slate-500 mt-1">Gérez et ajustez vos seuils d'avertissement</p>
            </div>
          </div>

          {alertes.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <Bell className="w-10 h-10 mx-auto text-slate-300" />
              <p className="font-semibold text-slate-600">Aucune alerte paramétrée pour l'instant.</p>
              <p className="text-xs">Ajoutez vos premières catégories à surveiller à l'aide du formulaire.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alertes.map((a) => (
                <div
                  key={a.id}
                  className={`p-4 rounded-2xl border transition-colors flex items-center justify-between ${
                    a.actif ? "bg-slate-50/80 border-slate-200/80" : "bg-slate-100/40 border-slate-200/40 opacity-60"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl p-2 bg-white rounded-xl shadow-xs border border-slate-200/60">
                      {a.categorie.icone || "📦"}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{a.categorie.nom}</h4>
                      <p className="text-xs text-slate-500">
                        Seuil : <span className="font-bold text-rose-600">+{a.seuilVariation}% / mois</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleToggleActive(a)}
                      title={a.actif ? "Désactiver l'alerte" : "Activer l'alerte"}
                      className="text-slate-500 hover:text-emerald-600 transition-colors"
                    >
                      {a.actif ? (
                        <ToggleRight className="w-7 h-7 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="w-7 h-7 text-slate-400" />
                      )}
                    </button>

                    <button
                      onClick={() => handleDelete(a.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
