import NetInfo from '@react-native-community/netinfo';
import {
  getPostsPaginated,
  syncPostsFromApi as syncPostsFromApiRepo,
  syncPendingPosts,
} from '../models/database/PostRepository';
import { LogNormalDarkGreen } from '../utils/Logs';

let unsubscribe = null;

export const PostViewModel = {
  page: 1,
  limit: 10,
  loading: false,
  syncing: false, // 🔒 prevent duplicate syncs

  // Load paginated posts from SQLite
  loadPostsPaginated(setPosts, reset = false) {
    if (this.loading) return;
    this.loading = true;

    const currentPage = reset ? 1 : this.page;

    getPostsPaginated(currentPage, this.limit, posts => {
      if (reset) {
        setPosts(posts);
      } else {
        setPosts(prev => [...prev, ...posts]);
      }

      LogNormalDarkGreen(
        'PostViewModel',
        `Page ${currentPage} loaded (${posts.length})`,
      );

      if (posts.length === this.limit) {
        this.page = currentPage + 1;
      }

      this.loading = false;
    });
  },

  // Manual sync from API (used by pull-to-refresh etc.)
  syncPostsFromApi(onComplete) {
    if (this.syncing) return;
    this.syncing = true;

    syncPostsFromApiRepo(1, this.limit, () => {
      LogNormalDarkGreen('PostViewModel', 'API sync complete');

      this.page = 1;
      this.syncing = false;

      onComplete?.();
    });
  },

  resetPagination() {
    this.page = 1;
  },

  // Start automatic sync when internet is available
  startAutoSync() {
    if (unsubscribe) return;

    unsubscribe = NetInfo.addEventListener(async state => {
      if (state.isConnected && state.isInternetReachable && !this.syncing) {
        LogNormalDarkGreen(
          'PostViewModel',
          '🌐 Internet detected → auto-syncing',
        );

        this.syncing = true;

        // 1️⃣ Sync pending offline posts
        await syncPendingPosts();

        // 2️⃣ Sync latest server posts to SQLite
        syncPostsFromApiRepo(1, this.limit, () => {
          this.page = 1;
          this.syncing = false;
        });
      }
    });
  },

  // Stop automatic sync
  stopAutoSync() {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
      LogNormalDarkGreen('PostViewModel', 'Auto-sync stopped');
    }
  },
};
