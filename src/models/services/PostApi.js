import { LogErrorInRed, LogNormalDarkGreen } from '../../utils/Logs';
import { API_BASE_URL } from './ApiConfig';

import { updatePost as updatePostInDB } from '../../models/database/PostRepository';

import {
  insertPost,
  getNextUserId,
} from '../../models/database/PostRepository';
import { isOnline } from '../../utils/Network';

// Send post to server
export const sendPostToApi = async post => {
  try {
    const isNew = post.syncStatus === 'PENDING';

    const method = isNew ? 'POST' : 'PUT';
    const url = isNew
      ? `${API_BASE_URL}/posts`
      : `${API_BASE_URL}/posts/${post.id}`;

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: post.userId,
        title: post.title,
        body: post.body,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to ${method} post`);
    }

    const data = await response.json();

    LogNormalDarkGreen(
      'PostApiPost',
      `Post ${isNew ? data.id : post.id} synced with server`,
    );

    return data;
  } catch (error) {
    LogErrorInRed('PostApiPost', error.message);
    throw error;
  }
};

/**
 * Update an existing post via API
 * @param {object} post - post object {id, userId, title, body, syncStatus}
 * @returns {Promise<object>} - API response
 */
export const updatePostToApi = async post => {
  try {
    if (!post.id) throw new Error('Post ID is required to update');

    const url = `${API_BASE_URL}/posts/${post.id}`;

    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: post.userId,
        title: post.title,
        body: post.body,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update post with id ${post.id}`);
    }

    const data = await response.json();

    LogNormalDarkGreen('PostApiUpdate', `Post ${post.id} synced with server`);

    return data;
  } catch (error) {
    LogErrorInRed('PostApiUpdate', error.message);
    throw error;
  }
};

export const createPost = async ({ title, body }) => {
  return new Promise((resolve, reject) => {
    if (!title.trim() || !body.trim()) {
      reject('Title and Body cannot be empty');
      return;
    }

    getNextUserId(async userId => {
      const newPost = {
        userId,
        title: title.trim(),
        body: body.trim(),
        syncStatus: 'PENDING', // default offline
      };

      const online = await isOnline();

      if (online) {
        // Try sending to API
        try {
          const apiResponse = await sendPostToApi({
            ...newPost,
            syncStatus: 'PENDING',
          });
          newPost.syncStatus = 'SYNCED';
          newPost.id = apiResponse.id;
          insertPost(newPost, () => {
            LogNormalDarkGreen('PostService', 'Post saved locally and synced');
            resolve(newPost);
          });
        } catch (error) {
          LogErrorInRed('PostService', 'API failed, saved offline');
          insertPost(newPost, () => resolve(newPost));
        }
      } else {
        // Offline: Save locally
        insertPost(newPost, () => resolve(newPost));
      }
    });
  });
};

export const updatePost = async ({ postId, title, body, userId }) => {
  return new Promise(async (resolve, reject) => {
    if (!title.trim() || !body.trim()) {
      reject('Title and Body cannot be empty');
      return;
    }

    const online = await isOnline();

    // Set syncStatus dynamically
    const updatedPost = {
      id: postId,
      userId,
      title: title.trim(),
      body: body.trim(),
      syncStatus: online ? 'SYNCED' : 'PENDING', // ✅ dynamic
    };

    if (online) {
      try {
        // Call API
        const apiResponse = await updatePostToApi(updatedPost);

        updatedPost.syncStatus = 'SYNCED';
        updatedPost.id = apiResponse.id; // in case API changes id

        updatePostInDB(updatedPost, () => {
          LogNormalDarkGreen(
            'PostService',
            `Post ${postId} updated locally & synced`,
          );
          resolve(updatedPost);
        });
      } catch (error) {
        // API failed → save as PENDING
        updatedPost.syncStatus = 'PENDING';
        LogErrorInRed('PostService', 'API failed, saved offline');
        updatePostInDB(updatedPost, () => resolve(updatedPost));
      }
    } else {
      // Offline → save as PENDING
      updatePostInDB(updatedPost, () => {
        LogNormalDarkGreen(
          'PostService',
          `Post ${postId} saved offline as PENDING`,
        );
        resolve(updatedPost);
      });
    }
  });
};
