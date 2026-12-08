ALTER TABLE users
    ADD COLUMN IF NOT EXISTS firebase_uid VARCHAR(128) DEFAULT NULL AFTER email_address,
    ADD COLUMN IF NOT EXISTS avatar VARCHAR(2048) DEFAULT NULL AFTER firebase_uid,
    ADD UNIQUE INDEX IF NOT EXISTS uq_users_firebase_uid (firebase_uid);
