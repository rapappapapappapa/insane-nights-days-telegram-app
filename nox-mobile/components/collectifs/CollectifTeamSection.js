import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { normalizeMediaUrl } from '../../api/config';
import Colors, { primaryAlpha } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';
import { Radius, Spacing } from '../../constants/theme';
import { NoxText } from '../nox';

const MAX_AVATARS = 4;

function MemberAvatar({ member, onPress }) {
  const uri = member.profileImage ? normalizeMediaUrl(member.profileImage) : null;
  const content = (
    <View style={styles.member}>
      <View style={styles.avatar}>
        {uri ? (
          <Image source={{ uri }} style={StyleSheet.absoluteFillObject} />
        ) : (
          <NoxText style={styles.avatarLetter}>{(member.name || '?').charAt(0).toUpperCase()}</NoxText>
        )}
      </View>
      <NoxText style={styles.memberName} numberOfLines={1}>
        {member.name}
      </NoxText>
      {member.role ? (
        <NoxText style={styles.memberRole} numberOfLines={1}>
          {member.role}
        </NoxText>
      ) : null}
    </View>
  );
  return onPress ? (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      {content}
    </TouchableOpacity>
  ) : (
    content
  );
}

function TeamCard({ icon, title, members, onPressMember }) {
  const shown = members.slice(0, MAX_AVATARS);
  const extra = members.length - shown.length;
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name={icon} size={15} color={Colors.text} />
        <NoxText style={styles.cardTitle} numberOfLines={1}>
          {`${title} (${members.length})`}
        </NoxText>
      </View>
      <View style={styles.avatars}>
        {shown.map((m) => (
          <MemberAvatar key={m.id} member={m} onPress={onPressMember ? () => onPressMember(m) : null} />
        ))}
        {extra > 0 ? (
          <View style={styles.member}>
            <View style={[styles.avatar, styles.avatarMore]}>
              <NoxText style={styles.avatarLetter}>+{extra}</NoxText>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

/**
 * « Membres du collectif » (maquette Nox_Orga_Profil_Public) : bureau, DJs, bénévoles
 * et carte « Rejoindre l’aventure » quand un contact est disponible.
 */
export default function CollectifTeamSection({ team, fr, onOpenDj, onContact }) {
  const bureau = team?.bureau || [];
  const djs = team?.djs || [];
  const benevoles = team?.benevoles || [];
  if (bureau.length + djs.length + benevoles.length === 0 && !onContact) return null;

  return (
    <View style={styles.wrap}>
      <NoxText variant="titleSecondary" style={styles.sectionTitle}>
        {fr ? 'Membres du collectif' : 'Collective members'}
      </NoxText>
      <View style={styles.grid}>
        {bureau.length > 0 ? (
          <TeamCard icon="people-outline" title={fr ? 'Bureau' : 'Board'} members={bureau} />
        ) : null}
        {djs.length > 0 ? (
          <TeamCard
            icon="headset-outline"
            title={fr ? 'DJs du collectif' : 'Collective DJs'}
            members={djs}
            onPressMember={(m) => (m.djId ? onOpenDj?.(m) : null)}
          />
        ) : null}
        {benevoles.length > 0 ? (
          <TeamCard icon="hand-left-outline" title={fr ? 'Bénévoles' : 'Volunteers'} members={benevoles} />
        ) : null}
        {onContact ? (
          <View style={[styles.card, styles.joinCard]}>
            <View style={styles.cardHeader}>
              <Ionicons name="heart-circle-outline" size={18} color={Colors.primaryLight} />
              <NoxText style={styles.cardTitle}>{fr ? 'Rejoindre l’aventure' : 'Join the adventure'}</NoxText>
            </View>
            <NoxText style={styles.joinText}>
              {fr
                ? 'Envie de t’impliquer ? Deviens bénévole et participe à nos événements !'
                : 'Want to get involved? Volunteer and take part in our events!'}
            </NoxText>
            <TouchableOpacity style={styles.joinBtn} onPress={onContact} activeOpacity={0.85}>
              <NoxText style={styles.joinBtnText}>{fr ? 'Nous contacter' : 'Contact us'}</NoxText>
              <Ionicons name="arrow-forward" size={14} color={Colors.text} />
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: Spacing.xl },
  sectionTitle: { fontSize: 18, marginBottom: Spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  card: {
    flexGrow: 1,
    flexBasis: '47%',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.backgroundCard,
    gap: Spacing.sm,
  },
  joinCard: { borderColor: primaryAlpha(0.45) },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.text, flexShrink: 1 },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  member: { width: 58, alignItems: 'center', gap: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: primaryAlpha(0.15),
  },
  avatarMore: { backgroundColor: Colors.backgroundElevated },
  avatarLetter: { fontFamily: FontFamily.bold, color: Colors.text, fontSize: 14 },
  memberName: { fontSize: 11, color: Colors.text, textAlign: 'center' },
  memberRole: { fontSize: 10, color: Colors.textTertiary, textAlign: 'center' },
  joinText: { fontSize: 12, lineHeight: 17, color: Colors.textSecondary },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  joinBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: Colors.text },
});
