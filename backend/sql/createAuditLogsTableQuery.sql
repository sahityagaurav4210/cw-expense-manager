CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INTEGER REFERENCES "public"."users"("id") ON DELETE SET NULL,
  "email" VARCHAR(100),
  "action" VARCHAR(80) NOT NULL,
  "category" VARCHAR(40) NOT NULL DEFAULT 'AUTH',
  "status" VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
  "ip_address" VARCHAR(64),
  "user_agent" VARCHAR(500),
  "device" VARCHAR(100),
  "details" JSONB,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_audit_logs_user_id_created_at"
  ON "public"."audit_logs" ("user_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "idx_audit_logs_action"
  ON "public"."audit_logs" ("action");
