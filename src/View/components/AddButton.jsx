import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function AddButton({
  onPress,
  title = '+ New Post',
  bgColor = appColors.appRedBtn,
  textColor = appColors.appWhitePageBg,
  style,
}) {
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: bgColor }, style]}
      onPress={onPress}
      activeOpacity={0.7} // subtle touch feedback
    >
      <Text style={[styles.text, { color: textColor }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: scaleXiPhone15.twelveH,
    paddingHorizontal: scaleXiPhone15.twelveH,
    borderRadius: scaleXiPhone15.twelveW,
    alignSelf: 'center',
    marginVertical: scaleXiPhone15.sixteenH,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  text: {
    fontSize: scaleXiPhone15.seventeenH,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
