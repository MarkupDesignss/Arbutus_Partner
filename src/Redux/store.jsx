
import { configureStore, combineReducers } from "@reduxjs/toolkit";

import authReducer from "./authSlice";
import { publicApiSlice } from "./api/publicApiSlice";
import { privateApiSlice } from "./api/privateApiSlice";

import storage from "redux-persist/lib/storage";

import {
  persistReducer,
  persistStore,
  createTransform,
} from "redux-persist";

// ========================================
// AUTH TOKEN VALIDATION
// ========================================

const hasValidToken = (token) => {
  return (
    typeof token === "string" &&
    token.trim().length > 0 &&
    !/^(null|undefined|false|true|0)$/i.test(token.trim())
  );
};

// ========================================
// EMPTY AUTH STATE
// ========================================

const getEmptyAuthState = () => ({
  ...authReducer(undefined, { type: "@@INIT" }),
  token: null,
  user: null,
  email: null,
  subscription: null,
  status: false,
  message: "",
});

// ========================================
// AUTH PERSIST TRANSFORM
// ========================================

const authPersistTransform = createTransform(
  // Before saving auth into localStorage
  (inboundState) => {
    // Never persist auth without an actual token
    if (!hasValidToken(inboundState?.token)) {
      return undefined;
    }

    // Persist only authenticated session
    return inboundState;
  },

  // Before restoring auth from localStorage
  (outboundState) => {
    // Remove old incomplete authentication data
    if (!hasValidToken(outboundState?.token)) {
      return getEmptyAuthState();
    }

    return outboundState;
  },

  {
    whitelist: ["auth"],
  }
);

// ========================================
// REDUX PERSIST CONFIGURATION
// ========================================

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"],
  transforms: [authPersistTransform],
};

// ========================================
// ROOT REDUCER
// ========================================

const rootReducer = combineReducers({
  auth: authReducer,

  [publicApiSlice.reducerPath]:
    publicApiSlice.reducer,

  [privateApiSlice.reducerPath]:
    privateApiSlice.reducer,
});

// ========================================
// PERSISTED REDUCER
// ========================================

const persistedReducer = persistReducer(
  persistConfig,
  rootReducer
);

// ========================================
// CONFIGURE STORE
// ========================================

export const store = configureStore({
  reducer: persistedReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(
      publicApiSlice.middleware,
      privateApiSlice.middleware
    ),
});

// ========================================
// PERSISTOR
// ========================================

export const persistor = persistStore(store);

// ========================================
// CLEAR PERSISTED STATE
// ========================================

export const purgePersistedState = () => {
  return persistor.purge();
};

// ========================================
// AUTHENTICATION SELECTOR
// ========================================

export const selectIsAuthenticated = (state) => {
  return hasValidToken(state.auth?.token);
};
