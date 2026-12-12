# Online play setup (Supabase, free tier): about 5 minutes

## Fastest way: one command
1. Sign up free at https://supabase.com ("Continue with GitHub").
2. Make a personal access token at https://supabase.com/dashboard/account/tokens.
3. Run `python3 tools/golive.py` and paste the token when asked.

The script creates the project, installs `schema.sql`, turns on anonymous sign-ins, writes `js/net/config.js`, plays a real test duel and pushes the update to the live site. The steps below do the same thing by hand.

The Duel Arena (1v1 vs classmates) and the class leaderboard need a free Supabase project.
Everything else in ODE Quest works offline without it. One person (e.g. the class rep) sets this up once.

## 1. Create the project
1. Go to https://supabase.com → **Start your project** → sign in (GitHub or email).
2. **New project**: any name (e.g. `ode-quest`), set a database password (save it somewhere), pick the region
   closest to Ghana (e.g. *West EU (London)* or *Central EU (Frankfurt)*), Free plan → **Create**.

## 2. Create the tables and functions
1. Left menu → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this folder, copy **all** of it, paste, press **Run**.
   You should see "Success. No rows returned". (Safe to run again later.)

## 3. Turn on anonymous sign-ins
Players don't need emails or passwords: each device gets an anonymous account automatically.
Left menu → **Authentication** → **Sign In / Providers** → enable **Allow anonymous sign-ins** → **Save**.

## 4. Connect the game
Left menu → **Project Settings** → **API** (or **API Keys**). Copy:
- **Project URL**: `https://xxxxxxxx.supabase.co`
- the **anon public** key (`eyJ…`) or the new **publishable** key (`sb_publishable_…`)

⚠️ Never use the `service_role` / `sb_secret_…` key in the game: the game refuses it.

Then either:
- **For your whole class (recommended):** put both values in `js/net/config.js` before sharing the game, or
- **On one device:** open the game → **Duel Arena** → **⚙️ Online setup** → paste → **Save & connect**.

## 5. Play
Duel Arena → fill in your **player card** (name + an optional class code such as `MATH251-B`, so the
leaderboard can show just your class) → **Create & get a code** → read the 5-letter code to a classmate →
they press **Join**. Both get the same 5 questions with a 60-second clock each; right answers score
100 points + up to 50 for speed, and equal points are decided by total time.

## How it's built (for the curious)
- The browser never touches the tables directly: Row Level Security is ON with no policies, and all reads
  and writes go through the `SECURITY DEFINER` functions in `schema.sql`, which check the player's identity
  and clamp every value (e.g. a score can never exceed 150 per answered question).
- Live duel updates use light polling (every 2 s), which copes better with patchy mobile data than websockets.
- `tools/mocksupa.py` is a local stand-in for Supabase with the same rules, used by `npm test` and
  `tools/selftest.sh`, so everything can be tested without an internet connection.

## Troubleshooting
| Message in the game | Fix |
|---|---|
| *Anonymous sign-ins are disabled* | Step 3 |
| *The database is not set up yet* | Step 2 (run the whole `schema.sql`) |
| *The Supabase key was rejected* | Re-copy the anon/publishable key (step 4) |
| *No connection to the game server* | Check the Project URL and your internet |
| Free projects pause after 1 week with no use | Supabase dashboard → **Restore project** |

## Explorer accounts (email + passcode, cloud save)

Guests keep playing exactly as before. Accounts add a cloud save, so a student's progress follows them to any device.
One-time setup in the Supabase dashboard (about 10 minutes):

1. **Database:** SQL Editor → New query → paste all of `supabase/accounts.sql` → **Run** (after `schema.sql`; safe to re-run).
2. **Email sign-in:** Authentication → Sign In / Providers → **Email**: enabled. Set **Minimum password length** to **8**
   (the game asks for 8). Keep **Allow anonymous sign-ins** on: guests and duels use it.
3. **Links back to the game:** Authentication → URL Configuration → **Site URL**:
   `https://epaphrastabila-pixel.github.io/ode-quest/`, and add the same address (plus `http://localhost:8251/**` if you play
   locally with `./play.sh`) under **Redirect URLs**. Reset and confirmation emails open the game at that address.
4. **Emails that reach students:** Supabase's built-in email sender is meant for testing. It is heavily rate-limited, and on
   current projects it only delivers to members of your Supabase team. For students to receive confirmation and reset
   emails, connect your own sender: Authentication → Emails → **SMTP Settings** (a free Brevo or Resend account works).
   - With SMTP set up: keep **Confirm email** on (recommended).
   - Without SMTP: turn **Confirm email** off so students can sign up and play immediately. Password-reset emails will
     not reach them until SMTP is set up.

What the game does with accounts:
- Progress is merged, never overwritten: signing in on a device that already has progress keeps the best of both
  (higher stars, further flashcard reviews, the larger XP total, earliest badge dates).
- A guest's leaderboard entry and duel record move into their new account (`claim_player`).
- "Keep me logged in" off: the session ends when the browser closes, and that device's copy of the progress is removed
  the next time the game starts (it is safe in the cloud).
- Signing out saves to the cloud first, then removes the progress from the device.
- Error messages never reveal whether an email has an account.

Tests: `npm test` runs the whole account flow against `tools/mocksupa.py` (sign-up, sign-in, wrong passcode, reset
link, cloud save, guest hand-over, email confirmation). The self-test never contacts the real project.
