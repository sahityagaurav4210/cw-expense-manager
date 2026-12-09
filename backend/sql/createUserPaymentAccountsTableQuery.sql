CREATE TABLE IF NOT EXISTS "public"."user_payment_accounts" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE,
  "bank_name" VARCHAR(100) NOT NULL,
  "account_number" TEXT NOT NULL,
  "type" VARCHAR(30) NOT NULL CHECK ("type" IN ('bank_account', 'credit_prepaid_card', 'debit_card')),
  "is_deleted" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "public"."user_payment_accounts"
  ALTER COLUMN "account_number" TYPE TEXT;

ALTER TABLE "public"."user_payment_accounts"
  DROP CONSTRAINT IF EXISTS "user_payment_accounts_type_check";

ALTER TABLE "public"."user_payment_accounts"
  ADD CONSTRAINT "user_payment_accounts_type_check"
  CHECK ("type" IN ('bank_account', 'credit_prepaid_card', 'debit_card'));
