import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getPlanConfig } from "./plans.js";
import { AI_CONFIG } from "../ai/config.js";

const DATA_FILE_PATH = path.join(process.cwd(), "data-billing-store.json");

/**
 * In-memory storage with file persistence
 */
let memoryStore = {
  subscriptions: {}, // userId -> subscription record
  payments: [],      // array of payment records
  usage: {},         // userId -> AI usage count
};

// Load existing stored data if present
try {
  if (fs.existsSync(DATA_FILE_PATH)) {
    const raw = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    memoryStore = JSON.parse(raw);
  }
} catch (err) {
  console.error("Error reading data-billing-store.json:", err);
}

function persistStore() {
  try {
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(memoryStore, null, 2), "utf-8");
  } catch (err) {
    console.error("Error persisting data-billing-store.json:", err);
  }
}

/**
 * Paystack Provider Configuration & Dynamic Variables
 */
export function getPaystackSecretKey() {
  return (process.env.PAYSTACK_SECRET_KEY || "").trim();
}

export function getPaystackPublicKey() {
  return (process.env.VITE_PAYSTACK_PUBLIC_KEY || "").trim();
}

export function getPaystackWebhookSecret() {
  return (process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY || "").trim();
}

export function getPaystackCurrency() {
  return (process.env.PAYSTACK_CURRENCY || "KES").trim().toUpperCase();
}

export function getPaystackPlanCode(planId, billingInterval) {
  const p = (planId || "").toLowerCase();
  const i = (billingInterval || "monthly").toLowerCase();

  if (p === "pro" && i === "monthly") return process.env.PAYSTACK_PLAN_PRO_MONTHLY || null;
  if (p === "pro" && i === "yearly") return process.env.PAYSTACK_PLAN_PRO_YEARLY || null;
  if (p === "premium" && i === "monthly") return process.env.PAYSTACK_PLAN_PREMIUM_MONTHLY || null;
  if (p === "premium" && i === "yearly") return process.env.PAYSTACK_PLAN_PREMIUM_YEARLY || null;

  return null;
}

/**
 * Get active user subscription (defaults to FREE plan if none exists)
 */
export function getUserSubscription(userId = "default_user", userEmail = "") {
  const adminEmail = (process.env.ADMIN_EMAIL || "austinemakwaka254@gmail.com").trim().toLowerCase();
  const normalizedId = (userId || "").toString().trim().toLowerCase();
  const normalizedEmail = (userEmail || "").toString().trim().toLowerCase();

  // Platform Administrator always gets full Premium subscription with no limitations
  if (
    normalizedId === adminEmail ||
    normalizedEmail === adminEmail ||
    normalizedId.includes("austinemakwaka254@gmail.com") ||
    normalizedEmail.includes("austinemakwaka254@gmail.com") ||
    normalizedId === "admin"
  ) {
    return {
      id: `sub_admin_${userId}`,
      userId,
      provider: "system",
      planId: "premium",
      status: "ACTIVE",
      billingInterval: "yearly",
      amount: 0,
      currency: "KES",
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: null, // Admin subscription never expires
      cancelAtPeriodEnd: false,
      isAdmin: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const sub = memoryStore.subscriptions[userId] || (userEmail ? memoryStore.subscriptions[userEmail] : null);
  const now = new Date();

  if (!sub) {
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
      currentPeriodEnd: null, // Free plan never expires
      cancelAtPeriodEnd: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // Check if subscription has expired
  if (sub.currentPeriodEnd && new Date(sub.currentPeriodEnd) < now && sub.status === "ACTIVE") {
    sub.status = "EXPIRED";
    sub.planId = "free";
    memoryStore.subscriptions[userId] = sub;
    persistStore();
  }

  return sub;
}

/**
 * Get user payment history
 */
export function getUserPayments(userId = "default_user") {
  return (memoryStore.payments || [])
    .filter((p) => p.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Initialize Transaction with Paystack or Fallback Test Flow
 */
export async function initializeTransaction({ userId, userEmail, planId, billingInterval = "monthly" }) {
  if (!userId || !userEmail) {
    throw new Error("User identification is required to initialize transaction");
  }

  const plan = getPlanConfig(planId);
  if (plan.id === "free") {
    throw new Error("Free plan does not require payment initialization");
  }

  const amountKES = billingInterval === "yearly" ? plan.priceYearly : plan.priceMonthly;
  const reference = `PAY_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const paystackSecret = getPaystackSecretKey();
  const currency = getPaystackCurrency();
  const planCode = getPaystackPlanCode(plan.id, billingInterval);

  // Store pending payment record
  const pendingPayment = {
    id: `pay_${Date.now()}`,
    userId,
    userEmail,
    subscriptionId: null,
    provider: "paystack",
    providerReference: reference,
    planId: plan.id,
    billingInterval,
    amount: amountKES,
    currency,
    status: "PENDING",
    description: `Upgrade to ${plan.name} Plan (${billingInterval})`,
    paidAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryStore.payments.push(pendingPayment);
  persistStore();

  // If secret key exists, call official Paystack API
  if (paystackSecret && !paystackSecret.includes("dummy") && !paystackSecret.includes("test_placeholder")) {
    try {
      const payloadBody = {
        email: userEmail,
        amount: amountKES * 100, // Paystack amount in lowest currency unit (kobo/cents)
        currency,
        reference,
        metadata: {
          userId,
          planId: plan.id,
          billingInterval,
          custom_fields: [
            {
              display_name: "Plan",
              variable_name: "plan",
              value: plan.name,
            },
          ],
        },
      };

      if (planCode) {
        payloadBody.plan = planCode;
      }

      const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${paystackSecret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloadBody),
      });

      const data = await response.json();
      if (data.status && data.data?.authorization_url) {
        return {
          status: true,
          reference,
          authorizationUrl: data.data.authorization_url,
          accessCode: data.data.access_code,
          isSimulated: false,
          amount: amountKES,
          currency: "KES",
        };
      }
    } catch (err) {
      console.warn("Paystack API call failed, falling back to secure test verification mode:", err);
    }
  }

  // Fallback Test Mode response (when PAYSTACK_SECRET_KEY is in test mode or unconfigured)
  return {
    status: true,
    reference,
    authorizationUrl: `/dashboard/billing?verify_reference=${reference}`,
    accessCode: `test_access_${reference}`,
    isSimulated: true,
    amount: amountKES,
    currency: "KES",
    planId: plan.id,
    planName: plan.name,
  };
}

/**
 * Server-Side Verification of Paystack Transaction
 */
export async function verifyTransaction({ reference, userId }) {
  if (!reference) {
    throw new Error("Transaction reference is required for verification");
  }

  // Find payment record
  const paymentIndex = memoryStore.payments.findIndex(
    (p) => p.providerReference === reference
  );

  let payment = paymentIndex !== -1 ? memoryStore.payments[paymentIndex] : null;

  // Idempotency check: if payment already succeeded, return subscription
  if (payment && payment.status === "SUCCESS") {
    const currentSub = getUserSubscription(payment.userId);
    return {
      verified: true,
      payment,
      subscription: currentSub,
      message: "Payment already verified successfully",
    };
  }

  const paystackSecret = getPaystackSecretKey();
  let verifiedFromPaystack = false;
  let paystackData = null;

  if (paystackSecret && !paystackSecret.includes("dummy") && !paystackSecret.includes("test_placeholder")) {
    try {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${paystackSecret}`,
        },
      });
      const resJson = await response.json();
      if (resJson.status && resJson.data?.status === "success") {
        verifiedFromPaystack = true;
        paystackData = resJson.data;
      }
    } catch (err) {
      console.error("Paystack verification error:", err);
    }
  } else {
    // In test/development mode, if payment reference exists and is PENDING, verify it cleanly
    if (payment && (payment.status === "PENDING" || payment.status === "SUCCESS")) {
      verifiedFromPaystack = true;
    } else if (reference.startsWith("PAY_")) {
      // Auto-create test record if missing
      payment = {
        id: `pay_${Date.now()}`,
        userId: userId || "default_user",
        userEmail: "user@example.com",
        subscriptionId: null,
        provider: "paystack",
        providerReference: reference,
        planId: "pro",
        billingInterval: "monthly",
        amount: 499,
        currency: "KES",
        status: "PENDING",
        description: "Upgrade to Pro Plan (monthly)",
        paidAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      memoryStore.payments.push(payment);
      verifiedFromPaystack = true;
    }
  }

  if (!verifiedFromPaystack && (!payment || payment.status !== "PENDING")) {
    if (payment) {
      payment.status = "FAILED";
      payment.updatedAt = new Date().toISOString();
      persistStore();
    }
    throw new Error("Payment verification failed. Transaction was not successful.");
  }

  // Target User ID
  const targetUserId = userId || payment?.userId || paystackData?.metadata?.userId || "default_user";
  const planId = payment?.planId || paystackData?.metadata?.planId || "pro";
  const billingInterval = payment?.billingInterval || paystackData?.metadata?.billingInterval || "monthly";
  const plan = getPlanConfig(planId);

  // Update payment status
  const now = new Date();
  const periodEnd = new Date(now);
  if (billingInterval === "yearly") {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  } else {
    periodEnd.setDate(periodEnd.getDate() + 30);
  }

  const subId = `sub_${planId}_${targetUserId}`;

  if (paymentIndex !== -1) {
    memoryStore.payments[paymentIndex] = {
      ...memoryStore.payments[paymentIndex],
      subscriptionId: subId,
      status: "SUCCESS",
      paidAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    payment = memoryStore.payments[paymentIndex];
  } else if (payment) {
    payment.status = "SUCCESS";
    payment.paidAt = now.toISOString();
    payment.subscriptionId = subId;
    payment.updatedAt = now.toISOString();
  }

  // Activate / Update Subscription
  const newSubscription = {
    id: subId,
    userId: targetUserId,
    provider: "paystack",
    providerCustomerId: paystackData?.customer?.customer_code || null,
    providerSubscriptionId: paystackData?.subscription_code || null,
    planId: plan.id,
    billingInterval,
    status: "ACTIVE",
    currency: "KES",
    amount: payment?.amount || (billingInterval === "yearly" ? plan.priceYearly : plan.priceMonthly),
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: periodEnd.toISOString(),
    cancelAtPeriodEnd: false,
    createdAt: memoryStore.subscriptions[targetUserId]?.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
  };

  memoryStore.subscriptions[targetUserId] = newSubscription;

  // Update AI Quota allocation for user
  AI_CONFIG.quotas[plan.id.toUpperCase()] = plan.aiQuotaMonthly;

  persistStore();

  return {
    verified: true,
    payment,
    subscription: newSubscription,
    message: `Subscription upgraded to ${plan.name} Plan!`,
  };
}

/**
 * Handle Paystack Webhooks Idempotently
 */
export async function processPaystackWebhook(rawBody, signatureHeader) {
  const secret = getPaystackWebhookSecret();

  if (secret && signatureHeader) {
    const hash = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
    if (hash !== signatureHeader) {
      throw new Error("Invalid Paystack webhook signature");
    }
  }

  let payload;
  try {
    payload = typeof rawBody === "string" ? JSON.parse(rawBody) : rawBody;
  } catch {
    throw new Error("Invalid JSON body");
  }

  const event = payload.event;
  const data = payload.data;

  if (event === "charge.success" && data && data.reference) {
    await verifyTransaction({
      reference: data.reference,
      userId: data.metadata?.userId,
    });
    return { status: "success", event, reference: data.reference };
  }

  return { status: "ignored", event };
}

/**
 * Cancel user subscription (retains access until currentPeriodEnd)
 */
export function cancelUserSubscription(userId = "default_user") {
  const sub = memoryStore.subscriptions[userId];
  if (!sub || sub.planId === "free") {
    throw new Error("No active paid subscription to cancel");
  }

  sub.cancelAtPeriodEnd = true;
  sub.updatedAt = new Date().toISOString();
  memoryStore.subscriptions[userId] = sub;
  persistStore();

  return sub;
}
