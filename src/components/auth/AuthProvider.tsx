"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode
} from "react";

import { AuthRequiredModal } from "./AuthRequiredModal";

interface AuthContextType {
  requireAuth: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const requireAuth = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider value={{ requireAuth }}>
      {children}

      <AuthRequiredModal
        isOpen={isModalOpen}
        onClose={closeModal}
      />
    </AuthContext.Provider>
  );
}

export function useAuthModal() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuthModal должен использоваться внутри AuthProvider"
    );
  }

  return context;
}