import { INITIAL_WORKSPACE_STATE } from '../data/seedData';
import { WorkspaceState } from '../types';

const STORAGE_KEY = 'commonplace_social_connect_v2';

export interface WorkspaceRepository {
  load(): Promise<WorkspaceState>;
  save(state: WorkspaceState): Promise<void>;
  reset(): Promise<WorkspaceState>;
}

export const localWorkspaceRepository: WorkspaceRepository = {
  async load(): Promise<WorkspaceState> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
        if (
          parsed.currentUserId &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.groups) &&
          Array.isArray(parsed.threads) &&
          Array.isArray(parsed.directMessages)
        ) {
          return {
            currentUserId: parsed.currentUserId,
            users: parsed.users,
            groups: parsed.groups,
            threads: parsed.threads,
            directMessages: parsed.directMessages,
            blockedUserIds: parsed.blockedUserIds || [],
            reports: parsed.reports || [],
          };
        }
      }
    } catch {
      // Fall back cleanly to seeded mock state
    }
    return structuredClone(INITIAL_WORKSPACE_STATE);
  },

  async save(state: WorkspaceState): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  async reset(): Promise<WorkspaceState> {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = structuredClone(INITIAL_WORKSPACE_STATE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  },
};
