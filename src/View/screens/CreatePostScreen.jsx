import React, { useState } from 'react';
import { View, StyleSheet, ToastAndroid } from 'react-native';
import TextInputField from '../components/TextInputField';
import AddButton from '../components/AddButton';
import { appColors, appEvents, scaleXiPhone15 } from '../../utils/AppConstants';
import { EventRegister } from 'react-native-event-listeners';
import { showMsgAlert } from '../../utils/AlertValidation';
import { createPost } from '../../models/services/PostApi';

export default function CreatePostScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const handleSave = async () => {
    try {
      const post = await createPost({ title, body });
      // ✅ Show toast

      ToastAndroid.show(
        post.syncStatus === 'SYNCED' ? 'Post synced' : 'Saved offline',
        ToastAndroid.LONG,
      );
      EventRegister.emit(appEvents.evantRefreshPage, { isRefresh: true });
      navigation.goBack();
    } catch (error) {
      showMsgAlert('Error', error);
    }
  };

  return (
    <View style={styles.container}>
      <TextInputField label="Title" value={title} onChangeText={setTitle} />
      <TextInputField
        label="Body"
        value={body}
        onChangeText={setBody}
        multiline
      />
      <AddButton
        title="Create Post"
        bgColor={appColors.appGreen}
        onPress={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.appLightWhiteBg,
    padding: scaleXiPhone15.sixteenH,
  },
});
