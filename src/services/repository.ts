import {
  DirectMessage,
  Group,
  SafetyReport,
  ThreadPost,
  User,
} from '../types';

export interface WorkspaceSnapshot {
  currentUserId: string;
  users: User[];
  groups: Group[];
  posts: ThreadPost[];
  messages: DirectMessage[];
  blockedUserIds: string[];
  reports: SafetyReport[];
}

/**
 * Repository boundary designed so the localStorage adapter can be swapped
 * for a PostgreSQL + Auth REST/GraphQL client without changing UI components.
 */
export interface SocialRepository {
  loadWorkspace(): Promise<WorkspaceSnapshot>;
  saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void>;
  resetToSeed(seed: WorkspaceSnapshot): Promise<WorkspaceSnapshot>;
}

const STORAGE_KEY = 'commonplace_social_connect_v2';

export class LocalStorageSocialRepository implements SocialRepository {
  private readonly seed: WorkspaceSnapshot;

  constructor(seed: WorkspaceSnapshot) {
    this.seed = seed;
  }

  async loadWorkspace(): Promise<WorkspaceSnapshot> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
        if (
          parsed.currentUserId &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.groups) &&
          Array.isArray(parsed.posts) &&
          Array.isArray(parsed.messages)
        ) {
          return {
            currentUserId: parsed.currentUserId,
            users: parsed.users,
            groups: parsed.groups,
            posts: parsed.posts,
            messages: parsed.messages,
            blockedUserIds: Array.isArray(parsed.blockedUserIds)
              ? parsed.blockedUserIds
              : [],
            reports: Array.isArray(parsed.reports) ? parsed.reports : [],
          };
        }
      }
    } catch {
      // Fall back to seed snapshot if local storage is unavailable or corrupted
    }
    return structuredClone(this.seed);
  }

  async saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      throw new Error('Unable to persist changes locally.');
    }
  }

  async resetToSeed(seed: WorkspaceSnapshot): Promise<WorkspaceSnapshot> {
    const fresh = structuredClone(seed);
    await this.saveWorkspace(fresh);
    return fresh;
  }
}
