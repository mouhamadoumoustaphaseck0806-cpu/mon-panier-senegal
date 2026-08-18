const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private getToken(): string | null {
    return localStorage.getItem("auth_token");
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    cacheKey?: string
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(json.message || `Erreur requête HTTP ${response.status}`);
      }

      // Mise en cache locale réussie si cacheKey spécifié
      if (cacheKey) {
        try {
          localStorage.setItem(`cache_${cacheKey}`, JSON.stringify(json));
        } catch (_) {}
      }

      return json as T;
    } catch (err: any) {
      // Fallback hors ligne si cache disponible
      if (cacheKey) {
        const cached = localStorage.getItem(`cache_${cacheKey}`);
        if (cached) {
          console.warn(`[PWA Offline] Utilisation des données en cache pour ${cacheKey}`);
          return JSON.parse(cached) as T;
        }
      }
      throw err;
    }
  }

  // ===== Auth =====
  async register(data: { email: string; password: string; nom: string; regionId: number }) {
    return this.request<{ message: string; token: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }) {
    return this.request<{ message: string; token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getMe() {
    return this.request<any>("/auth/me");
  }

  async updateProfile(data: { nom?: string; regionId?: number; currentPassword?: string; newPassword?: string }) {
    return this.request<any>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // ===== Données de Référence =====
  async getRegions() {
    return this.request<any[]>("/regions", {}, "regions");
  }

  async getCategories() {
    return this.request<any[]>("/categories", {}, "categories");
  }

  // ===== Indices & Statistiques =====
  async getIndices(params: { regionCode?: string; categorieId?: number; annee?: number; mois?: number } = {}) {
    const query = new URLSearchParams();
    if (params.regionCode) query.append("regionCode", params.regionCode);
    if (params.categorieId) query.append("categorieId", String(params.categorieId));
    if (params.annee) query.append("annee", String(params.annee));
    if (params.mois) query.append("mois", String(params.mois));

    const qs = query.toString() ? `?${query.toString()}` : "";
    return this.request<any[]>(`/indices${qs}`, {}, `indices_${qs}`);
  }

  getExportCsvUrl(params: { regionCode?: string; categorieId?: number; annee?: number } = {}) {
    const query = new URLSearchParams();
    if (params.regionCode) query.append("regionCode", params.regionCode);
    if (params.categorieId) query.append("categorieId", String(params.categorieId));
    if (params.annee) query.append("annee", String(params.annee));
    const qs = query.toString() ? `?${query.toString()}` : "";
    return `${API_BASE_URL}/indices/export${qs}`;
  }

  async getInflationSummary(regionCode?: string) {
    const qs = regionCode ? `?regionCode=${regionCode}` : "";
    return this.request<any>(`/stats/summary${qs}`, {}, `summary_${regionCode || "national"}`);
  }

  async getRegionalComparison(regionCode: string, categorieId?: number) {
    const query = new URLSearchParams({ regionCode });
    if (categorieId) query.append("categorieId", String(categorieId));
    return this.request<any[]>(`/stats/comparison?${query.toString()}`, {}, `comp_${regionCode}_${categorieId || "all"}`);
  }

  // ===== Panier Utilisateur & Simulation =====
  async simulateBasket(regionCode: string, lignes: { categorieId: number; quantiteEstimee: number; budgetAlloue: number }[]) {
    return this.request<any>("/paniers/simulate", {
      method: "POST",
      body: JSON.stringify({ regionCode, lignes }),
    });
  }

  async getUserPaniers() {
    return this.request<any[]>("/paniers");
  }

  async getPanierById(id: number) {
    return this.request<any>(`/paniers/${id}`);
  }

  async createPanier(nomPanier: string, lignes: { categorieId: number; quantiteEstimee: number; budgetAlloue: number }[]) {
    return this.request<any>("/paniers", {
      method: "POST",
      body: JSON.stringify({ nomPanier, lignes }),
    });
  }

  async updatePanier(id: number, nomPanier?: string, lignes?: { categorieId: number; quantiteEstimee: number; budgetAlloue: number }[]) {
    return this.request<any>(`/paniers/${id}`, {
      method: "PUT",
      body: JSON.stringify({ nomPanier, lignes }),
    });
  }

  async deletePanier(id: number) {
    return this.request<any>(`/paniers/${id}`, {
      method: "DELETE",
    });
  }

  // ===== Alertes =====
  async getUserAlertes() {
    return this.request<any[]>("/alertes");
  }

  async getAlerteTriggers() {
    return this.request<{ declenchements: any[] }>("/alertes/check");
  }

  async createAlerte(categorieId: number, seuilVariation: number, actif = true) {
    return this.request<any>("/alertes", {
      method: "POST",
      body: JSON.stringify({ categorieId, seuilVariation, actif }),
    });
  }

  async updateAlerte(id: number, seuilVariation?: number, actif?: boolean) {
    return this.request<any>(`/alertes/${id}`, {
      method: "PUT",
      body: JSON.stringify({ seuilVariation, actif }),
    });
  }

  async deleteAlerte(id: number) {
    return this.request<any>(`/alertes/${id}`, {
      method: "DELETE",
    });
  }

  // ===== Admin =====
  async getAdminStats() {
    return this.request<any>("/admin/stats");
  }

  async getAdminUsers() {
    return this.request<any[]>("/admin/users");
  }

  async deleteAdminUser(id: number) {
    return this.request<any>(`/admin/users/${id}`, {
      method: "DELETE",
    });
  }

  async importIndices(items: any[]) {
    return this.request<any>("/admin/import", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  }
}

export const api = new ApiService();
