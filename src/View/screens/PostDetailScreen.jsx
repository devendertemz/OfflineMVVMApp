import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  ToastAndroid,
  ActivityIndicator,
} from 'react-native';
import { getPostById, insertPost } from '../../models/database/PostRepository';
import { isOnline } from '../../utils/Network';
import { fetchSinglePostFromApi } from '../../services/GetApi';
import DetailCard from '../components/DetailCard';
import SyncStatus from '../components/SyncStatus';
import AddButton from '../components/AddButton';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';
import { LogNormalDarkGreen, LogErrorInRed } from '../../utils/Logs';

export default function PostDetailScreen({ route, navigation }) {
  const { postId } = route.params;
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPost = async () => {
      try {
        // 1️⃣ Try local DB first
        let localPost = await getPostById(postId);

        if (localPost) {
          setPost(localPost);
          LogNormalDarkGreen(
            'PostDetail',
            `Loaded post ${postId} from local DB`,
          );
        } else {
          const online = await isOnline();
          if (online) {
            // 2️⃣ Fetch from API if not in DB
            const apiPost = await fetchSinglePostFromApi(postId);
            if (apiPost) {
              // Save locally as SYNCED
              await insertPost({ ...apiPost, syncStatus: 'SYNCED' });
              setPost(apiPost);
              LogNormalDarkGreen(
                'PostDetail',
                `Fetched post ${postId} from API`,
              );
            } else {
              ToastAndroid.show('Post not found on server', ToastAndroid.LONG);
            }
          } else {
            // Offline and not in DB
            ToastAndroid.show(
              'Post not found locally and offline',
              ToastAndroid.LONG,
            );
          }
        }
      } catch (error) {
        LogErrorInRed('PostDetail', error.message);
        ToastAndroid.show('Failed to load post', ToastAndroid.LONG);
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [postId]);

  // 3️⃣ Show loader while fetching
  if (loading)
    return (
      <ActivityIndicator
        size="large"
        style={{ flex: 1, justifyContent: 'center' }}
      />
    );

  if (!post) return null; // optional: show placeholder

  const handleEditPost = () => {
    navigation.navigate('EditPost', { post });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: scaleXiPhone15.twentyH }}
    >
      <View style={styles.card}>
        {/* Edit Button top-right corner */}
        <AddButton
          bgColor={appColors.appGreen}
          title="Edit Post"
          onPress={handleEditPost}
        />

        <DetailCard label="Post ID" value={post.id} />
        <DetailCard label="User ID" value={post.userId} />
        <DetailCard label="Title" value={post.title} />
        <DetailCard label="Body" value={post.body} />
        <SyncStatus status={post.syncStatus} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.appLightWhiteBg,
    paddingHorizontal: scaleXiPhone15.sixteenW,
    paddingTop: scaleXiPhone15.twentyH,
  },
  card: {
    backgroundColor: appColors.appWhitePageBg,
    borderRadius: scaleXiPhone15.eightW,
    padding: scaleXiPhone15.sixteenH,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    position: 'relative',
  },
});
