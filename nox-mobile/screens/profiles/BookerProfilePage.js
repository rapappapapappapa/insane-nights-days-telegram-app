import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, ScrollView, ActivityIndicator, Linking, TouchableOpacity, Image, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/colors';
import { Spacing } from '../../constants/theme';
import { StatusBar } from 'expo-status-bar';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { useAuth } from '../../contexts/AuthContext';
import { api, normalizeMediaUrl } from '../../api/config';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import { Ionicons } from '@expo/vector-icons';
import { NoxText, NoxButton } from '../../components/nox';
import StarRating from '../../components/StarRating';
import CollectifJoinCard from '../../components/collectifs/CollectifJoinCard';
import CollectifTeamSection from '../../components/collectifs/CollectifTeamSection';
import CollectifMemberGallery from '../../components/collectifs/CollectifMemberGallery';
import { organizerTypeLabel } from '../../utils/organizerTypes';
import ProfileWallStream from '../../components/community/ProfileWallStream';
import {
  PublicProfileHero,
  PublicProfileTabs,
  PublicProfileEventCarousel,
  PublicProfileFilterChips,
  PublicProfileSignature,
  PublicProfileContactRequest,
  publicProfileStyles as pp,
} from '../../components/publicProfile';

function bookerTypeLabel(type, fr) {
  if (type === 'Promoteur') return fr ? 'Promoteur' : 'Promoter';
  return organizerTypeLabel(type, fr);
}

function formatEventBadge(iso, language) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = d
      .toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'short' })
      .replace('.', '')
      .toUpperCase();
    return `${day} ${month}.`;
  } catch {
    return '';
  }
}

export default function BookerProfilePage() {
  const { language } = useLanguage();
  const { routeParams, goBack, navigate } = useNavigation();
  const { user } = useAuth();
  const { toast, showError, showSuccess, hideToast } = useToast();
  const { bookerId, initialTab } = routeParams || {};
  const fr = language === 'fr';
  const allowedTabs = new Set(['about', 'feed', 'events', 'media', 'reviews']);

  const [booker, setBooker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [loadingFollow, setLoadingFollow] = useState(false);
  const [activeTab, setActiveTab] = useState(
    allowedTabs.has(initialTab) ? initialTab : 'about'
  );
  const [events, setEvents] = useState([]);
  const [eventsFilter, setEventsFilter] = useState('all');
  const [adhesionState, setAdhesionState] = useState(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  useEffect(() => {
    if (allowedTabs.has(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (bookerId) fetchBookerProfile();
  }, [bookerId]);

  useEffect(() => {
    if (!user?.token || !booker?.id || booker.userId === user?.id) return;
    let mounted = true;
    (async () => {
      try {
        const res = await api.getFollowStatus(user.token, { bookerId: booker.id });
        if (mounted && res?.success) setFollowing(!!res.following);
      } catch {
        if (mounted) setFollowing(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.token, user?.id, booker?.id, booker?.userId]);

  const isCollectifBooker = String(booker?.bookerType || '').toLowerCase() === 'collectif';
  const loadAdhesionState = useCallback(async () => {
    if (!user?.token || !booker?.id || !isCollectifBooker || booker.userId === user?.id) {
      setAdhesionState(null);
      return;
    }
    try {
      const res = await api.getCollectifMembership(user.token, booker.id);
      setAdhesionState(
        res?.success && res.adhesion?.enabled
          ? {
              isMember: res.membership?.status === 'ACTIVE',
              membershipId: res.membership?.id || null,
              showOnProfile: !!res.membership?.showOnProfile,
            }
          : null,
      );
    } catch {
      setAdhesionState(null);
    }
  }, [user?.token, user?.id, booker?.id, booker?.userId, isCollectifBooker]);

  useEffect(() => {
    loadAdhesionState();
  }, [loadAdhesionState]);

  const toggleGalleryVisibility = async () => {
    if (!adhesionState?.membershipId || galleryBusy) return;
    const next = !adhesionState.showOnProfile;
    setGalleryBusy(true);
    try {
      await api.setCollectifMembershipVisibility(user.token, adhesionState.membershipId, next);
      setAdhesionState((prev) => (prev ? { ...prev, showOnProfile: next } : prev));
      const res = await api.getBookerProfileById(bookerId);
      if (res?.success && res.booker) setBooker(res.booker);
    } catch (e) {
      showError(e?.message || (fr ? 'Erreur.' : 'Error.'));
    } finally {
      setGalleryBusy(false);
    }
  };

  const fetchBookerProfile = async () => {
    setLoading(true);
    try {
      const res = await api.getBookerProfileById(bookerId);
      if (res?.success && res.booker) {
        setBooker(res.booker);
        setEvents([
          ...(res.booker.upcomingEvents || []).map((e) => ({ ...e, past: false })),
          ...(res.booker.pastEvents || []).map((e) => ({ ...e, past: true })),
        ]);
      } else {
        setBooker(null);
      }
    } catch (error) {
      console.error('Erreur récupération profil Organisateur:', error);
      showError(fr ? 'Impossible de charger le profil.' : 'Unable to load profile.');
      setBooker(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!user?.token || !booker?.id || loadingFollow) return;
    if (booker.userId === user?.id) return;
    setLoadingFollow(true);
    try {
      if (following) {
        await api.unfollowBooker(user.token, booker.id);
        setFollowing(false);
        showSuccess(fr ? 'Abonnement retiré.' : 'Unfollowed.');
      } else {
        await api.followBooker(user.token, booker.id);
        setFollowing(true);
        showSuccess(fr ? 'Vous suivez cet organisateur.' : 'You now follow this organizer.');
      }
    } catch (e) {
      showError(e?.message || (fr ? 'Erreur.' : 'Error.'));
    } finally {
      setLoadingFollow(false);
    }
  };

  const { upcomingItems, pastItems } = useMemo(() => {
    const mapped = (events || []).map((event) => ({
      id: event.id,
      past: event.past,
      title: event.title,
      date: event.date,
      location: [event.venue?.venueName || event.location, event.venue?.city].filter(Boolean).join(', '),
      image: event.image,
      tags: [event.genre].filter(Boolean),
      onPress: () => navigate('eventDetail', { eventId: event.id }),
    }));
    return { upcomingItems: mapped.filter((e) => !e.past), pastItems: mapped.filter((e) => e.past) };
  }, [events, navigate]);

  if (loading) {
    return (
      <View style={pp.container}>
        <StatusBar style="light" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <NoxText variant="secondary" style={{ marginTop: Spacing.md }}>
            {fr ? 'Chargement...' : 'Loading...'}
          </NoxText>
        </View>
      </View>
    );
  }

  if (!booker) {
    return (
      <View style={pp.container}>
        <StatusBar style="light" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl }}>
          <NoxText variant="secondary">{fr ? 'Profil non trouvé' : 'Profile not found'}</NoxText>
          <NoxButton label={fr ? 'Retour' : 'Back'} onPress={goBack} style={{ marginTop: Spacing.lg }} />
        </View>
      </View>
    );
  }

  const displayName =
    booker.companyName ||
    booker.name ||
    booker.pseudo ||
    `${booker.nom || ''} ${booker.prenom || ''}`.trim() ||
    (fr ? 'Organisateur' : 'Organizer');
  const cityLine = [booker.city, booker.country].filter(Boolean).join(', ');
  const typeLabel = bookerTypeLabel(booker.bookerType, fr);
  const metaLine = [fr ? 'Organisateur' : 'Organizer', typeLabel, fr ? 'Événements' : 'Events'].join(' • ');
  const rating =
    booker.averageRatingGlobal != null && Number(booker.averageRatingGlobal) > 0
      ? `${Number(booker.averageRatingGlobal).toFixed(1)} ★`
      : null;

  const stats = [
    { label: 'Followers', value: booker.followersCount ?? 0, force: true },
    booker.membersCount != null
      ? { label: fr ? 'Adhérents' : 'Members', value: booker.membersCount, force: true }
      : null,
    { label: fr ? 'Abonnements' : 'Following', value: booker.followingCount ?? 0, force: true },
    { label: fr ? 'Événements organisés' : 'Events hosted', value: booker.eventsCount ?? 0, force: true },
    rating ? { label: fr ? 'Note moyenne' : 'Average rating', value: rating, force: true } : null,
  ].filter(Boolean);
  const sinceYear = booker.createdAt ? new Date(booker.createdAt).getFullYear() : null;
  const websiteUrl = booker.website || null;
  const instagramHandle = booker.instagram || null;

  const isOwn = !!(user?.id && booker.userId === user.id);
  const showFollow = !!user?.token && !isOwn;
  const quote =
    booker.bio ||
    (fr
      ? 'Des lieux, des gens, des sons, une même vision.'
      : 'Places, people, sounds — one vision.');

  const isCollectifProfile = String(booker.bookerType || '').toLowerCase() === 'collectif';
  const extraActions = isOwn ? (
    <View style={{ gap: Spacing.sm }}>
      <NoxButton
        label={fr ? 'Modifier mon profil' : 'Edit my profile'}
        onPress={() => navigate('bookerDashboard', { openSection: 'profil' })}
      />
      {isCollectifProfile ? (
        <>
          <NoxButton
            variant="secondary"
            label={fr ? 'Adhésions du collectif' : 'Collective memberships'}
            onPress={() => navigate('collectifSettings')}
          />
          <NoxButton
            variant="secondary"
            label={fr ? 'Membres du collectif' : 'Collective members'}
            onPress={() => navigate('collectifTeam')}
          />
        </>
      ) : null}
    </View>
  ) : null;

  const primaryAction = adhesionState
    ? adhesionState.isMember
      ? { label: fr ? 'Membre du collectif' : 'Collective member', icon: 'checkmark-circle', done: true, onPress: () => setJoinOpen(true) }
      : { label: fr ? 'Adhérer au collectif' : 'Join the collective', icon: 'people', onPress: () => setJoinOpen(true) }
    : null;

  const contactUrl = instagramHandle ? `https://instagram.com/${instagramHandle}` : websiteUrl;
  const media = Array.isArray(booker.media) ? booker.media : [];
  const openMedia = () => setActiveTab('feed');

  const renderMediaStrip = () =>
    media.length === 0 ? null : (
      <View>
        <View style={[pp.sectionHeader, { marginTop: Spacing.xl }]}>
          <NoxText variant="titleSecondary" style={pp.sectionTitle}>
            {fr ? 'Médias récents' : 'Recent media'}
          </NoxText>
          <TouchableOpacity onPress={() => setActiveTab('media')} hitSlop={8}>
            <NoxText style={pp.seeAll}>{fr ? 'Voir tout >' : 'See all >'}</NoxText>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={pp.mediaSectionScroll}>
          {media.slice(0, 8).map((m) => (
            <TouchableOpacity key={m.id} style={pp.mediaPhotoSquare} onPress={openMedia} activeOpacity={0.85}>
              <Image source={{ uri: normalizeMediaUrl(m.imageUrl) }} style={pp.mediaThumbImage} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );

  const renderAbout = () => (
    <View>
      <PublicProfileEventCarousel
        language={language}
        items={upcomingItems}
        onSeeAll={() => setActiveTab('events')}
        emptyText={fr ? 'Aucun événement à afficher.' : 'No events to show.'}
      />

      {isCollectifProfile ? (
        <CollectifTeamSection
          team={booker.team}
          fr={fr}
          onOpenDj={(m) => navigate('djProfile', { djId: m.djId, djName: m.name })}
          onContact={contactUrl ? () => Linking.openURL(contactUrl) : null}
        />
      ) : null}

      {isCollectifProfile ? (
        <CollectifMemberGallery
          members={booker.memberGallery}
          fr={fr}
          onOpenMember={(m) => navigate('communityProfile', { communityId: m.communityId })}
          viewerToggle={
            adhesionState?.isMember && adhesionState.membershipId
              ? { shown: adhesionState.showOnProfile, busy: galleryBusy, onToggle: toggleGalleryVisibility }
              : null
          }
        />
      ) : null}

      <View style={[pp.sectionHeader, { marginTop: Spacing.xl }]}>
        <NoxText variant="titleSecondary" style={pp.sectionTitle}>
          {fr ? 'À propos' : 'About'}
        </NoxText>
      </View>
      <View style={pp.aboutGrid}>
        <View style={pp.aboutDetails}>
          <View style={pp.aboutRow}>
            <Ionicons name="briefcase-outline" size={16} color={Colors.primary} />
            <NoxText variant="secondary" style={pp.aboutRowText}>
              {typeLabel}
            </NoxText>
          </View>
          {cityLine ? (
            <View style={pp.aboutRow}>
              <Ionicons name="location-outline" size={16} color={Colors.primary} />
              <NoxText variant="secondary" style={pp.aboutRowText}>
                {fr ? `Basé à ${cityLine}` : `Based in ${cityLine}`}
              </NoxText>
            </View>
          ) : null}
          {sinceYear ? (
            <View style={pp.aboutRow}>
              <Ionicons name="calendar-outline" size={16} color={Colors.primary} />
              <NoxText variant="secondary" style={pp.aboutRowText}>
                {fr ? `Sur NOX depuis ${sinceYear}` : `On NOX since ${sinceYear}`}
              </NoxText>
            </View>
          ) : null}
          {websiteUrl ? (
            <TouchableOpacity style={pp.aboutRow} onPress={() => Linking.openURL(websiteUrl)}>
              <Ionicons name="globe-outline" size={16} color={Colors.primary} />
              <NoxText style={[pp.aboutRowText, { color: Colors.primary }]} numberOfLines={1}>
                {websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </NoxText>
            </TouchableOpacity>
          ) : null}
          {instagramHandle ? (
            <TouchableOpacity
              style={pp.aboutRow}
              onPress={() => Linking.openURL(`https://instagram.com/${instagramHandle}`)}
            >
              <Ionicons name="logo-instagram" size={16} color={Colors.primary} />
              <NoxText style={[pp.aboutRowText, { color: Colors.primary }]}>@{instagramHandle}</NoxText>
            </TouchableOpacity>
          ) : null}
          <PublicProfileContactRequest
            fr={fr}
            token={user?.token}
            targetUserId={booker.userId}
            profileType="BOOKER"
            visible={!isOwn}
            showError={showError}
            showSuccess={showSuccess}
          />
        </View>
        {booker.bio ? (
          <View style={pp.quoteCard}>
            <NoxText style={pp.quoteMark}>“</NoxText>
            <NoxText variant="secondary" style={pp.quoteText} numberOfLines={6}>
              {booker.bio}
            </NoxText>
            <NoxText variant="secondary" style={pp.quoteAttr}>
              — {displayName}
            </NoxText>
          </View>
        ) : null}
      </View>
      {Array.isArray(booker.ratings) && booker.ratings.length > 0 ? (
        <View>
          <View style={[pp.sectionHeader, { marginTop: Spacing.xl }]}>
            <NoxText variant="titleSecondary" style={pp.sectionTitle}>
              {fr ? 'Avis récents' : 'Recent reviews'}
            </NoxText>
            <TouchableOpacity onPress={() => setActiveTab('reviews')} hitSlop={8}>
              <NoxText style={pp.seeAll}>{fr ? 'Voir tout >' : 'See all >'}</NoxText>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {booker.ratings.slice(0, 6).map((review) => (
              <View key={review.id} style={pp.reviewCard}>
                <View style={pp.reviewHeader}>
                  <View style={pp.reviewAvatar}>
                    <Ionicons name="person" size={16} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <NoxText variant="form" numberOfLines={1}>{review.authorName}</NoxText>
                    <StarRating rating={review.rating} size={12} showStars showValue={false} />
                  </View>
                </View>
                {review.comment ? (
                  <NoxText variant="secondary" style={pp.reviewComment} numberOfLines={4}>
                    “{review.comment}”
                  </NoxText>
                ) : null}
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}
      {renderMediaStrip()}
      <PublicProfileSignature quote={quote} name={displayName} variant="orga" />
    </View>
  );

  const renderEvents = () => {
    const showUpcoming = eventsFilter === 'all' || eventsFilter === 'upcoming';
    const showPast = eventsFilter === 'all' || eventsFilter === 'past';
    return (
      <View>
        <PublicProfileFilterChips
          activeId={eventsFilter}
          onChange={setEventsFilter}
          chips={[
            { id: 'all', label: fr ? 'Tous' : 'All' },
            { id: 'upcoming', label: fr ? 'À venir' : 'Upcoming' },
            { id: 'past', label: fr ? 'Passés' : 'Past' },
          ]}
        />
        {showUpcoming ? (
          <PublicProfileEventCarousel
            language={language}
            title={fr ? 'À venir' : 'Upcoming'}
            items={upcomingItems}
            emptyText={fr ? 'Aucun événement à venir.' : 'No upcoming events.'}
          />
        ) : null}
        {showPast ? (
          <>
            <View style={pp.sectionHeader}>
              <NoxText variant="titleSecondary" style={pp.sectionTitle}>
                {fr ? 'Événements passés' : 'Past events'}
              </NoxText>
            </View>
            {pastItems.length === 0 ? (
              <NoxText variant="secondary" style={pp.emptyHint}>
                {fr ? 'Aucun événement passé.' : 'No past events.'}
              </NoxText>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {pastItems.slice(0, 12).map((event) => {
                  const imageUri = event.image ? normalizeMediaUrl(event.image) : null;
                  const badge = formatEventBadge(event.date, language);
                  return (
                    <TouchableOpacity
                      key={event.id}
                      style={pp.pastEventStripCard}
                      onPress={event.onPress}
                    >
                      <View style={pp.pastEventThumb}>
                        {imageUri ? (
                          <Image
                            source={{ uri: imageUri }}
                            style={pp.pastEventThumbImage}
                          />
                        ) : (
                          <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
                        )}
                      </View>
                      {badge ? (
                        <NoxText variant="secondary" style={{ fontSize: 10 }}>
                          {badge}
                        </NoxText>
                      ) : null}
                      <NoxText variant="form" numberOfLines={2} style={{ fontSize: 12 }}>
                        {event.title}
                      </NoxText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </>
        ) : null}
        <PublicProfileSignature quote={quote} name={displayName} variant="orga" />
      </View>
    );
  };

  return (
    <View style={pp.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={pp.scrollContent} showsVerticalScrollIndicator={false}>
        <PublicProfileHero
          language={language}
          onBack={goBack}
          bannerImage={booker.bannerImage}
          profileImage={booker.profileImage}
          name={displayName}
          metaLine={metaLine}
          locationLine={cityLine}
          bio={booker.bio}
          stats={stats}
          showFollow={showFollow}
          following={following}
          loadingFollow={loadingFollow}
          onFollowPress={handleFollowToggle}
          shareMessage={fr ? `Découvre ${displayName} sur NOX` : `Discover ${displayName} on NOX`}
          extraActions={extraActions}
          primaryAction={primaryAction}
          fallbackIcon="calendar"
        />

        <PublicProfileTabs language={language} activeTab={activeTab} onChange={setActiveTab} />

        <View style={pp.tabBody}>
          {activeTab === 'about' ? renderAbout() : null}
          {activeTab === 'feed' ? (
            <View>
              <ProfileWallStream
                wallFilter={booker?.id ? { bookerId: booker.id } : null}
                isOwnProfile={isOwn}
                enabled={!!booker?.id}
              />
              <PublicProfileSignature quote={quote} name={displayName} variant="orga" />
            </View>
          ) : null}
          {activeTab === 'events' ? renderEvents() : null}
          {activeTab === 'media' ? (
            <View>
              {media.length > 0 ? (
                <View style={pp.mediaGrid}>
                  {media.map((m) => (
                    <TouchableOpacity key={m.id} style={pp.mediaThumb} onPress={openMedia} activeOpacity={0.85}>
                      <Image source={{ uri: normalizeMediaUrl(m.imageUrl) }} style={pp.mediaThumbImage} />
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={pp.emptyStateCard}>
                  <Ionicons name="images-outline" size={28} color={Colors.primary} />
                  <NoxText variant="form" style={{ textAlign: 'center' }}>
                    {fr ? 'Aucun média' : 'No media'}
                  </NoxText>
                  <NoxText variant="secondary" style={{ textAlign: 'center' }}>
                    {fr
                      ? 'Les photos publiées dans le fil apparaissent ici.'
                      : 'Photos posted to the feed show up here.'}
                  </NoxText>
                </View>
              )}
              <PublicProfileSignature quote={quote} name={displayName} variant="orga" />
            </View>
          ) : null}
          {activeTab === 'reviews' ? (
            <View>
              {Array.isArray(booker.ratings) && booker.ratings.length > 0 ? (
                booker.ratings.map((review) => (
                  <View key={review.id} style={[pp.reviewCard, { width: '100%', marginBottom: Spacing.md }]}>
                    <View style={pp.reviewHeader}>
                      <View style={pp.reviewAvatar}>
                        <Ionicons name="person" size={16} color={Colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <NoxText variant="form" numberOfLines={1}>{review.authorName}</NoxText>
                        <StarRating rating={review.rating} size={14} showStars showValue={false} />
                      </View>
                    </View>
                    {review.comment ? (
                      <NoxText variant="secondary" style={pp.reviewComment}>
                        “{review.comment}”
                      </NoxText>
                    ) : null}
                  </View>
                ))
              ) : (
                <View style={pp.emptyStateCard}>
                  <Ionicons name="star-outline" size={28} color={Colors.primary} />
                  <NoxText variant="form" style={{ textAlign: 'center' }}>
                    {fr ? 'Aucun avis' : 'No reviews'}
                  </NoxText>
                  <NoxText variant="secondary" style={{ textAlign: 'center' }}>
                    {fr
                      ? 'Les avis apparaissent après une soirée terminée, pour les billets scannés, le lieu ou les DJs.'
                      : 'Reviews show up after a finished event, from scanned tickets, the venue or the DJs.'}
                  </NoxText>
                </View>
              )}
              <PublicProfileSignature quote={quote} name={displayName} variant="orga" />
            </View>
          ) : null}
        </View>
      </ScrollView>

      <Modal
        visible={joinOpen}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setJoinOpen(false);
          loadAdhesionState();
        }}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }}
          onPress={() => {
            setJoinOpen(false);
            loadAdhesionState();
          }}
        />
        <SafeAreaView
          edges={['bottom']}
          style={{
            backgroundColor: Colors.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: Spacing.lg,
            paddingBottom: Spacing.lg,
            maxHeight: '85%',
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {user?.token && booker?.id ? (
              <CollectifJoinCard
                bookerId={booker.id}
                collectifName={displayName}
                token={user.token}
                fr={fr}
                showError={showError}
                showSuccess={(msg) => {
                  showSuccess(msg);
                  loadAdhesionState();
                }}
              />
            ) : null}
            <NoxButton
              variant="ghost"
              label={fr ? 'Fermer' : 'Close'}
              onPress={() => {
                setJoinOpen(false);
                loadAdhesionState();
              }}
              style={{ marginTop: Spacing.sm }}
            />
          </ScrollView>
        </SafeAreaView>
        {toast.visible ? <Toast message={toast.message} type={toast.type} onHide={hideToast} /> : null}
      </Modal>

      {toast.visible && !joinOpen ? (
        <Toast message={toast.message} type={toast.type} onHide={hideToast} />
      ) : null}
    </View>
  );
}
