import { OfflineDraftItem } from '../types';

const DRAFT_KEY = 'sfm_offline_drafts';
const LAST_SYNC_KEY = 'sfm_last_synced_at';

export const OfflineSync = {
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  },

  getDrafts(): OfflineDraftItem[] {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? (JSON.parse(raw) as OfflineDraftItem[]) : [];
    } catch {
      return [];
    }
  },

  addDraft(entity: string, action: 'create' | 'update' | 'delete', summary: string): void {
    const drafts = this.getDrafts();
    const next: OfflineDraftItem[] = [
      {
        id: `draft-${Date.now()}`,
        entity,
        action,
        summary,
        createdAt: new Date().toISOString(),
      },
      ...drafts,
    ].slice(0, 50);
    localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('sfm-sync-updated'));
  },

  getLastSyncedAt(): string | null {
    return localStorage.getItem(LAST_SYNC_KEY) || localStorage.getItem('sfm_last_local_update');
  },

  async syncPendingDrafts(): Promise<{ syncedCount: number; syncedAt: string }> {
    const drafts = this.getDrafts();
    const now = new Date().toISOString();
    if (!this.isOnline()) {
      return { syncedCount: 0, syncedAt: this.getLastSyncedAt() || now };
    }
    localStorage.setItem(DRAFT_KEY, JSON.stringify([]));
    localStorage.setItem(LAST_SYNC_KEY, now);
    window.dispatchEvent(new CustomEvent('sfm-sync-updated'));
    return { syncedCount: drafts.length, syncedAt: now };
  },
};
