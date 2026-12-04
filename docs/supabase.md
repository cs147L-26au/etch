# Supabase: setup and testing

Etch stores accounts, seeds, flowers and photos in Supabase. This page is for the team. Graders only need the `.env` file and the README.

## How the pieces fit

- **Database:** Postgres tables from `supabase/migrations/`. The names follow [data-model.md](data-model.md).
- **Auth:** email + password, or guest. A guest is a Supabase "anonymous user": a real user ID with no email and no password. Etch sends no email, so "Confirm email" must be off.
- **Storage:** the private bucket `flower-photos`. Paths: `{user_id}/{flower_id}/{artwork|inspo}.jpg`. The app shows photos with signed URLs that work for one hour.
- **Row-level security (RLS):** every table has policies, so a user reads and writes only their own rows and photo folder. That is why the publishable key is safe in the app.

## Keys

| Variable | Where it is used | Safe in the app? |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | app and script | yes |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) | app | yes, RLS protects the data |
| `SUPABASE_SECRET_KEY` (`sb_secret_...`) | `npm run demo:reset` only | **no**: it skips RLS |
| `DEMO_ACCOUNT_EMAIL`, `DEMO_ACCOUNT_PASSWORD` | `npm run demo:reset` | not in the app |

Expo copies every `EXPO_PUBLIC_` variable into the app bundle. Never give the secret key that prefix. Never commit `.env`. Share it with teammates privately. The Canvas upload only needs the app values and the demo login.

## One-time project setup

1. Create the project in the team's Supabase organization (free tier).
2. Authentication > Sign In / Providers: turn on **Allow anonymous sign-ins**. In the Email provider, turn off **Confirm email**.
3. Project Settings > API Keys: copy the URL, the publishable key and the secret key into `.env` (start from `.env.example`). Pick a demo email and password.
4. Create the tables:

   ```sh
   npx --yes supabase@3.2.0 login
   npx supabase@3.2.0 link --project-ref <your-project-ref>
   npm run db:push
   ```

   `db push` runs every migration in `supabase/migrations/` that the project does not have yet. To change the schema, add a new migration file (`npx supabase@3.2.0 migration new <name>`). Do not edit a migration that already ran.

5. Deploy the `place-name` Edge Function, which names the place where a flower is planted ("Lake Lagunita"):

   ```sh
   npx supabase@3.2.0 functions deploy place-name
   ```

   It needs no extra secrets: Supabase gives every function the project URL and secret key. Deploy it again after you change `supabase/functions/place-name/`. Without it, the app still works and keeps the phone's own place name.

6. Fill the demo account: `npm run demo:reset`.

## Change password

**Settings > Change password** (signed in, not a guest): the current password, then a new one. No email. There is no "Forgot password?" yet; to unlock someone, set a new password for them in the dashboard (Authentication > Users).

## The two test flows

**New user, every time.** On the welcome screen, tap "Create an account" and use any unused address, for example `you+test1@stanford.edu`. No email is sent. You see the tour and an empty app. To start over, open Settings > "Start over as a new user" (development builds only). It deletes the account, its flowers and its photos, then opens the welcome screen, so you can use the address again. (The welcome screen no longer offers guest accounts; existing guest accounts still work.)

**Account with data.** Log in with the demo email and password. It has 13 days of seed packets and 12 flowers around San Francisco: the older ones bloomed, this week's are growing. The whole team shares this account. Run `npm run demo:reset` to put it back to the known state (dates move with today).

## Cleanup

Logging out of a guest account deletes it, because nobody can log back in to it. If guests pile up anyway (for example after reinstalling the app), delete old ones in the SQL editor:

```sql
delete from auth.users where is_anonymous is true and created_at < now() - interval '30 days';
```

Their photos stay in storage. Delete the matching folders in Storage > `flower-photos`.

## Limits to know

- Supabase limits anonymous sign-ins to 30 per hour per IP address. A whole class on one Wi-Fi network shares one IP address. Raise the limit under Authentication > Rate Limits if needed.
- Free projects pause after a week with no activity. Restore it in the dashboard.
