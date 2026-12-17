import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { buildApiUrl } from "@/lib/api";

type LoginResponse = {
  ok?: boolean;
  access_token?: string;
  detail?: string;
};

type AppState = {
  loggedIn: boolean;
  authHydrated: boolean;
  loggingIn: boolean;
  loginError: string | null;
  menuOpen: boolean;
  mailModalOpen: boolean;
  darkMode: boolean;
  searchQuery: string;
  itemThreeSelected: boolean;
  dateValue: string;
  login: (credentials: { email: string; password: string }) => Promise<boolean>;
  logout: () => void;
  clearLoginError: () => void;
  toggleMenu: () => void;
  setMailModalOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  setSearchQuery: (query: string) => void;
  setItemThreeSelected: (selected: boolean) => void;
  setDateValue: (value: string) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      loggedIn: false,
      authHydrated: false,
      loggingIn: false,
      loginError: null,
      menuOpen: false,
      mailModalOpen: false,
      darkMode: true,
      searchQuery: "",
      itemThreeSelected: false,
      dateValue: "",

      login: async (credentials) => {
        set({ loginError: null, loggingIn: true });
        try {
          const response = await fetch(buildApiUrl("/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials),
          });

          const data: LoginResponse = await response.json().catch(() => ({}));
          if (!response.ok || !data.ok || !data.access_token) {
            set({
              loginError: data.detail || "아이디 또는 비밀번호를 확인해 주세요.",
            });
            return false;
          }

          set({ loggedIn: true, loginError: null });
          return true;
        } catch {
          set({ loginError: "백엔드 서버에 연결할 수 없습니다." });
          return false;
        } finally {
          set({ loggingIn: false });
        }
      },

      logout: () => set({ loggedIn: false, loginError: null }),
      clearLoginError: () => set({ loginError: null }),
      toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
      setMailModalOpen: (open) => set({ mailModalOpen: open }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setItemThreeSelected: (itemThreeSelected) => set({ itemThreeSelected }),
      setDateValue: (dateValue) => set({ dateValue }),
    }),
    {
      name: "tweek-auth",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ loggedIn: state.loggedIn }),
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useAppStore.setState({ authHydrated: true });
      },
    }
  )
);
