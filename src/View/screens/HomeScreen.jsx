import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  ToastAndroid,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Header from '../components/Header';
import PostCard from '../components/PostCard';
import AddButton from '../components/AddButton';
import { PostViewModel } from '../../ViewModel/PostViewModel';
import { appColors, appEvents, scaleXiPhone15 } from '../../utils/AppConstants';
import { EventRegister } from 'react-native-event-listeners';

export default function HomeScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Listen for network changes
    const unsubscribeNet = NetInfo.addEventListener(state => {
      const online = state.isConnected && state.isInternetReachable;

      if (online !== isOnline) {
        setIsOnline(online);

        // 🔔 Android toast for status change
        ToastAndroid.show(
          online ? 'You are Online' : 'You are Offline',
          ToastAndroid.LONG,
        );
      }
    });

    // Start automatic sync
    PostViewModel.startAutoSync();
    loadFirstPage();

    return () => {
      PostViewModel.stopAutoSync();
      unsubscribeNet();
    };
  }, [isOnline]);

  // Event listener for forced refresh
  useEffect(() => {
    const listener = EventRegister.addEventListener(
      appEvents.evantRefreshPage,
      data => {
        if (data?.isRefresh) {
          PostViewModel.resetPagination();
          PostViewModel.loadPostsPaginated(setPosts, true);
        }
      },
    );

    return () => {
      EventRegister.removeEventListener(listener);
    };
  }, []);

  const loadFirstPage = () => {
    setRefreshing(true);
    PostViewModel.resetPagination();
    PostViewModel.loadPostsPaginated(setPosts, true);
    PostViewModel.syncPostsFromApi(() => {
      PostViewModel.loadPostsPaginated(setPosts, true);
      setRefreshing(false);
    });
  };

  const handleLoadMore = () => PostViewModel.loadPostsPaginated(setPosts);
  const handleRefresh = () => loadFirstPage();
  const handlePressPost = postId =>
    navigation.navigate('PostDetail', { postId });
  const handleCreatePost = () => {
    navigation.navigate('CreatePost', {
      onPostCreated: newPost => setPosts(prev => [newPost, ...prev]),
    });
  };

  return (
    <View style={styles.container}>
      <Header title="Post Manager" subtitle={`Total Posts: ${posts.length}`} />

      {/* Online/Offline status banner */}
      <View
        style={{
          backgroundColor: isOnline ? '#4caf50' : '#f44336',
          paddingVertical: 4,
          paddingHorizontal: 8,
          borderRadius: 4,
          marginBottom: 8,
          alignSelf: 'flex-start',
        }}
      >
        <Text style={{ color: 'white', fontWeight: 'bold' }}>
          {isOnline ? 'You are Online' : 'You are Offline'}
        </Text>
      </View>

      <AddButton onPress={handleCreatePost} />

      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <PostCard post={item} onPress={() => handlePressPost(item.id)} />
        )}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{ paddingBottom: scaleXiPhone15.twentyH }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.appWhitePageBg,
    paddingHorizontal: scaleXiPhone15.sixteenW,
  },
});
