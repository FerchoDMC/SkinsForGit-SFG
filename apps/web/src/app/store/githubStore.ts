import { create } from 'zustand';
import { DeveloperProfileModel } from '@sfg/shared';
import { api } from '../../services/api.js';

interface GitHubState {
  searchedUsername: string;
  profileModel: DeveloperProfileModel | null;
  loading: boolean;
  error: string | null;
  recentSearches: string[];
  setSearchedUsername: (username: string) => void;
  analyzeUsername: (username: string) => Promise<DeveloperProfileModel | null>;
  setProfileModel: (model: DeveloperProfileModel) => void;
}

export const useGitHubStore = create<GitHubState>((set, get) => ({
  searchedUsername: 'FerchoDMC',
  profileModel: null,
  loading: false,
  error: null,
  recentSearches: ['FerchoDMC', 'torvalds', 'gaearon', 'octocat'],

  setSearchedUsername: (username) => set({ searchedUsername: username }),

  analyzeUsername: async (username) => {
    const trimmed = username.trim();
    if (!trimmed) return null;

    set({ loading: true, error: null, searchedUsername: trimmed });
    try {
      const model = await api.getGitHubProfile(trimmed);
      set({ profileModel: model, loading: false });

      const currentRecents = get().recentSearches;
      if (!currentRecents.includes(trimmed)) {
        set({ recentSearches: [trimmed, ...currentRecents.slice(0, 4)] });
      }
      return model;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      set({ error: msg, loading: false, profileModel: null });
      return null;
    }
  },

  setProfileModel: (model) => set({ profileModel: model })
}));
