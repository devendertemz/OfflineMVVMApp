import React, { useState } from 'react';
import { View, StyleSheet, ToastAndroid } from 'react-native';
import TextInputField from '../components/TextInputField';
import AddButton from '../components/AddButton';
import { appColors, appEvents, scaleXiPhone15 } from '../../utils/AppConstants';
import { EventRegister } from 'react-native-event-listeners';
import { showMsgAlert } from '../../utils/AlertValidation';
import { updatePost } from '../../models/services/PostApi';

export default function EditPostScreen({ route, navigation }) {
  const { post } = route.params;

  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);

  const handleSave = async () => {
    try {
      const updated = await updatePost({ postId: post.id, title, body });

      ToastAndroid.show(
        updated.syncStatus === 'SYNCED' ? 'Post synced' : 'Saved offline',
        ToastAndroid.LONG,
      );

      // ✅ Emit refresh event
      EventRegister.emit(appEvents.evantRefreshPage, { isRefresh: true });

      // ✅ Navigate back
      navigation.popToTop();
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
        numberOfLines={5}
      />

      <AddButton
        title="Update Changes"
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


