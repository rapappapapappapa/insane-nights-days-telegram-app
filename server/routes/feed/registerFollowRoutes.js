/**
 * Abonnements DJ / Booker / Lieu et profil booker public.
 */
const prisma = require('../../lib/prisma');
const { teamInclude, groupTeam } = require('../../utils/collectifTeam');

module.exports = function registerFollowRoutes(app, deps) {
  const { authenticateToken } = deps;

app.post('/api/follow/dj/:djId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { djId } = req.params;

    const dj = await prisma.userDj.findUnique({ where: { id: djId } });
    if (!dj) {
      return res.status(404).json({ success: false, message: 'Profil DJ non trouvé.' });
    }

    const existing = await prisma.followDj.findUnique({
      where: { followerId_djId: { followerId, djId } },
    });
    if (existing) {
      return res.json({ success: true, following: true, message: 'Déjà abonné.' });
    }

    await prisma.followDj.create({
      data: { followerId, djId },
    });

    res.status(201).json({ success: true, following: true, message: 'Abonnement ajouté.' });
  } catch (error) {
    console.error('Erreur follow DJ:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Ne plus suivre un profil DJ
app.delete('/api/follow/dj/:djId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { djId } = req.params;

    await prisma.followDj.deleteMany({
      where: { followerId, djId },
    });

    res.json({ success: true, following: false, message: 'Abonnement retiré.' });
  } catch (error) {
    console.error('Erreur unfollow DJ:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/**
 * Récupérer le profil public d'un Booker (sans authentification)
 * @route GET /api/booker/:bookerId/public
 */
app.get('/api/booker/:bookerId/public', async (req, res) => {
  try {
    const { bookerId } = req.params;
    const booker = await prisma.userBooker.findUnique({
      where: { id: bookerId },
      include: {
        _count: {
          select: { feedPosts: true, followers: true },
        },
      },
    });
    if (!booker) {
      return res.status(404).json({ success: false, message: 'Profil Booker non trouvé.' });
    }
    const isCollectif = String(booker.bookerType || '').toLowerCase() === 'collectif';
    const now = new Date();
    const eventSelect = {
      id: true,
      title: true,
      date: true,
      time: true,
      location: true,
      genre: true,
      image: true,
      price: true,
      venue: { select: { venueName: true, city: true } },
    };
    const activeMember = { bookerId, status: 'ACTIVE', OR: [{ validUntil: null }, { validUntil: { gt: now } }] };
    const [eventsCount, upcomingEvents, pastEvents, followingCounts, membersCount, teamRows, mediaPosts, galleryRows] = await Promise.all([
      prisma.event.count({ where: { bookerId, publishedOnFeed: true } }),
      prisma.event.findMany({
        where: { bookerId, publishedOnFeed: true, status: { not: 'FINISHED' } },
        orderBy: { date: 'asc' },
        take: 12,
        select: eventSelect,
      }),
      prisma.event.findMany({
        where: { bookerId, publishedOnFeed: true, status: 'FINISHED' },
        orderBy: { date: 'desc' },
        take: 12,
        select: eventSelect,
      }),
      Promise.all([
        prisma.followDj.count({ where: { followerId: booker.userId } }),
        prisma.followBooker.count({ where: { followerId: booker.userId } }),
        prisma.followVenue.count({ where: { followerId: booker.userId } }),
      ]),
      isCollectif ? prisma.collectifMembership.count({ where: activeMember }) : Promise.resolve(null),
      isCollectif
        ? prisma.collectifTeamMember.findMany({ where: { bookerId }, include: teamInclude })
        : Promise.resolve([]),
      prisma.feedPost.findMany({
        where: { bookerId, imageUrl: { not: null }, originalPostId: null },
        orderBy: { createdAt: 'desc' },
        take: 24,
        select: { id: true, imageUrl: true, createdAt: true },
      }),
      isCollectif
        ? prisma.collectifMembership.findMany({
            where: { ...activeMember, showOnProfile: true },
            orderBy: { createdAt: 'asc' },
            take: 60,
            select: { community: { select: { id: true, pseudo: true, profileImage: true } } },
          })
        : Promise.resolve([]),
    ]);
    const getRequestBaseUrl = () => {
      const publicUrl = process.env.PUBLIC_URL;
      if (publicUrl) return publicUrl.replace(/\/$/, '');
      const host = req.get('host');
      const forwardedProto = req.get('x-forwarded-proto');
      const proto = forwardedProto || (host && host.includes('trycloudflare.com') ? 'https' : req.protocol);
      return host ? `${proto}://${host}` : '';
    };
    const baseUrl = getRequestBaseUrl();
    const normalizeImageUrl = (url) => {
      if (!url) return null;
      if (url.startsWith('/uploads/')) return `${baseUrl}${url}`;
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      return url;
    };
    const ratingRows = await prisma.bookerRating.findMany({
      where: { bookerId },
      orderBy: { createdAt: 'desc' },
      take: 12,
      select: { id: true, rating: true, comment: true, createdAt: true, raterId: true },
    });
    const raterIds = [...new Set(ratingRows.map((r) => r.raterId))];
    const raters = raterIds.length
      ? await prisma.user.findMany({
          where: { id: { in: raterIds } },
          select: {
            id: true,
            username: true,
            communities: { select: { pseudo: true }, take: 1 },
            djs: { select: { artistName: true }, take: 1 },
            venues: { select: { venueName: true }, take: 1 },
          },
        })
      : [];
    const raterName = new Map(
      raters.map((u) => [
        u.id,
        u.communities?.[0]?.pseudo || u.djs?.[0]?.artistName || u.venues?.[0]?.venueName || u.username || 'Membre',
      ]),
    );
    res.json({
      success: true,
      booker: {
        id: booker.id,
        userId: booker.userId,
        pseudo: booker.pseudo,
        nom: booker.nom,
        prenom: booker.prenom,
        name: booker.pseudo?.trim() || `${booker.nom} ${booker.prenom}`,
        bookerType: booker.bookerType,
        profileImage: normalizeImageUrl(booker.profileImage),
        bannerImage: normalizeImageUrl(booker.bannerImage),
        city: booker.city,
        country: booker.country,
        bio: booker.bio,
        website: booker.website,
        instagram: booker.instagram,
        createdAt: booker.createdAt,
        eventsCount,
        postsCount: booker._count.feedPosts,
        followersCount: booker._count.followers,
        followingCount: followingCounts.reduce((a, b) => a + b, 0),
        averageRatingGlobal: booker.averageRatingGlobal,
        ratingsCount: (booker.totalRatingsCommunity || 0) + (booker.totalRatingsDj || 0) + (booker.totalRatingsVenue || 0),
        ratings: ratingRows.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt,
          authorName: raterName.get(r.raterId) || 'Membre',
        })),
        membersCount,
        team: isCollectif ? groupTeam(teamRows, normalizeImageUrl) : null,
        memberGallery: galleryRows.map(({ community: c }) => ({
          communityId: c.id,
          pseudo: c.pseudo || 'Membre',
          profileImage: normalizeImageUrl(c.profileImage),
        })),
        media: mediaPosts.map((m) => ({ id: m.id, imageUrl: normalizeImageUrl(m.imageUrl), createdAt: m.createdAt })),
        upcomingEvents: upcomingEvents.map((e) => ({ ...e, image: normalizeImageUrl(e.image) })),
        pastEvents: pastEvents.map((e) => ({ ...e, image: normalizeImageUrl(e.image) })),
      },
    });
  } catch (error) {
    console.error('Erreur profil Booker public:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/** Organisateurs / collectifs publics (accueil communauté) */
app.get('/api/bookers/public', async (req, res) => {
  try {
    const { bookerType } = req.query;
    const baseUrl = (() => {
      const publicUrl = process.env.PUBLIC_URL;
      if (publicUrl) return publicUrl.replace(/\/$/, '');
      const host = req.get('host');
      const forwardedProto = req.get('x-forwarded-proto');
      const proto = forwardedProto || (host && host.includes('trycloudflare.com') ? 'https' : req.protocol);
      return `${proto}://${host}`.replace(/\/$/, '');
    })();
    const normalize = (url) => {
      if (!url) return null;
      if (url.startsWith('/uploads/')) return `${baseUrl}${url}`;
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      return url;
    };

    const where = bookerType ? { bookerType: { equals: String(bookerType), mode: 'insensitive' } } : {};
    const bookers = await prisma.userBooker.findMany({
      where,
      orderBy: { pseudo: 'asc' },
      take: parseInt(req.query.limit, 10) || 50,
    });

    res.json({
      success: true,
      bookers: bookers.map((b) => ({
        id: b.id,
        userId: b.userId,
        pseudo: b.pseudo,
        name: b.pseudo?.trim() || `${b.nom || ''} ${b.prenom || ''}`.trim(),
        bookerType: b.bookerType,
        profileImage: normalize(b.profileImage),
      })),
    });
  } catch (error) {
    console.error('Erreur bookers publics:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Suivre un profil Booker (UserBooker.id)
app.post('/api/follow/booker/:bookerId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { bookerId } = req.params;

    const booker = await prisma.userBooker.findUnique({ where: { id: bookerId } });
    if (!booker) {
      return res.status(404).json({ success: false, message: 'Profil Booker non trouvé.' });
    }

    const existing = await prisma.followBooker.findUnique({
      where: { followerId_bookerId: { followerId, bookerId } },
    });
    if (existing) {
      return res.json({ success: true, following: true, message: 'Déjà abonné.' });
    }

    await prisma.followBooker.create({
      data: { followerId, bookerId },
    });

    res.status(201).json({ success: true, following: true, message: 'Abonnement ajouté.' });
  } catch (error) {
    console.error('Erreur follow Booker:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Ne plus suivre un profil Booker
app.delete('/api/follow/booker/:bookerId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { bookerId } = req.params;

    await prisma.followBooker.deleteMany({
      where: { followerId, bookerId },
    });

    res.json({ success: true, following: false, message: 'Abonnement retiré.' });
  } catch (error) {
    console.error('Erreur unfollow Booker:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Suivre un profil Lieu (UserVenue.id)
app.post('/api/follow/venue/:venueId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { venueId } = req.params;

    const venue = await prisma.userVenue.findUnique({ where: { id: venueId } });
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Profil lieu non trouvé.' });
    }

    const existing = await prisma.followVenue.findUnique({
      where: { followerId_venueId: { followerId, venueId } },
    });
    if (existing) {
      return res.json({ success: true, following: true, message: 'Déjà abonné.' });
    }

    await prisma.followVenue.create({
      data: { followerId, venueId },
    });

    res.status(201).json({ success: true, following: true, message: 'Abonnement ajouté.' });
  } catch (error) {
    console.error('Erreur follow Lieu:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Ne plus suivre un profil Lieu
app.delete('/api/follow/venue/:venueId', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { venueId } = req.params;

    await prisma.followVenue.deleteMany({
      where: { followerId, venueId },
    });

    res.json({ success: true, following: false, message: 'Abonnement retiré.' });
  } catch (error) {
    console.error('Erreur unfollow Lieu:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/**
 * Profil lieu public (sans auth)
 * @route GET /api/venue/:venueId/public
 */
app.get('/api/venue/:venueId/public', async (req, res) => {
  try {
    const { venueId } = req.params;
    const venue = await prisma.userVenue.findUnique({
      where: { id: venueId },
      include: {
        _count: { select: { feedPosts: true, followers: true } },
      },
    });
    if (!venue) {
      return res.status(404).json({ success: false, message: 'Profil lieu non trouvé.' });
    }

    const getRequestBaseUrl = () => {
      const publicUrl = process.env.PUBLIC_URL;
      if (publicUrl) return publicUrl.replace(/\/$/, '');
      const host = req.get('host');
      const forwardedProto = req.get('x-forwarded-proto');
      const proto = forwardedProto || (host && host.includes('trycloudflare.com') ? 'https' : req.protocol);
      return host ? `${proto}://${host}` : '';
    };
    const baseUrl = getRequestBaseUrl();
    const normalizeImageUrl = (url) => {
      if (!url) return null;
      if (url.startsWith('/uploads/')) return `${baseUrl}${url}`;
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      return url;
    };

    res.json({
      success: true,
      venue: {
        id: venue.id,
        userId: venue.userId,
        venueName: venue.venueName,
        address: venue.address,
        city: venue.city,
        profileImage: normalizeImageUrl(venue.profileImage),
        bannerImage: normalizeImageUrl(venue.bannerImage),
        averageRatingGlobal: venue.averageRatingGlobal,
        maxCapacity: venue.maxCapacity ?? null,
        postsCount: venue._count.feedPosts,
        followersCount: venue._count.followers,
      },
    });
  } catch (error) {
    console.error('Erreur profil lieu public:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Vérifier si l'utilisateur suit un profil (djId, bookerId ou venueId en query)
app.get('/api/follow/status', authenticateToken, async (req, res) => {
  try {
    const followerId = req.user.id;
    const { djId, bookerId, venueId } = req.query;

    if (djId) {
      const follow = await prisma.followDj.findUnique({
        where: { followerId_djId: { followerId, djId } },
      });
      return res.json({ success: true, following: !!follow });
    }
    if (bookerId) {
      const follow = await prisma.followBooker.findUnique({
        where: { followerId_bookerId: { followerId, bookerId } },
      });
      return res.json({ success: true, following: !!follow });
    }
    if (venueId) {
      const follow = await prisma.followVenue.findUnique({
        where: { followerId_venueId: { followerId, venueId } },
      });
      return res.json({ success: true, following: !!follow });
    }

    return res.status(400).json({ success: false, message: 'djId, bookerId ou venueId requis.' });
  } catch (error) {
    console.error('Erreur follow status:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/**
 * Feed Abonnements : posts + événements des profils suivis (DJ, Booker ou Lieu)
 * @route GET /api/feed/following
 */
};
