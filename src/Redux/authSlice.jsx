
import { createSlice } from "@reduxjs/toolkit";

// ========================================
// INITIAL AUTH STATE
// ========================================

const initialState = {
  token: null,
  user: null,
  email: null,
  subscription: null,
  status: false,
  message: "",
};

// ========================================
// TOKEN VALIDATION
// ========================================

const hasValidToken = (token) => {
  return (
    typeof token === "string" &&
    token.trim().length > 0 &&
    !/^(null|undefined|false|true|0)$/i.test(token.trim())
  );
};

// ========================================
// AUTH SLICE
// ========================================

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    // ====================================
    // SAVE ONLY AUTHENTICATED SESSION
    // ====================================

    setCredentials: (state, action) => {
      const payload = action.payload ?? {};

      const token = payload.token;

      // Never save credentials without token
      if (
        !hasValidToken(token) ||
        payload.status === false ||
        payload.success === false
      ) {
        return;
      }

      const email =
        payload.user?.email ||
        payload.email ||
        null;

      state.token = token.trim();

      state.user = payload.user ?? {
        email,
        firstName: payload.firstName ?? "",
        lastName: payload.lastName ?? "",
      };

      state.email = email;

      state.subscription =
        payload.subscription ?? null;

      state.status = true;

      state.message =
        payload.message ?? "Login successful.";
    },

    // ====================================
    // DISABLE STANDALONE EMAIL PERSISTENCE
    // ====================================

    setEmail: () => {
      // Intentionally disabled.
      // Retained for backward compatibility.
      // Signup and OTP email must remain
      // in component local state only.
    },

    // ====================================
    // LOGOUT / CLEAR AUTH STATE
    // ====================================

    logout: () => ({
      ...initialState,
    }),
  },
});

// ========================================
// EXPORT ACTIONS
// ========================================

export const {
  setCredentials,
  setEmail,
  logout,
} = authSlice.actions;

// ========================================
// AUTH SELECTORS
// ========================================

export const selectAuth = (state) =>
  state.auth;

export const selectToken = (state) =>
  hasValidToken(state.auth?.token)
    ? state.auth.token
    : null;

export const selectIsAuthenticated = (state) =>
  hasValidToken(state.auth?.token);

export const selectCurrentUser = (state) =>
  hasValidToken(state.auth?.token)
    ? state.auth.user
    : null;

export default authSlice.reducer;
