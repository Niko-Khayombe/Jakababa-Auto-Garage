-- Preserve all gallery records while clarifying the meaning of the image flag.
ALTER TABLE "GalleryItem" RENAME COLUMN "isDemo" TO "isStockImage";
