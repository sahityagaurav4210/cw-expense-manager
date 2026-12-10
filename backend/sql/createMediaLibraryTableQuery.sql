CREATE TABLE IF NOT EXISTS "public"."media_library" (
  "id" SERIAL PRIMARY KEY,
  "uploaded_by" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE,
  "title" VARCHAR(120) NOT NULL,
  "description" VARCHAR(250),
  "media_type" VARCHAR(20) NOT NULL,
  "original_name" VARCHAR(255) NOT NULL,
  "stored_name" VARCHAR(255) NOT NULL UNIQUE,
  "mime_type" VARCHAR(120) NOT NULL,
  "file_ext" VARCHAR(15) NOT NULL,
  "file_size" INTEGER NOT NULL,
  "visibility" VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
  "is_deleted" BOOLEAN NOT NULL DEFAULT false,
  "deleted_at" TIMESTAMP WITH TIME ZONE,
  "deleted_by" INTEGER REFERENCES "public"."users"("id") ON DELETE SET NULL,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_media_library_active"
  ON "public"."media_library" ("is_deleted", "visibility", "media_type", "created_at" DESC);
