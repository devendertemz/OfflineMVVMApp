import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function SyncStatus({ status }) {
  const isSynced = status === 'SYNCED';
  return (
    <Text style={[styles.status, isSynced ? styles.synced : styles.pending]}>
      {isSynced ? '✅ Synced' : '⏳ Pending'}
    </Text>
  );
}

const styles = StyleSheet.create({
  status: {
    fontSize: scaleXiPhone15.sixteenH,
    fontWeight: 'bold',
    marginBottom: scaleXiPhone15.tenH,
  },
  synced: {
    color: appColors.appBinaryGreen,
  },
  pending: {
    color: appColors.appRedBtn,
  },
});
