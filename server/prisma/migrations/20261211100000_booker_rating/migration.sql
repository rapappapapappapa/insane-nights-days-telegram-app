-- AlterTable
ALTER TABLE "UserBooker" ADD COLUMN "averageRatingCommunity" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "averageRatingVenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "averageRatingDj" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "averageRatingGlobal" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "totalRatingsCommunity" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalRatingsVenue" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "totalRatingsDj" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "BookerRating" (
    "id" TEXT NOT NULL,
    "bookerId" TEXT NOT NULL,
    "raterId" TEXT NOT NULL,
    "raterType" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "comment" TEXT,
    "eventId" TEXT NOT NULL,
    "ticketId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BookerRating_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BookerRating_bookerId_idx" ON "BookerRating"("bookerId");
CREATE INDEX "BookerRating_raterId_idx" ON "BookerRating"("raterId");
CREATE INDEX "BookerRating_eventId_idx" ON "BookerRating"("eventId");
CREATE UNIQUE INDEX "BookerRating_bookerId_raterId_eventId_key" ON "BookerRating"("bookerId", "raterId", "eventId");

-- AddForeignKey
ALTER TABLE "BookerRating" ADD CONSTRAINT "BookerRating_bookerId_fkey" FOREIGN KEY ("bookerId") REFERENCES "UserBooker"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BookerRating" ADD CONSTRAINT "BookerRating_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "BookerRating" ADD CONSTRAINT "BookerRating_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE SET NULL ON UPDATE CASCADE;
