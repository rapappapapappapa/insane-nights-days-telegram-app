-- Photo des membres du bureau, des bénévoles et des DJs hors NOX.
ALTER TABLE "CollectifTeamMember" ADD COLUMN "profileImage" TEXT;

-- Une notification peut ne concerner qu’un profil (VENUE, BOOKER, DJ). NULL = tous les profils.
ALTER TABLE "AppNotification" ADD COLUMN "profileType" TEXT;
