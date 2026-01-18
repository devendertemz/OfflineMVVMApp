import db from './db';
import {
  LogNormalDarkGreen,
  LogErrorInRed,
  LogResponseGreen,
} from '../../utils/Logs';
import { isOnline } from '../../utils/Network';
import { sendPostToApi } from '../services/PostApi';

import {
  fetchPostsPaginatedFromApi,
  fetchSinglePostFromApi,
} from '../services/GetApi';
export const insertPost = (post, callback) => {
  db.transaction(tx => {
    tx.executeSql(
      `INSERT INTO posts (userId, title, body, syncStatus)
       VALUES (?, ?, ?, ?)`,
      [
        post.userId,
        post.title,
        post.body,
        post.syncStatus || 'PENDING', // use post.syncStatus if provided
      ],
      (_, result) => {
        const insertedPost = { ...post, id: result.insertId };
        console.log('Inserted post', insertedPost.id);
        if (callback) callback(insertedPost);
      },
      (_, error) => {
        console.error('Insert error', error.message);
        return false;
      },
    );
  });
};

export const getAllPosts = onResult => {
  if (typeof onResult !== 'function') {
    LogErrorInRed('PostRepo', 'Callback is missing');
    return;
  }

  db.transaction(tx => {
    tx.executeSql(
      `SELECT * FROM posts`,
      [],
      (_, result) => {
        const posts = [];
        const rows = result.rows;

        for (let i = 0; i < rows.length; i++) {
          posts.push(rows.item(i));
        }

        LogResponseGreen('PostRepo', `Fetched ${posts.length} posts`);
        onResult(posts); // ✅ ALWAYS call callback
      },
      (_, error) => {
        LogErrorInRed('PostRepo', error.message);
        onResult([]); // ✅ still call callback
        return false;
      },
    );
  });
};

export const syncPostsFromApi = async (page = 1, limit = 10, onComplete) => {
  try {
    const online = await isOnline();
    if (!online) {
      LogNormalDarkGreen('PostRepo', 'Offline → skip API sync');
      onComplete?.();
      return;
    }

    const apiPosts = await fetchPostsPaginatedFromApi(page, limit);

    apiPosts.forEach(post => {
      insertPost({
        ...post,
        syncStatus: 'SYNCED',
      });
    });

    LogNormalDarkGreen('PostRepo', 'API posts synced');
    onComplete?.();
  } catch (error) {
    LogErrorInRed('PostRepo', error.message);
    onComplete?.();
  }
};

export const getPendingPosts = onResult => {
  db.transaction(tx => {
    tx.executeSql(
      `SELECT * FROM posts WHERE syncStatus = ?`,
      ['PENDING'],
      (_, result) => {
        const pending = [];
        const rows = result.rows;

        for (let i = 0; i < rows.length; i++) {
          pending.push(rows.item(i));
        }

        LogResponseGreen('PostRepo', `Found ${pending.length} pending posts`);

        onResult(pending);
      },
      (_, error) => {
        LogErrorInRed('PostRepo', error.message);
        onResult([]);
        return false;
      },
    );
  });
};

export const markPostSynced = (localId, serverId = null) => {
  db.transaction(tx => {
    tx.executeSql(
      `
      UPDATE posts
      SET
        syncStatus = 'SYNCED',
        id = COALESCE(?, id)
      WHERE id = ?
      `,
      [serverId, localId],
      () => {
        LogNormalDarkGreen(
          'PostRepo',
          `Post ${localId} marked SYNCED${
            serverId ? ` → serverId ${serverId}` : ''
          }`,
        );
      },
      (_, error) => {
        LogErrorInRed('PostRepo', error.message);
        return false;
      },
    );
  });
};

export const syncPendingPosts = async () => {
  getPendingPosts(async pendingPosts => {
    for (const post of pendingPosts) {
      try {
        const serverPost = await sendPostToApi(post);

        // 🔥 important: sync local row with server id
        markPostSynced(post.id, serverPost?.id);
      } catch (e) {
        LogErrorInRed('PostRepo', `Sync failed for ${post.id}`);
      }
    }
  });
};

export const updatePost = (post, callback) => {
  db.transaction(tx => {
    tx.executeSql(
      `UPDATE posts SET title = ?, body = ?, syncStatus = ? WHERE id = ?`,
      [post.title, post.body, post.syncStatus, post.id],
      () => {
        LogNormalDarkGreen('PostRepo', `Updated post ${post.id}`);
        if (callback) callback();
      },
      (_, error) => {
        LogSepecificPink('PostRepo', `Update error: ${error.message}`);
        return false;
      },
    );
  });
};

export const getNextUserId = callback => {
  db.transaction(tx => {
    tx.executeSql(
      'SELECT MAX(userId) as maxId FROM posts',
      [],
      (_, result) => {
        const nextUserId = (result.rows.item(0).maxId || 0) + 1;
        callback(nextUserId);
      },
      (_, error) => {
        LogErrorInRed('DB', error.message);
        callback(1); // fallback
        return false;
      },
    );
  });
};

export const getPostsPaginated = (page, limit, onResult) => {
  db.transaction(tx => {
    tx.executeSql(
      `SELECT * FROM posts ORDER BY id DESC LIMIT ? OFFSET ?`,
      [limit, (page - 1) * limit],
      (_, result) => {
        const posts = [];
        for (let i = 0; i < result.rows.length; i++) {
          posts.push(result.rows.item(i));
        }
        LogNormalDarkGreen(
          'PostRepo',
          `Fetched ${posts.length} posts from SQLite (page ${page})`,
        );
        onResult(posts);
      },
      (_, error) => {
        LogErrorInRed('PostRepo', error.message);
        onResult([]);
        return false;
      },
    );
  });
};

// ==================== GET POST BY ID ====================
export const getPostById = id => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM posts WHERE id = ?`,
        [id],
        (_, result) => {
          if (result.rows.length > 0) {
            const post = result.rows.item(0);
            LogNormalDarkGreen('PostRepo', `Fetched post ${id} from SQLite`);
            resolve(post);
          } else {
            resolve(null);
          }
        },
        (_, error) => {
          LogErrorInRed('PostRepo', `getPostById error: ${error.message}`);
          resolve(null);
          return false;
        },
      );
    });
  });
};
