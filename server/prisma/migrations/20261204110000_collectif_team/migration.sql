-- CreateTable
CREATE TABLE "CollectifTeamMember" (
    "id" TEXT NOT NULL,
    "bookerId" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "djId" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectifTeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CollectifTeamMember_bookerId_group_idx" ON "CollectifTeamMember"("bookerId", "group");

-- AddForeignKey
ALTER TABLE "CollectifTeamMember" ADD CONSTRAINT "CollectifTeamMember_bookerId_fkey" FOREIGN KEY ("bookerId") REFERENCES "UserBooker"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectifTeamMember" ADD CONSTRAINT "CollectifTeamMember_djId_fkey" FOREIGN KEY ("djId") REFERENCES "UserDj"("id") ON DELETE SET NULL ON UPDATE CASCADE;
