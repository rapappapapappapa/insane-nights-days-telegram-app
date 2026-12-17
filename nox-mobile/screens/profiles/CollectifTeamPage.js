import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { useAuth } from '../../contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { api, normalizeMediaUrl } from '../../api/config';
import Colors, { primaryAlpha } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';
import { Layout, Radius, Spacing } from '../../constants/theme';
import { NoxButton, NoxInput, NoxScreenHeader, NoxText } from '../../components/nox';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';

const GROUPS = [
  { id: 'BUREAU', key: 'bureau', fr: 'Bureau', en: 'Board', rolePlaceholder: 'Président, Trésorière…' },
  { id: 'DJ', key: 'djs', fr: 'DJs', en: 'DJs', rolePlaceholder: 'Techno, House…' },
  { id: 'BENEVOLE', key: 'benevoles', fr: 'Bénévoles', en: 'Volunteers', rolePlaceholder: 'Accueil, Logistique…' },
];

function Avatar({ uri, name }) {
  return (
    <View style={styles.avatar}>
      {uri ? (
        <Image source={{ uri: normalizeMediaUrl(uri) }} style={StyleSheet.absoluteFillObject} />
      ) : (
        <NoxText style={styles.avatarLetter}>{(name || '?').charAt(0).toUpperCase()}</NoxText>
      )}
    </View>
  );
}

/** Membres affichés sur le profil public du collectif : bureau, DJs (profils NOX ou nom libre), bénévoles. */
export default function CollectifTeamPage() {
  const { language } = useLanguage();
  const fr = language === 'fr';
  const { goBack } = useNavigation();
  const { user } = useAuth();
  const { toast, showError, showSuccess, hideToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState({ bureau: [], djs: [], benevoles: [] });
  const [group, setGroup] = useState('BUREAU');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [djSearch, setDjSearch] = useState('');
  const [djs, setDjs] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user?.token) return;
    try {
      const res = await api.getCollectifTeam(user.token);
      if (res?.success) setTeam(res.team);
    } catch (error) {
      showError(error?.message || (fr ? 'Chargement impossible.' : 'Could not load.'));
    } finally {
      setLoading(false);
    }
  }, [user?.token, fr, showError]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (group !== 'DJ' || djs.length > 0) return;
    api
      .getDjs()
      .then((res) => setDjs(Array.isArray(res?.djs) ? res.djs : []))
      .catch(() => setDjs([]));
  }, [group, djs.length]);

  const linkedDjIds = useMemo(() => new Set(team.djs.map((m) => m.djId).filter(Boolean)), [team.djs]);
  const djResults = useMemo(() => {
    const q = djSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    return djs
      .filter((d) => !linkedDjIds.has(d.id) && (d.artistName || '').toLowerCase().includes(q))
      .slice(0, 6);
  }, [djs, djSearch, linkedDjIds]);

  const add = async (member) => {
    setBusy(true);
    try {
      const res = await api.addCollectifTeamMember(user.token, member);
      if (!res?.success) {
        showError(res?.message || (fr ? 'Ajout impossible.' : 'Could not add.'));
        return;
      }
      setName('');
      setRole('');
      setDjSearch('');
      showSuccess(fr ? `${res.member.name} ajouté(e)` : `${res.member.name} added`);
      await load();
    } catch (error) {
      showError(error?.message || (fr ? 'Ajout impossible.' : 'Could not add.'));
    } finally {
      setBusy(false);
    }
  };

  const pickPhoto = async (member) => {
    if (member.djId || busy) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showError(fr ? 'Autorise l’accès à la galerie pour choisir une photo.' : 'Allow gallery access to pick a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    setBusy(true);
    try {
      const res = await api.uploadCollectifTeamPhoto(user.token, member.id, result.assets[0].uri);
      if (!res?.success) {
        showError(res?.message || (fr ? 'Photo impossible.' : 'Could not save the photo.'));
        return;
      }
      showSuccess(fr ? 'Photo mise à jour.' : 'Photo updated.');
      await load();
    } catch (error) {
      showError(error?.message || (fr ? 'Photo impossible.' : 'Could not save the photo.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = (member) => {
    Alert.alert(
      fr ? 'Retirer ce membre ?' : 'Remove this member?',
      member.name,
      [
        { text: fr ? 'Annuler' : 'Cancel', style: 'cancel' },
        {
          text: fr ? 'Retirer' : 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await api.removeCollectifTeamMember(user.token, member.id);
              if (res?.success) await load();
              else showError(res?.message || (fr ? 'Retrait impossible.' : 'Could not remove.'));
            } catch (error) {
              showError(error?.message || (fr ? 'Retrait impossible.' : 'Could not remove.'));
            }
          },
        },
      ],
    );
  };

  const current = GROUPS.find((g) => g.id === group);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />
      <NoxScreenHeader
        title={fr ? 'Membres du collectif' : 'Collective members'}
        subtitle={fr ? 'Affichés sur ton profil public' : 'Shown on your public profile'}
        onBack={goBack}
      />
      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.xxl }} />
      ) : (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.chips}>
              {GROUPS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.chip, group === g.id && styles.chipActive]}
                  onPress={() => setGroup(g.id)}
                >
                  <NoxText style={[styles.chipText, group === g.id && styles.chipTextActive]}>
                    {`${fr ? g.fr : g.en} (${team[g.key].length})`}
                  </NoxText>
                </TouchableOpacity>
              ))}
            </View>

            {group === 'DJ' ? (
              <>
                <NoxInput
                  label={fr ? 'Ajouter un DJ présent sur NOX' : 'Add a DJ from NOX'}
                  value={djSearch}
                  onChangeText={setDjSearch}
                  placeholder={fr ? 'Nom d’artiste…' : 'Artist name…'}
                  autoCorrect={false}
                />
                {djResults.map((d) => (
                  <TouchableOpacity
                    key={d.id}
                    style={styles.row}
                    onPress={() => add({ group: 'DJ', djId: d.id })}
                    disabled={busy}
                  >
                    <Avatar uri={d.profileImage} name={d.artistName} />
                    <View style={{ flex: 1 }}>
                      <NoxText style={styles.rowName}>{d.artistName}</NoxText>
                      {d.genre ? <NoxText style={styles.rowRole}>{d.genre}</NoxText> : null}
                    </View>
                    <Ionicons name="add-circle" size={24} color={Colors.primary} />
                  </TouchableOpacity>
                ))}
                {djSearch.trim().length >= 2 && djResults.length === 0 ? (
                  <NoxText style={styles.help}>
                    {fr ? 'Aucun DJ NOX trouvé. Tu peux l’ajouter avec un nom libre ci-dessous.' : 'No NOX DJ found. Add a free name below.'}
                  </NoxText>
                ) : null}
                <NoxText style={styles.subTitle}>{fr ? 'Ou un DJ hors NOX' : 'Or a DJ outside NOX'}</NoxText>
              </>
            ) : null}

            <NoxInput
              label={fr ? 'Nom' : 'Name'}
              value={name}
              onChangeText={setName}
              placeholder={fr ? 'Prénom N.' : 'First name L.'}
              maxLength={60}
            />
            <NoxInput
              label={fr ? 'Rôle (optionnel)' : 'Role (optional)'}
              value={role}
              onChangeText={setRole}
              placeholder={current.rolePlaceholder}
              maxLength={40}
            />
            <NoxButton
              label={fr ? `Ajouter (${current.fr})` : `Add (${current.en})`}
              onPress={() => add({ group, name, role })}
              loading={busy}
              disabled={busy || !name.trim()}
            />

            <NoxText style={styles.sectionTitle}>{fr ? current.fr : current.en}</NoxText>
            {team[current.key].length === 0 ? (
              <NoxText variant="secondary">{fr ? 'Personne pour le moment.' : 'Nobody yet.'}</NoxText>
            ) : (
              team[current.key].map((m) => (
                <View key={m.id} style={styles.row}>
                  <TouchableOpacity onPress={() => pickPhoto(m)} disabled={!!m.djId || busy} activeOpacity={0.8}>
                    <Avatar uri={m.profileImage} name={m.name} />
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <NoxText style={styles.rowName}>{m.name}</NoxText>
                    {m.role ? <NoxText style={styles.rowRole}>{m.role}</NoxText> : null}
                  </View>
                  {m.djId ? (
                    <Ionicons name="link-outline" size={16} color={Colors.textTertiary} />
                  ) : (
                    <TouchableOpacity onPress={() => pickPhoto(m)} disabled={busy} hitSlop={8}>
                      <Ionicons name="camera-outline" size={20} color={Colors.primaryLight} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => remove(m)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={20} color={Colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onHide={hideToast} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Layout.screenPaddingHorizontal, paddingBottom: 140, gap: Spacing.sm },
  chips: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 0.5,
    borderColor: Colors.borderSubtle,
  },
  chipActive: { backgroundColor: primaryAlpha(0.2), borderColor: Colors.primary },
  chipText: { fontSize: 13, color: Colors.textSecondary },
  chipTextActive: { color: Colors.text, fontFamily: FontFamily.bold },
  help: { fontSize: 12, color: Colors.textTertiary },
  subTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: Colors.text, marginTop: Spacing.md },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 17, color: Colors.text, marginTop: Spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.borderSubtle,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: primaryAlpha(0.15),
  },
  avatarLetter: { fontFamily: FontFamily.bold, color: Colors.text },
  rowName: { fontSize: 15, color: Colors.text },
  rowRole: { fontSize: 12, color: Colors.textTertiary },
});
