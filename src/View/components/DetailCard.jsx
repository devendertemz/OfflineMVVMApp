import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function DetailCard({ label, value, style }) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: scaleXiPhone15.tenH,
  },
  label: {
    fontSize: scaleXiPhone15.fourteenH,
    color: appColors.appGrayLight,
    fontWeight: '600',
    marginBottom: scaleXiPhone15.fourH,
  },
  value: {
    fontSize: scaleXiPhone15.sixteenH,
    color: appColors.appBlackTitle,
    fontWeight: '500',
  },
});
