import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import { Radius, Spacing } from '../../constants/theme';
import { api } from '../../api/config';
import { NoxButton, NoxText } from '../nox';

/**
 * Ligne « Contact pro · Envoyer une demande » sur un profil public.
 * Une demande par jour, reçue dans les notifications du pro.
 */
export default function PublicProfileContactRequest({
  fr,
  token,
  targetUserId,
  profileType,
  visible = true,
  showError,
  showSuccess,
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (!visible || !targetUserId) return null;

  const send = async () => {
    const text = message.trim();
    if (!token) {
      showError?.(fr ? 'Connecte-toi pour envoyer une demande.' : 'Sign in to send a request.');
      return;
    }
    if (text.length < 5) {
      showError?.(fr ? 'Écris un message un peu plus long.' : 'Write a slightly longer message.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.sendContactRequest(token, { targetUserId, message: text, profileType });
      if (res?.success) {
        showSuccess?.(res.message || (fr ? 'Demande envoyée.' : 'Request sent.'));
        setMessage('');
        setOpen(false);
      } else {
        showError?.(res?.message || (fr ? 'Envoi impossible.' : 'Could not send.'));
      }
    } catch (error) {
      showError?.(error?.message || (fr ? 'Envoi impossible.' : 'Could not send.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <View style={styles.row}>
        <Ionicons name="paper-plane-outline" size={16} color={Colors.primary} />
        <NoxText variant="secondary" style={styles.label}>
          {fr ? 'Contact pro' : 'Pro contact'}
        </NoxText>
        <Pressable style={styles.btn} onPress={() => setOpen(true)}>
          <NoxText style={styles.btnText}>{fr ? 'Envoyer une demande' : 'Send a request'}</NoxText>
          <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <NoxText variant="titleSecondary">{fr ? 'Envoyer une demande' : 'Send a request'}</NoxText>
            <NoxText variant="secondary">
              {fr
                ? 'Le professionnel reçoit ta demande dans ses notifications.'
                : 'The professional gets your request in their notifications.'}
            </NoxText>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder={fr ? 'Bonjour, je souhaite vous contacter…' : 'Hello, I would like to get in touch…'}
              placeholderTextColor={Colors.textTertiary}
              style={styles.input}
              multiline
              maxLength={500}
            />
            <View style={styles.actions}>
              <NoxButton label={fr ? 'Annuler' : 'Cancel'} variant="secondary" onPress={() => setOpen(false)} />
              <NoxButton label={fr ? 'Envoyer' : 'Send'} onPress={send} loading={busy} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  label: { flex: 1 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(40,82,232,0.16)',
  },
  btnText: { color: Colors.primary, fontSize: 13 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.backgroundElevated,
    borderTopLeftRadius: Radius.card,
    borderTopRightRadius: Radius.card,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  input: {
    minHeight: 96,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.borderCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    textAlignVertical: 'top',
  },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
});
