import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const useAuthStore = create()(
  persist(
    (set) => ({
      id: null,
      username: null,
      email: null,
      token: null,
      refreshToken: null,
      role: null,
      isAdmin: false,
      setAuth: (user) =>
        set({
          id: user.id,
          username: user.username,
          email: user.email,
          token: user.token,
          refreshToken: user.refreshToken,
          role: user.role,
          isAdmin: user.isAdmin,
        }),
      setProfile: (user) =>
        set({
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          isAdmin: user.isAdmin,
        }),
      setLastPath: (path) => {
        localStorage.setItem("lastPath", path);
      },
      clearAuth: () =>
        set({
          id: null,
          username: null,
          email: null,
          role: null,
          isAdmin: false,
          token: null,
          refreshToken: null,
        }),
    }),
    {
      name: "pharmaflow-auth",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        id: state.id,
        username: state.username,
        email: state.email,
        token: state.token,
        refreshToken: state.refreshToken,
        role: state.role,
        isAdmin: state.isAdmin,
      }),
    },
  ),
);
