// src/services/PostApiGet.js
import { API_BASE_URL } from './ApiConfig';
import { LogErrorInRed, LogNormalDarkGreen } from '../../utils/Logs';

// Fetch paginated posts

// Fetch posts with pagination
export const fetchPostsPaginatedFromApi = async (page = 1, limit = 10) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/posts?_page=${page}&_limit=${limit}`,
    );
    if (!response.ok) throw new Error('Failed to fetch posts from API');

    const data = await response.json();

    return data.map(post => ({
      id: post.id,
      userId: post.userId,
      title: post.title,
      body: post.body,
      syncStatus: 'SYNCED',
    }));
  } catch (error) {
    LogErrorInRed('PostApiGet', error.message);
    return [];
  }
};

// Fetch single post by id
export const fetchSinglePostFromApi = async id => {
  try {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`);
    if (!response.ok) throw new Error(`Failed to fetch post ${id}`);
    const post = await response.json();

    return {
      id: post.id,
      userId: post.userId,
      title: post.title,
      body: post.body,
      syncStatus: 'SYNCED',
    };
  } catch (error) {
    LogErrorInRed('PostApiGet', error.message);
    return null;
  }
};
