import { create } from "zustand";

interface RemoteControlState {
  isServerRunning: boolean;
  serverUrl: string | null;
  error: string | null;
  startServer: () => Promise<void>;
  stopServer: () => void;
  isModalVisible: boolean;
  showModal: (targetPage?: string) => void;
  hideModal: () => void;
  lastMessage: string | null;
  targetPage: string | null;
  setMessage: (message: string, targetPage?: string) => void;
  clearMessage: () => void;
}

// Browsers cannot open the native TCP server used by the TV app.
// Keep the same store API so remote-control UI remains available without
// loading native networking modules.
export const useRemoteControlStore = create<RemoteControlState>((set) => ({
  isServerRunning: false,
  serverUrl: null,
  error: null,
  isModalVisible: false,
  lastMessage: null,
  targetPage: null,
  startServer: async () => {
    set({ isServerRunning: false, serverUrl: null, error: null });
  },
  stopServer: () => {
    set({ isServerRunning: false, serverUrl: null });
  },
  showModal: (targetPage?: string) => set({ isModalVisible: true, targetPage }),
  hideModal: () => set({ isModalVisible: false, targetPage: null }),
  setMessage: (message: string, targetPage?: string) => {
    set({ lastMessage: `${message}_${Date.now()}`, targetPage });
  },
  clearMessage: () => {
    set({ lastMessage: null, targetPage: null });
  },
}));
