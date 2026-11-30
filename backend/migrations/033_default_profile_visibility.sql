-- Apply the defaults to new accounts and preserve saved privacy settings.
ALTER TABLE users
  ALTER COLUMN profile_public SET DEFAULT true,
  ALTER COLUMN profile_sharing SET DEFAULT true,
  ALTER COLUMN public_statistics SET DEFAULT true,
  ALTER COLUMN public_cefr SET DEFAULT true,
  ALTER COLUMN public_bio SET DEFAULT true,
  ALTER COLUMN public_social_links SET DEFAULT true;
