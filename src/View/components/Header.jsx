import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function Header({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: scaleXiPhone15.twentyH,
    alignItems: 'center',
  },
  title: {
    fontSize: scaleXiPhone15.twentyFourH,
    fontWeight: 'bold',
    color: appColors.appBlackTitle,
  },
  subtitle: {
    fontSize: scaleXiPhone15.sixteenH,
    color: appColors.appGrayLight,
    marginTop: scaleXiPhone15.fourH,
  },
});
