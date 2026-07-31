/**
 * Admin API Service Wrapper
 * All requests send the user email and id in headers for server-side verification.
 */

function getAuthHeaders(userEmail, userId) {
  return {
    "Content-Type": "application/json",
    "x-user-email": userEmail || "",
    "x-user-id": userId || "",
  };
}

export const AdminApi = {
  /**
   * Check if email is recognized server-side as platform administrator
   */
  async checkAdminAuth(userEmail) {
    if (!userEmail) return { isAdmin: false };
    try {
      const res = await fetch(`/api/admin/check-auth?email=${encodeURIComponent(userEmail)}`);
      const data = await res.json();
      return data;
    } catch (err) {
      console.error("Error checking admin auth:", err);
      return { isAdmin: false, error: err.message };
    }
  },

  /**
   * Fetch Overview KPIs
   */
  async getOverview(userEmail, userId, dateRange = "all") {
    const res = await fetch(`/api/admin/overview?dateRange=${dateRange}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load overview KPIs");
    return data.data;
  },

  /**
   * Fetch Users List
   */
  async getUsers(userEmail, userId, { search = "", status = "ALL", plan = "ALL", page = 1, limit = 10 } = {}) {
    const params = new URLSearchParams({ search, status, plan, page: String(page), limit: String(limit) });
    const res = await fetch(`/api/admin/users?${params.toString()}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load users list");
    return data.data;
  },

  /**
   * Fetch User Detail
   */
  async getUserDetail(userEmail, userId, targetUserId) {
    const res = await fetch(`/api/admin/users/${targetUserId}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load user details");
    return data.data;
  },

  /**
   * Update User Account Status (ACTIVE/SUSPENDED)
   */
  async setUserStatus(userEmail, userId, targetUserId, status, reason = "") {
    const res = await fetch(`/api/admin/users/${targetUserId}/status`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ status, reason, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to update user status");
    return data.data;
  },

  /**
   * Fetch Subscriptions List
   */
  async getSubscriptions(userEmail, userId, { search = "", plan = "ALL", status = "ALL", page = 1, limit = 10 } = {}) {
    const params = new URLSearchParams({ search, plan, status, page: String(page), limit: String(limit) });
    const res = await fetch(`/api/admin/subscriptions?${params.toString()}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load subscriptions");
    return data.data;
  },

  /**
   * Adjust User Subscription
   */
  async adjustSubscription(userEmail, userId, targetUserId, newPlanId, reason = "") {
    const res = await fetch(`/api/admin/subscriptions/adjust`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ userId: targetUserId, newPlanId, reason, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to adjust subscription");
    return data.data;
  },

  /**
   * Fetch Payments Monitoring List
   */
  async getPayments(userEmail, userId, { search = "", status = "ALL", page = 1, limit = 10 } = {}) {
    const params = new URLSearchParams({ search, status, page: String(page), limit: String(limit) });
    const res = await fetch(`/api/admin/payments?${params.toString()}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load payments");
    return data.data;
  },

  /**
   * Fetch Templates List
   */
  async getTemplates(userEmail, userId) {
    const res = await fetch(`/api/admin/templates`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load templates");
    return data.data;
  },

  /**
   * Update Template Settings
   */
  async updateTemplate(userEmail, userId, templateId, updates) {
    const res = await fetch(`/api/admin/templates/${templateId}`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ ...updates, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to update template");
    return data.data;
  },

  /**
   * Fetch AI Analytics & Usage
   */
  async getAiAnalytics(userEmail, userId) {
    const res = await fetch(`/api/admin/ai`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load AI analytics");
    return data.data;
  },

  /**
   * Update AI Quotas
   */
  async setAiQuotas(userEmail, userId, quotas) {
    const res = await fetch(`/api/admin/ai/quotas`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ ...quotas, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to set AI quotas");
    return data.data;
  },

  /**
   * Fetch Career Tools Analytics
   */
  async getCareerAnalytics(userEmail, userId) {
    const res = await fetch(`/api/admin/career`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load career analytics");
    return data.data;
  },

  /**
   * Fetch System Settings & Feature Flags
   */
  async getSettings(userEmail, userId) {
    const res = await fetch(`/api/admin/settings`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load system settings");
    return data.data;
  },

  /**
   * Update System Settings
   */
  async updateSettings(userEmail, userId, settingsUpdates) {
    const res = await fetch(`/api/admin/settings`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ ...settingsUpdates, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to update settings");
    return data.data;
  },

  /**
   * Update Feature Flags
   */
  async updateFeatureFlags(userEmail, userId, flagsUpdates) {
    const res = await fetch(`/api/admin/feature-flags`, {
      method: "POST",
      headers: getAuthHeaders(userEmail, userId),
      body: JSON.stringify({ ...flagsUpdates, userEmail }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to update feature flags");
    return data.data;
  },

  /**
   * Fetch Audit Logs
   */
  async getAuditLogs(userEmail, userId, { action = "ALL", search = "", page = 1, limit = 15 } = {}) {
    const params = new URLSearchParams({ action, search, page: String(page), limit: String(limit) });
    const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
      headers: getAuthHeaders(userEmail, userId),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Failed to load audit logs");
    return data.data;
  },

  /**
   * Export CSV Data
   */
  getExportUrl(userEmail, userId, type) {
    return `/api/admin/export?type=${type}&userEmail=${encodeURIComponent(userEmail || "")}`;
  },
};
