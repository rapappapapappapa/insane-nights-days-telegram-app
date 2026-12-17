/**
 * Liste / détail événements publics + groupes (délégation userController).
 */
const prisma = require('../lib/prisma');
const { parseTicketTiersFromDb, enrichTiersWithSold, minTierPriceEUR } = require('../utils/ticketTiers');
const { publishedOnFeedEventWhere, canViewEvent } = require('../utils/publicEventDiscovery');
const { attachUserIfAuthenticated } = require('../middleware/auth');
const { itineraryInclude, serializeItinerary } = require('../utils/eventItinerary');
const { eventStatusAt } = require('../utils/eventSchedule');

module.exports = function registerEventPublicRoutes(app, deps) {
  const { authenticateToken, userController } = deps;

// Fonction pour mettre à jour automatiquement les statuts des événements
const updateEventStatuses = async function updateEventStatuses() {
  try {
    const now = new Date();
    // Les événements terminés depuis plus de 3 jours ne bougent plus ; les plus récents peuvent
    // revenir à venir si l’organisateur a changé la date ou l’heure.
    const events = await prisma.event.findMany({
      where: {
        OR: [
          { status: { not: 'FINISHED' } },
          { date: { gte: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) } },
        ],
      },
      select: { id: true, date: true, time: true, durationHours: true, status: true },
    });
    const idsByStatus = { UPCOMING: [], ONGOING: [], FINISHED: [] };
    for (const event of events) {
      const status = eventStatusAt(event, now);
      if (status && status !== event.status) idsByStatus[status].push(event.id);
    }
    for (const [status, ids] of Object.entries(idsByStatus)) {
      if (ids.length) await prisma.event.updateMany({ where: { id: { in: ids } }, data: { status } });
    }
  } catch (error) {
    console.error('Erreur mise à jour statuts événements:', error);
  }
}

app.get('/api/events', async (req, res) => {
  try {
    const dbEvents = await prisma.event.findMany({
      where: publishedOnFeedEventWhere(),
      include: {
        venue: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
        eventDjs: {
          include: {
            // djId pointe vers User.id, donc on inclut le User
            // et on récupérera le UserDj séparément
          },
        },
        eventVenues: itineraryInclude,
      },
      orderBy: {
        date: 'asc',
      },
    });

    // Récupérer tous les UserDj pour les DJs des événements
    const allDjIds = [...new Set(dbEvents.flatMap(e => e.eventDjs.map(ed => ed.djId)))];
    const userDjs = await prisma.userDj.findMany({
      where: { userId: { in: allDjIds } },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
    const djMap = new Map(userDjs.map(udj => [udj.userId, udj]));

    // Formater les événements pour correspondre au format attendu par le frontend
    const formattedEvents = dbEvents.map((event) => {
      const rawTiers = parseTicketTiersFromDb(event.ticketTiers);
      const hasMultipleTicketPrices = Array.isArray(rawTiers) && rawTiers.length > 1;
      // Prix « dès X € » : priorité aux tarifs en vente (phases), repli sur tous les paliers
      const minPrice = hasMultipleTicketPrices
        ? minTierPriceEUR(rawTiers, { onlyOnSale: true }) ?? minTierPriceEUR(rawTiers)
        : null;
      const displayPrice = minPrice != null ? minPrice : event.price;

      return {
        id: event.id,
        title: event.title,
        date: event.date.toISOString().split('T')[0],
        time: event.time,
        location: event.location,
        price: displayPrice,
        hasMultipleTicketPrices,
        capacity: event.capacity,
        sold: event.sold,
        genre: event.genre,
        image: event.image,
        description: event.description,
        status: event.status || 'UPCOMING',
        djs: event.eventDjs.map((ed) => {
          const userDj = djMap.get(ed.djId);
          return userDj?.artistName || userDj?.user?.username || `DJ ${ed.djId.slice(0, 8)}`;
        }),
        djIds: event.eventDjs.map((ed) => ed.djId),
        venueId: event.venueId,
        venueName: event.venue?.venueName,
        venues: serializeItinerary(event.eventVenues),
      };
    });

    res.json({ success: true, events: formattedEvents });
  } catch (error) {
    console.error('Erreur récupération événements:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Groupes d'événements (amis qui vont ensemble) - AVANT /api/events/:eventId
app.post('/api/events/:eventId/groups', authenticateToken, userController.createEventGroup);
app.get('/api/events/:eventId/groups', authenticateToken, userController.getEventGroups);
app.post('/api/events/:eventId/groups/:groupId/invite', authenticateToken, userController.inviteToEventGroup);
app.put('/api/event-groups/:groupId/respond', authenticateToken, userController.respondToEventGroupInvitation);

// « Intéressé » (cœur) : alimente l'agenda communauté.
app.post('/api/events/:eventId/interest', authenticateToken, async (req, res) => {
  try {
    const event = await prisma.event.findUnique({ where: { id: req.params.eventId }, select: { id: true } });
    if (!event) return res.status(404).json({ success: false, message: 'Événement non trouvé' });
    await prisma.eventInterest.upsert({
      where: { userId_eventId: { userId: req.user.id, eventId: event.id } },
      create: { userId: req.user.id, eventId: event.id },
      update: {},
    });
    res.json({ success: true, interested: true });
  } catch (error) {
    console.error('Erreur intérêt événement:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

app.delete('/api/events/:eventId/interest', authenticateToken, async (req, res) => {
  try {
    await prisma.eventInterest.deleteMany({ where: { userId: req.user.id, eventId: req.params.eventId } });
    res.json({ success: true, interested: false });
  } catch (error) {
    console.error('Erreur retrait intérêt événement:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/** Agenda communauté : événements avec billet (participant) et marqués intéressé. */
app.get('/api/user/me/agenda', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const eventSelect = {
      id: true,
      title: true,
      date: true,
      time: true,
      location: true,
      image: true,
      status: true,
      genre: true,
      venue: { select: { venueName: true, address: true, city: true } },
      eventVenues: itineraryInclude,
    };
    const [tickets, interests] = await Promise.all([
      prisma.ticket.findMany({
        where: { userId, status: { in: ['valid', 'used', 'on_resale'] } },
        select: { eventId: true, event: { select: eventSelect } },
      }),
      prisma.eventInterest.findMany({
        where: { userId },
        select: { eventId: true, event: { select: eventSelect } },
      }),
    ]);
    const format = (event) => ({
      id: event.id,
      title: event.title,
      date: event.date.toISOString().split('T')[0],
      time: event.time,
      location: event.location,
      image: event.image,
      status: event.status || 'UPCOMING',
      genre: event.genre,
      venueName: event.venue?.venueName ?? null,
      address: event.venue?.address ?? null,
      city: event.venue?.city ?? null,
      venues: serializeItinerary(event.eventVenues),
    });
    const participating = new Map();
    tickets.forEach((t) => {
      if (t.event && !participating.has(t.eventId)) participating.set(t.eventId, format(t.event));
    });
    const interested = interests
      .filter((i) => i.event && !participating.has(i.eventId))
      .map((i) => format(i.event));
    const byDate = (a, b) => String(a.date).localeCompare(String(b.date));
    res.json({
      success: true,
      participating: [...participating.values()].sort(byDate),
      interested: interested.sort(byDate),
    });
  } catch (error) {
    console.error('Erreur agenda:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

app.get('/api/events/:eventId', attachUserIfAuthenticated, async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: req.params.eventId },
      include: {
        venue: true,
        booker: { select: { id: true, userId: true, pseudo: true, companyName: true, nom: true, prenom: true } },
        eventDjs: true,
        eventVenues: itineraryInclude,
      },
    });

    if (!event) {
      return res.status(404).json({ success: false, message: 'Événement non trouvé' });
    }

    // Tant que l'orga n'a pas publié, l'événement n'est visible que par ses parties prenantes.
    if (!(await canViewEvent(prisma, event, req.user))) {
      return res.status(404).json({ success: false, message: 'Événement non trouvé' });
    }

    const activeEventDjs = (event.eventDjs || []).filter((ed) => ed.status === 'ACCEPTED' || ed.status === 'PENDING');
    const activeEventVenues = (event.eventVenues || []).filter((ev) => ev.status === 'ACCEPTED' || ev.status === 'PENDING');
    const activeVenue = activeEventVenues[0] || null;

    const djIds = activeEventDjs.map((ed) => ed.djId);
    const userDjs = djIds.length > 0 ? await prisma.userDj.findMany({
      where: { userId: { in: djIds } },
      select: { userId: true, id: true, artistName: true },
    }) : [];
    const djMap = new Map(userDjs.map((udj) => [udj.userId, udj]));

    const rawTiers = parseTicketTiersFromDb(event.ticketTiers);
    let ticketTiers = null;
    let hasMultipleTicketPrices = false;
    if (rawTiers && rawTiers.length > 0) {
      ticketTiers = await enrichTiersWithSold(event.id, prisma, rawTiers);
      hasMultipleTicketPrices = rawTiers.length > 1;
    }

    const formattedEvent = {
      id: event.id,
      title: event.title,
      date: event.date.toISOString().split('T')[0],
      time: event.time,
      durationHours: event.durationHours ?? null,
      location: event.location,
      price: event.price,
      ticketTiers,
      hasMultipleTicketPrices,
      capacity: event.capacity,
      sold: event.sold,
      genre: event.genre,
      image: event.image,
      description: event.description,
      status: event.status || 'UPCOMING',
      djs: activeEventDjs.map((ed) => {
        const userDj = djMap.get(ed.djId);
        const artistName = userDj?.artistName || `DJ ${ed.djId.slice(0, 8)}`;
        return {
          userId: ed.djId,
          djId: userDj?.id,
          artistName,
          slotStart: ed.slotStart ?? null,
          slotEnd: ed.slotEnd ?? null,
          venueId: ed.venueId ?? null,
          sets: Array.isArray(ed.sets) ? ed.sets : null,
        };
      }),
      djIds: activeEventDjs.map((ed) => ed.djId),
      booker: event.booker ? {
        id: event.booker.id,
        userId: event.booker.userId,
        name: event.booker.companyName || event.booker.pseudo?.trim() || `${event.booker.prenom || ''} ${event.booker.nom || ''}`.trim() || 'Organisateur',
      } : null,
      venue: activeVenue?.venue ? {
        id: activeVenue.venue.id,
        venueName: activeVenue.venue.venueName,
      } : (event.venue ? { id: event.venue.id, venueName: event.venue.venueName } : null),
      venueId: activeVenue?.venueId ?? event.venueId,
      venueName: activeVenue?.venue?.venueName ?? event.venue?.venueName,
      venues: serializeItinerary(event.eventVenues),
      interested: req.user?.id
        ? Boolean(
            await prisma.eventInterest.findUnique({
              where: { userId_eventId: { userId: req.user.id, eventId: event.id } },
              select: { id: true },
            })
          )
        : false,
    };

    res.json({ success: true, event: formattedEvent });
  } catch (error) {
    console.error('Erreur récupération événement:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});
  return { updateEventStatuses };
};
