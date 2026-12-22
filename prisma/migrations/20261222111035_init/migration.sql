-- CreateTable
CREATE TABLE "Category" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subcategory" (
    "id" INTEGER NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,

    CONSTRAINT "Subcategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Period" (
    "id" INTEGER NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,

    CONSTRAINT "Period_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" INTEGER NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Metropolis" (
    "id" INTEGER NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,

    CONSTRAINT "Metropolis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Monument" (
    "id" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "titleEl" TEXT NOT NULL,
    "titleSq" TEXT NOT NULL,
    "textEl" TEXT NOT NULL,
    "textSq" TEXT NOT NULL,
    "isIntro" BOOLEAN NOT NULL DEFAULT false,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "coordPrecision" TEXT,
    "subcategoryId" INTEGER NOT NULL,
    "periodId" INTEGER,
    "locationId" INTEGER,
    "metropolisId" INTEGER,

    CONSTRAINT "Monument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" INTEGER NOT NULL,
    "monumentId" INTEGER NOT NULL,
    "file" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "captionEl" TEXT NOT NULL,
    "captionSq" TEXT NOT NULL,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Monument_slug_key" ON "Monument"("slug");

-- CreateIndex
CREATE INDEX "Monument_subcategoryId_idx" ON "Monument"("subcategoryId");

-- CreateIndex
CREATE INDEX "Photo_monumentId_idx" ON "Photo"("monumentId");

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Monument" ADD CONSTRAINT "Monument_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Monument" ADD CONSTRAINT "Monument_periodId_fkey" FOREIGN KEY ("periodId") REFERENCES "Period"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Monument" ADD CONSTRAINT "Monument_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Monument" ADD CONSTRAINT "Monument_metropolisId_fkey" FOREIGN KEY ("metropolisId") REFERENCES "Metropolis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_monumentId_fkey" FOREIGN KEY ("monumentId") REFERENCES "Monument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
