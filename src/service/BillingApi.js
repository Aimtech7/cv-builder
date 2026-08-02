import { PLAN_CONFIG } from "../lib/billing/plans";

/**
 * Frontend Billing API Service (Phase 5 SaaS Monetization)
 * Encapsulates all server interactions for subscriptions, checkout, and payment history.
 */

export const BillingApi = {
  /**
   * Get plans catalog
   */
  async getPlans() {
    try {
      const res = await fetch("/api/billing/plans");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.plans) return data.plans;
      }
    } catch (err) {
      console.warn("Falling back to local PLAN_CONFIG:", err);
    }
    return PLAN_CONFIG;
  },

  /**
   * Get user subscription status from authoritative backend
   */
  async getSubscription(userId = "default_user", userEmail = "") {
    try {
      const params = new URLSearchParams();
      if (userId) params.append("userId", userId);
      if (userEmail) params.append("userEmail", userEmail);
      const res = await fetch(`/api/billing/subscription?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.subscription) return data.subscription;
      }
    } catch (err) {
      console.error("Error fetching subscription:", err);
    }
    return {
      id: `sub_free_${userId}`,
      userId,
      provider: "paystack",
      planId: "free",
      status: "ACTIVE",
      billingInterval: "monthly",
      amount: 0,
      currency: "KES",
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    };
  },

  /**
   * Initialize checkout transaction server-side
   */
  async initializeCheckout({ planId, billingInterval = "monthly", userEmail, userId }) {
    const res = await fetch("/api/billing/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId,
        billingInterval,
        userEmail,
        userId,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to initialize checkout transaction");
    }
    return data.data;
  },

  /**
   * Verify payment server-side
   */
  async verifyPayment(reference, userId) {
    const res = await fetch("/api/billing/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, userId }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to verify transaction");
    }
    return data.data;
  },

  /**
   * Get payment history for authenticated user
   */
  async getPaymentHistory(userId = "default_user") {
    try {
      const res = await fetch(`/api/billing/payments?userId=${encodeURIComponent(userId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.payments) return data.payments;
      }
    } catch (err) {
      console.error("Error fetching payment history:", err);
    }
    return [];
  },

  /**
   * Cancel subscription
   */
  async cancelSubscription(userId) {
    const res = await fetch("/api/billing/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to cancel subscription");
    }
    return data.data;
  },
};

export default BillingApi;
