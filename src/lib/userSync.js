import APP_CONFIG from "@/config/appConfig";

const USERS_STORAGE_KEY = "ai_cv_users_db";
const CURRENT_USER_KEY = "ai_cv_current_profile";

/**
 * Get all stored application users
 */
export function getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading users database from localStorage:", e);
    return [];
  }
}

/**
 * Save users array to storage
 */
function saveStoredUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error("Error saving users database to localStorage:", e);
  }
}

/**
 * Synchronize a Clerk user with the application user database.
 * Idempotent based on clerkUserId. Never throws an exception.
 */
export function syncUserWithApp(clerkUser) {
  if (!clerkUser) return null;

  try {
    const clerkUserId = clerkUser.id || "user_demo_123";
    const email =
      clerkUser.primaryEmailAddress?.emailAddress ||
      clerkUser.email ||
      (Array.isArray(clerkUser.emailAddresses) && clerkUser.emailAddresses[0]?.emailAddress) ||
      "user@example.com";

    const firstName = clerkUser.firstName || clerkUser.fullName?.split(" ")[0] || "User";
    const lastName = clerkUser.lastName || clerkUser.fullName?.split(" ").slice(1).join(" ") || "";

    const users = getStoredUsers();
    let appUser = users.find((u) => u.clerkUserId === clerkUserId);

    const now = new Date().toISOString();

    if (!appUser) {
      appUser = {
        internalId: "usr_" + Math.random().toString(36).substring(2, 11),
        clerkUserId: clerkUserId,
        email: email,
        firstName: firstName,
        lastName: lastName,
        displayName: `${firstName} ${lastName}`.trim() || "Professional User",
        profileImage: clerkUser.imageUrl || "/cv.png",
        role: APP_CONFIG?.defaultRole || "USER", // Strictly 'USER' by default
        onboardingCompleted: true, // Auto-mark completed to avoid blocking post-auth flow
        targetRole: "Full Stack Developer",
        careerLevel: "Mid Level",
        country: "Global",
        cvLanguage: "English",
        createdAt: now,
        updatedAt: now,
      };
      users.push(appUser);
      saveStoredUsers(users);
    } else {
      // Update basic synced fields idempotently
      appUser = {
        ...appUser,
        email: email || appUser.email,
        firstName: firstName || appUser.firstName,
        lastName: lastName || appUser.lastName,
        profileImage: clerkUser.imageUrl || appUser.profileImage,
        updatedAt: now,
      };
      const index = users.findIndex((u) => u.clerkUserId === clerkUserId);
      if (index !== -1) {
        users[index] = appUser;
        saveStoredUsers(users);
      }
    }

    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(appUser));
    } catch (e) {
      console.warn("Could not set current user key in localStorage:", e);
    }

    return appUser;
  } catch (err) {
    console.error("Fatal error during syncUserWithApp fallback handled:", err);
    // Return a safe fallback object so the UI never crashes
    return {
      internalId: "usr_fallback",
      clerkUserId: clerkUser.id || "user_demo_123",
      email: clerkUser.primaryEmailAddress?.emailAddress || "user@example.com",
      firstName: clerkUser.firstName || "User",
      lastName: clerkUser.lastName || "",
      displayName: clerkUser.fullName || clerkUser.firstName || "Professional User",
      profileImage: clerkUser.imageUrl || "/cv.png",
      role: "USER",
      onboardingCompleted: true,
      targetRole: "Full Stack Developer",
      careerLevel: "Mid Level",
      country: "Global",
      cvLanguage: "English",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }
}

/**
 * Update current user profile fields (onboarding/settings)
 * Ignores any attempts to mutate 'role' from client-side arguments
 */
export function updateAppUserProfile(clerkUserId, updates) {
  try {
    const users = getStoredUsers();
    const index = users.findIndex((u) => u.clerkUserId === clerkUserId);
    if (index === -1) return null;

    // Security guard: Stripping client-side attempt to modify role
    // eslint-disable-next-line no-unused-vars
    const { role, internalId, clerkUserId: cId, ...safeUpdates } = updates;

    const updatedUser = {
      ...users[index],
      ...safeUpdates,
      updatedAt: new Date().toISOString(),
    };

    users[index] = updatedUser;
    saveStoredUsers(users);
    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    } catch (e) {
      console.warn("Failed to update current user key in localStorage:", e);
    }
    return updatedUser;
  } catch (err) {
    console.error("Error in updateAppUserProfile:", err);
    return null;
  }
}

/**
 * Helper to check if current user is an admin securely
 */
export function isUserAdmin(appUser) {
  return appUser?.role === "ADMIN";
}
