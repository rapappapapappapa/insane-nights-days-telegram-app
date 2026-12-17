import React from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { normalizeMediaUrl } from '../../api/config';
import Colors, { primaryAlpha } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';
import { Radius, Spacing } from '../../constants/theme';
import { NoxText } from '../nox';

/**
 * Galerie des adhérents sur le profil public d’un collectif : seuls les membres qui l’ont accepté y figurent.
 * `viewerToggle` ({ shown, busy, onToggle }) : le visiteur est adhérent et peut choisir d’y apparaître.
 */
export default function CollectifMemberGallery({ members, fr, onOpenMember, viewerToggle }) {
  const list = Array.isArray(members) ? members : [];
  if (list.length === 0 && !viewerToggle) return null;

  return (
    <View style={styles.wrap}>
      <NoxText variant="titleSecondary" style={styles.sectionTitle}>
        {fr ? `Adhérents (${list.length})` : `Members (${list.length})`}
      </NoxText>
      {list.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {list.map((m) => {
            const uri = m.profileImage ? normalizeMediaUrl(m.profileImage) : null;
            return (
              <TouchableOpacity
                key={m.communityId}
                style={styles.member}
                onPress={() => onOpenMember?.(m)}
                activeOpacity={0.8}
              >
                <View style={styles.avatar}>
                  {uri ? (
                    <Image source={{ uri }} style={StyleSheet.absoluteFillObject} />
                  ) : (
                    <NoxText style={styles.avatarLetter}>{(m.pseudo || '?').charAt(0).toUpperCase()}</NoxText>
                  )}
                </View>
                <NoxText style={styles.name} numberOfLines={1}>
                  {m.pseudo}
                </NoxText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : (
        <NoxText style={styles.empty}>
          {fr
            ? 'Aucun adhérent n’apparaît encore ici. Chaque membre choisit d’y figurer.'
            : 'No member shows here yet. Each member chooses to appear.'}
        </NoxText>
      )}
      {viewerToggle ? (
        <TouchableOpacity
          style={[styles.toggle, viewerToggle.shown && styles.toggleOn]}
          onPress={viewerToggle.onToggle}
          disabled={viewerToggle.busy}
          activeOpacity={0.85}
        >
          {viewerToggle.busy ? (
            <ActivityIndicator size="small" color={Colors.primaryLight} />
          ) : (
            <Ionicons
              name={viewerToggle.shown ? 'eye-off-outline' : 'eye-outline'}
              size={15}
              color={Colors.primaryLight}
            />
          )}
          <NoxText style={styles.toggleText}>
            {viewerToggle.shown
              ? fr
                ? 'Me retirer de la galerie'
                : 'Remove me from the gallery'
              : fr
                ? 'Apparaître dans la galerie'
                : 'Show me in the gallery'}
          </NoxText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: Spacing.xl },
  sectionTitle: { fontSize: 18, marginBottom: Spacing.md },
  row: { gap: Spacing.md, paddingRight: Spacing.md },
  member: { width: 64, alignItems: 'center', gap: 4 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: primaryAlpha(0.15),
  },
  avatarLetter: { fontFamily: FontFamily.bold, color: Colors.text, fontSize: 16 },
  name: { fontSize: 11, color: Colors.text, textAlign: 'center' },
  empty: { fontSize: 13, color: Colors.textTertiary },
  toggle: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: primaryAlpha(0.45),
  },
  toggleOn: { borderColor: Colors.borderSubtle },
  toggleText: { fontFamily: FontFamily.bold, fontSize: 12, color: Colors.text },
});
