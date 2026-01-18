import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { appColors, scaleXiPhone15 } from '../../utils/AppConstants';

export default function TextInputField({
  label,
  value,
  onChangeText,
  multiline = false,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, multiline && styles.multiline]}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: scaleXiPhone15.sixteenH,
  },
  label: {
    fontSize: scaleXiPhone15.fourteenH,
    color: appColors.appGrayLight,
    fontWeight: '600',
    marginBottom: scaleXiPhone15.fourH,
  },
  input: {
    borderWidth: 1,
    borderColor: appColors.appGrayBorder,
    borderRadius: scaleXiPhone15.eightW,
    paddingHorizontal: scaleXiPhone15.twelveW,
    paddingVertical: scaleXiPhone15.tenH,
    fontSize: scaleXiPhone15.sixteenH,
    color: appColors.appBlackTitle,
    backgroundColor: appColors.appWhitePageBg,
  },
  multiline: {
    minHeight: scaleXiPhone15.fiftyH,
    textAlignVertical: 'top',
  },
});
