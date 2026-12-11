import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Colors from '../../constants/colors';
import { StatusBar } from 'expo-status-bar';
import { useLanguage } from '../../contexts/LanguageContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/config';
import RatingModal from '../../components/RatingModal';
import StarRating from '../../components/StarRating';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';

export default function RateEventPage() {
  const { language } = useLanguage();
  const { routeParams, goBack } = useNavigation();
  const { user } = useAuth();
  const { toast, showError, showSuccess, hideToast } = useToast();
  const { eventId, eventTitle, eventDate, venueId, venueName, djIds = [], bookerId, bookerName } = routeParams || {};
  const venuesToRate = Array.isArray(routeParams?.venues) && routeParams.venues.length > 0
    ? routeParams.venues.map((v) => ({ venueId: v.venueId, name: v.name }))
    : venueId
      ? [{ venueId, name: venueName }]
      : [];

  const [loading, setLoading] = useState(false);
  const [djNames, setDjNames] = useState({}); // Map des IDs vers les noms
  const [ratingDjModal, setRatingDjModal] = useState({ visible: false, djUserId: null, djName: null });
  const [ratingVenueModal, setRatingVenueModal] = useState({ visible: false, venueId: null, name: null });
  const [ratedDjIds, setRatedDjIds] = useState([]); // IDs des DJs déjà notés
  const [ratedVenueIds, setRatedVenueIds] = useState([]);
  const [ratedBooker, setRatedBooker] = useState(false);
  const [ratingBookerModal, setRatingBookerModal] = useState(false);
  const [checkingRatings, setCheckingRatings] = useState(true);

  // Debug: afficher les djIds reçus
  useEffect(() => {
  }, [eventId, djIds]);

  // Récupérer les noms des DJs depuis leurs IDs
  useEffect(() => {
    const fetchDjNames = async () => {
      if (!djIds || djIds.length === 0) return;
      
      try {
        const djs = await api.getDjs();
        if (djs && djs.success && Array.isArray(djs.djs)) {
          const namesMap = {};
          djs.djs.forEach((dj) => {
            if (djIds.includes(dj.userId)) {
              namesMap[dj.userId] = dj.artistName || dj.userId;
            }
          });
          setDjNames(namesMap);
        }
      } catch (error) {
        console.error('Erreur récupération noms DJs:', error);
      }
    };

    fetchDjNames();
  }, [djIds]);

  // Vérifier les notes existantes
  useEffect(() => {
    const checkExistingRatings = async () => {
      if (!user?.token || !eventId) {
        setCheckingRatings(false);
        return;
      }

      try {
        const response = await api.checkRatings(user.token, eventId);
        if (response && response.success) {
          setRatedDjIds(response.ratedDjIds || []);
          setRatedVenueIds(
            response.ratedVenueIds || (response.ratedVenueId ? [response.ratedVenueId] : [])
          );
          setRatedBooker(!!response.ratedBookerId);
        }
      } catch (error) {
        console.error('Erreur vérification notes:', error);
      } finally {
        setCheckingRatings(false);
      }
    };

    checkExistingRatings();
  }, [user?.token, eventId]);

  // Utiliser le statut de l'événement plutôt que de calculer depuis la date
  const isEventPast = () => {
    // Si on a le statut dans les routeParams, l'utiliser
    if (routeParams?.eventStatus) {
      return routeParams.eventStatus === 'FINISHED';
    }
    // Sinon, fallback sur la date (pour compatibilité)
    if (!eventDate) return false;
    const eventDateTime = new Date(eventDate);
    return eventDateTime < new Date();
  };

  const handleRateDj = async ({ rating, comment }) => {
    if (!user?.token || !ratingDjModal.djUserId) {
      console.error('[RATE DJ] Données manquantes:', { 
        hasToken: !!user?.token, 
        djUserId: ratingDjModal.djUserId 
      });
      return;
    }


    setLoading(true);
    try {
      const response = await api.rateDj({
        token: user.token,
        djUserId: ratingDjModal.djUserId, // User.id du DJ
        eventId: eventId,
        rating: rating,
        comment: comment,
      });

      if (response && response.success) {
        // Mettre à jour la liste des DJs notés
        if (!ratedDjIds.includes(ratingDjModal.djUserId)) {
          setRatedDjIds([...ratedDjIds, ratingDjModal.djUserId]);
        }
        showSuccess(language === 'fr' ? 'Merci pour votre avis !' : 'Thank you for your review!');
        setTimeout(() => setRatingDjModal({ visible: false, djUserId: null, djName: null }), 1500);
      } else {
        showError(response?.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
      }
    } catch (error) {
      console.error('Erreur notation DJ:', error);
      showError(error.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRateVenue = async ({ rating, comment }) => {
    const targetVenueId = ratingVenueModal.venueId;
    if (!user?.token || !targetVenueId) return;

    setLoading(true);
    try {
      const response = await api.rateVenue({
        token: user.token,
        venueId: targetVenueId,
        eventId: eventId,
        rating: rating,
        comment: comment,
      });

      if (response && response.success) {
        // Mettre à jour le lieu noté
        setRatedVenueIds((prev) => (prev.includes(targetVenueId) ? prev : [...prev, targetVenueId]));
        showSuccess(language === 'fr' ? 'Merci pour votre avis !' : 'Thank you for your review!');
        setTimeout(() => setRatingVenueModal({ visible: false, venueId: null, name: null }), 1500);
      } else {
        showError(response?.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
      }
    } catch (error) {
      console.error('Erreur notation Lieu:', error);
      showError(error.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRateBooker = async ({ rating, comment }) => {
    if (!user?.token || !bookerId) return;
    setLoading(true);
    try {
      const response = await api.rateBooker({
        token: user.token,
        bookerId,
        eventId,
        rating,
        comment,
      });
      if (response && response.success) {
        setRatedBooker(true);
        showSuccess(language === 'fr' ? 'Merci pour votre avis !' : 'Thank you for your review!');
        setTimeout(() => setRatingBookerModal(false), 1500);
      } else {
        showError(response?.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
      }
    } catch (error) {
      showError(error.message || (language === 'fr' ? 'Erreur lors de l\'enregistrement.' : 'Error saving rating.'));
    } finally {
      setLoading(false);
    }
  };

  // TEMPORAIRE: Permettre de noter même si l'événement n'est pas passé (pour les tests)
  // if (!isEventPast()) {
  //   return (
  //     <View style={styles.container}>
  //       <StatusBar style="light" />
  //       <View style={styles.header}>
  //         <TouchableOpacity style={styles.backButton} onPress={goBack}>
  //           <Text style={styles.backButtonText}>← {language === 'fr' ? 'Retour' : 'Back'}</Text>
  //         </TouchableOpacity>
  //       </View>
  //       <View style={styles.errorContainer}>
  //         <Text style={styles.errorText}>
  //           {language === 'fr'
  //             ? 'Vous ne pouvez noter qu\'après la date de l\'événement.'
  //             : 'You can only rate after the event date.'}
  //         </Text>
  //       </View>
  //     </View>
  //   );
  // }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={goBack}>
          <Text style={styles.backButtonText}>← {language === 'fr' ? 'Retour' : 'Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {language === 'fr' ? 'Noter l\'événement' : 'Rate Event'}
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.eventCard}>
          <Text style={styles.eventTitle}>{eventTitle}</Text>
          <Text style={styles.eventDate}>
            {eventDate ? new Date(eventDate).toLocaleDateString() : ''}
          </Text>
        </View>

        {/* Section Noter les DJs */}
        {djIds && djIds.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {language === 'fr' ? 'Noter les DJs' : 'Rate DJs'}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {language === 'fr'
                ? 'Donnez votre avis sur les performances des DJs'
                : 'Share your opinion on the DJs\' performances'}
            </Text>
            {djIds.map((djId) => {
              const djName = djNames[djId] || `DJ ${djId.slice(0, 8)}`;
              const isRated = ratedDjIds.includes(djId);
              return (
                <View
                  key={djId}
                  style={[styles.rateButton, isRated && styles.rateButtonRated]}
                >
                  <Text style={[styles.rateButtonText, isRated && styles.rateButtonTextRated]}>
                    {isRated ? '✓ ' : ''}{isRated ? (language === 'fr' ? 'Noté' : 'Rated') : (language === 'fr' ? 'Noter' : 'Rate')} {djName}
                  </Text>
                  {!isRated && (
                    <TouchableOpacity
                      onPress={() => {
                        setRatingDjModal({ visible: true, djUserId: djId, djName });
                      }}
                    >
                      <Text style={styles.rateButtonArrow}>→</Text>
                    </TouchableOpacity>
                  )}
                  {isRated && <Text style={styles.rateButtonCheck}>✓</Text>}
                </View>
              );
            })}
          </View>
        )}

        {/* Section Noter le(s) lieu(x) */}
        {venuesToRate.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {language === 'fr'
                ? venuesToRate.length > 1 ? 'Noter les lieux' : 'Noter le lieu'
                : venuesToRate.length > 1 ? 'Rate venues' : 'Rate Venue'}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {language === 'fr'
                ? 'Donnez votre avis sur le lieu de l\'événement'
                : 'Share your opinion on the event venue'}
            </Text>
            {venuesToRate.map((v) => {
              const isRated = ratedVenueIds.includes(v.venueId);
              const label = v.name || (language === 'fr' ? 'le lieu' : 'venue');
              return (
                <View key={v.venueId} style={[styles.rateButton, isRated && styles.rateButtonRated]}>
                  <Text style={[styles.rateButtonText, isRated && styles.rateButtonTextRated]}>
                    {isRated ? '✓ ' : ''}
                    {isRated ? (language === 'fr' ? 'Noté' : 'Rated') : (language === 'fr' ? 'Noter' : 'Rate')} {label}
                  </Text>
                  {!isRated && (
                    <TouchableOpacity
                      onPress={() => setRatingVenueModal({ visible: true, venueId: v.venueId, name: v.name })}
                    >
                      <Text style={styles.rateButtonArrow}>→</Text>
                    </TouchableOpacity>
                  )}
                  {isRated && <Text style={styles.rateButtonCheck}>✓</Text>}
                </View>
              );
            })}
          </View>
        )}

        {bookerId ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {language === 'fr' ? 'Noter l\'organisateur' : 'Rate the organizer'}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {language === 'fr'
                ? 'Donnez votre avis sur l\'organisation de la soirée'
                : 'Share your opinion on how the night was organized'}
            </Text>
            <View style={[styles.rateButton, ratedBooker && styles.rateButtonRated]}>
              <Text style={[styles.rateButtonText, ratedBooker && styles.rateButtonTextRated]}>
                {ratedBooker ? '✓ ' : ''}
                {ratedBooker
                  ? (language === 'fr' ? 'Noté' : 'Rated')
                  : (language === 'fr' ? 'Noter' : 'Rate')}{' '}
                {bookerName || (language === 'fr' ? 'l\'organisateur' : 'the organizer')}
              </Text>
              {!ratedBooker ? (
                <TouchableOpacity onPress={() => setRatingBookerModal(true)}>
                  <Text style={styles.rateButtonArrow}>→</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.rateButtonCheck}>✓</Text>
              )}
            </View>
          </View>
        ) : null}

        {(!djIds || djIds.length === 0) && venuesToRate.length === 0 && !bookerId && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {language === 'fr'
                ? 'Aucun élément à noter pour cet événement.'
                : 'Nothing to rate for this event.'}
            </Text>
          </View>
        )        }
      </ScrollView>

      {/* Toast pour les notifications */}
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />

      {/* Modal pour noter un DJ */}
      <RatingModal
        visible={ratingDjModal.visible}
        onClose={() => setRatingDjModal({ visible: false, djUserId: null, djName: null })}
        onSubmit={handleRateDj}
        title={language === 'fr' ? `Noter ${ratingDjModal.djName || 'le DJ'}` : `Rate ${ratingDjModal.djName || 'DJ'}`}
        loading={loading}
      />

      {/* Modal pour noter un lieu */}
      <RatingModal
        visible={ratingBookerModal}
        onClose={() => setRatingBookerModal(false)}
        onSubmit={handleRateBooker}
        title={
          language === 'fr'
            ? `Noter ${bookerName || 'l\'organisateur'}`
            : `Rate ${bookerName || 'the organizer'}`
        }
        loading={loading}
      />

      <RatingModal
        visible={ratingVenueModal.visible}
        onClose={() => setRatingVenueModal({ visible: false, venueId: null, name: null })}
        onSubmit={handleRateVenue}
        title={
          language === 'fr'
            ? `Noter ${ratingVenueModal.name || 'le lieu'}`
            : `Rate ${ratingVenueModal.name || 'venue'}`
        }
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(77,163,255,0.2)',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  eventCard: {
    backgroundColor: '#1a1a1f',
    borderWidth: 1,
    borderColor: 'rgba(77,163,255,0.3)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  eventTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  eventDate: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginBottom: 16,
  },
  rateButton: {
    backgroundColor: '#1a1a1f',
    borderWidth: 1,
    borderColor: 'rgba(77,163,255,0.3)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rateButtonRated: {
    backgroundColor: '#1a2a1a',
    borderColor: 'rgba(76,175,80,0.5)',
    opacity: 0.8,
  },
  rateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  rateButtonTextRated: {
    color: 'rgba(255,255,255,0.7)',
  },
  rateButtonArrow: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  rateButtonCheck: {
    color: '#4caf50',
    fontSize: 24,
    fontWeight: '700',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    textAlign: 'center',
  },
});

