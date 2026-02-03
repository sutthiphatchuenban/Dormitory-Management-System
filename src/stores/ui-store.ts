import { create } from "zustand";

interface ModalState {
  isOpen: boolean;
  data?: unknown;
}

interface UIState {
  // Sidebar state
  sidebarOpen: boolean;
  
  // Modal states
  modals: Record<string, ModalState>;
  
  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  
  // Modal actions
  openModal: (id: string, data?: unknown) => void;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  isModalOpen: (id: string) => boolean;
  getModalData: (id: string) => unknown;
}

export const useUIStore = create<UIState>()((set, get) => ({
  sidebarOpen: true,
  modals: {},

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  openModal: (id, data) =>
    set((state) => ({
      modals: {
        ...state.modals,
        [id]: { isOpen: true, data },
      },
    })),

  closeModal: (id) =>
    set((state) => ({
      modals: {
        ...state.modals,
        [id]: { isOpen: false, data: undefined },
      },
    })),

  closeAllModals: () =>
    set((state) => ({
      modals: Object.keys(state.modals).reduce(
        (acc, key) => ({ ...acc, [key]: { isOpen: false, data: undefined } }),
        {}
      ),
    })),

  isModalOpen: (id) => {
    const modal = get().modals[id];
    return modal?.isOpen ?? false;
  },

  getModalData: (id) => {
    const modal = get().modals[id];
    return modal?.data;
  },
}));
