import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function PostCard({ post, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.body}>{post.body}</Text>
      <Text style={styles.status}>
        Status: {post.syncStatus === 'SYNCED' ? '✅ Synced' : '⏳ Pending'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appColors.appWhitePageBg,
    padding: scaleXiPhone15.sixteenH,
    borderRadius: scaleXiPhone15.eightW,
    marginVertical: scaleXiPhone15.eightH,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  title: {
    fontSize: scaleXiPhone15.eighteenH,
    fontWeight: 'bold',
    color: appColors.appBlackTitle,
  },
  body: {
    fontSize: scaleXiPhone15.fourteenH,
    color: appColors.appGrayDesc,
    marginVertical: scaleXiPhone15.fourH,
  },
  status: {
    fontSize: scaleXiPhone15.twelveH,
    color: appColors.appGrayLight,
    fontStyle: 'italic',
  },
});
