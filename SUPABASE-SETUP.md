# TalentBridgeLK local team setup

Keep existing working .env files. For a new clone, create Client/.env with the team's trusted Supabase project origin and publishable key. Replace the placeholders.

```dotenv
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

A legacy VITE_SUPABASE_ANON_KEY is also supported and takes precedence in the client. Use only one client key variable. Never put a service role or secret key in Client/.env.

In Server/.env keep MONGO_URI and your existing server-only settings. STUDY_SUPABASE_URL and STUDY_PUBLIC_KEY are optional overrides. A different project origin stops startup. Use an explicit matching server origin for custom domains. Client/.env should contain literal values without shell interpolation. Only use a trusted checkout and verify the project origin before signing in. The local server container mounts Client read-only to read its .env. No credentials are copied to tracked files.

From the repository root run:

```powershell
docker compose up -d --build --force-recreate
docker compose logs --tail=30 server
```

Look for "[study] Supabase configuration loaded." This checks configuration, not live credentials. Verify student login and Roadmap. After editing .env recreate both services. Never commit .env files. For a standalone API deployment supply both STUDY variables directly.
