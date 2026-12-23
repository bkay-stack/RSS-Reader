# Frontpage

Your personal front page for tech content. Frontpage collects articles from blogs and news sites through their RSS and Atom feeds, and puts them in one calm reading dashboard.

**[Open the live site](https://rss-readders.netlify.app)** and choose **Try as Guest** to look around without an account.

[![CI](https://github.com/bkay-stack/RSS-Reader/actions/workflows/ci.yml/badge.svg)](https://github.com/bkay-stack/RSS-Reader/actions/workflows/ci.yml)

![The Frontpage landing page, with buttons to get started or try the app as a guest](docs/landing-page.png)

## Why it exists

Keeping up with tech means checking dozens of blogs, newsletters and release notes. Frontpage brings them together. You pick the topics and sources, and the newest articles come to you in date order, with no ads and no ranking algorithm.

It comes with 19 sources in five topics: Frontend, Design, Backend & DevOps, General Tech, and AI & ML.

## What you can do

- **Read one feed.** See the newest articles from every source you follow, as a list, or as cards or compact rows on larger screens. Open one topic or source to read only that.
- **Catch up quickly.** The Digest shows up to four articles per topic from the last 24 hours or 7 days.
- **Choose your sources.** Follow or unfollow single sources in Discover, or whole topics in Settings.
- **Add your own.** Paste the address of any feed or blog in Discover, or import an OPML file from another reader. You can export your sources too. This needs an account.
- **Keep track.** Opening an article marks it as read. You can also mark articles by hand, or all at once.
- **Star your favourites.** The star at the top shows how many sources you starred, and its number turns blue when they have new articles. This needs an account.
- **Save for later.** Saved articles stay available even if you unfollow their source. This needs an account.
- **Search.** Find articles by title or summary, with results as you type.
- **See what's new.** While the app is open, it checks your sources every 15, 30 or 60 minutes, and a small button appears when new articles arrive.
- **Try it first.** Guests can sign up later with email or Google and keep the sources they follow. The profile and settings need an account.
- **Read comfortably.** There are light and dark themes, an adjustable text size, optional summaries, optional marking as read while you scroll, a phone layout, and a notice when you go offline.

You can sign up with email, Google or GitHub.

## How it works

1. A scheduled GitHub Actions job downloads every feed. The refresh button does the same for the sources you follow.
2. The parser reads RSS, Atom and RDF, removes HTML from summaries, and only keeps `http` and `https` links.
3. New articles are saved once in a shared Postgres table. Articles already stored are skipped.
4. Your sources, read marks and saved articles are stored separately for you. Database rules (row level security) keep them private.
5. Next.js builds the pages on the server. Clicking an article opens it on the original site.

One broken feed doesn't stop the others. New followers start with up to 10 recent articles, so nobody opens the app to a huge unread count.

## Built with

| Part | Tools |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, next-themes |
| Database and sign-in | Supabase (Postgres, Auth, row level security) |
| Data and forms | TanStack Query, React Hook Form, Zod |
| Feed parsing | fast-xml-parser, DOMPurify |
| Tests | Vitest, Testing Library, Playwright |
| Hosting and automation | Netlify, GitHub Actions, Docker (optional) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.19 or later in the 22 line, and a [Supabase](https://supabase.com) project.

> [!WARNING]
> Use a separate Supabase project for development. The migration, seed, fetch and end-to-end test commands below all change the database they are connected to.

### 1. Get the code

```bash
git clone https://github.com/bkay-stack/RSS-Reader.git
cd RSS-Reader
npm ci
```

### 2. Add your keys

Create a file called `.env.local` in the project folder:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

| Variable | What it's for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | The address of your Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The public key, safe to use in the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Lets the server save articles. It skips every database rule, so keep it secret |
| `RESEND_API_KEY`, `DIGEST_FROM`, `DIGEST_TEST_EMAIL`, `DIGEST_TEST_TO` | Optional. The [daily digest email](#daily-digest-email) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional. The [CAPTCHA](#captcha) |
| `E2E_EMAIL`, `E2E_PASSWORD` | Optional. A test account for the end-to-end tests |

Git ignores `.env` files. Never commit them.

### 3. Create the tables

```bash
npx supabase login
npx supabase link --project-ref your-project-ref
npx supabase db push
```

New Supabase projects [don't give apps access to new tables automatically](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically). Run this once in the Supabase SQL Editor:

```sql
grant usage on schema public to authenticated, service_role;

-- The feed scripts use the service role
grant select, insert, update, delete on all tables in schema public to service_role;

-- Signed-in users and guests; row level security still limits them to their own rows
grant select on feeds, feed_items to authenticated;
grant select, insert, update, delete
  on categories, user_feeds, user_item_state, user_preferences to authenticated;
grant execute on function
  unread_counts(), new_items_count(),
  mark_all_read(boolean, uuid, uuid), search_articles(text, int, int)
  to authenticated;
```

### 4. Set up sign-in

In your Supabase project's Auth settings:

- Turn on **anonymous sign-ins**, which guest mode needs.
- Turn on **manual linking**, so guests can move to a Google account and keep their data.
- Add `http://localhost:3000/**` to the allowed redirect URLs.
- Add Google and GitHub as providers if you want those buttons to work.

### 5. Add the sources and articles

```bash
npx tsx --env-file=.env.local scripts/seed-feeds.ts
npx tsx --env-file=.env.local scripts/fetch-feeds.ts
```

The first command adds the 19 sources. The second downloads their latest articles.

### 6. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Or run it with Docker

After steps 1 to 5, this builds and starts the production version:

```bash
docker compose --env-file .env.local up --build
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build` | Checks types and makes a production build |
| `npm start` | Runs the production build |
| `npm run send-digests` | Sends the daily digest emails that are due |
| `npm run lint` | Checks code style and common mistakes |
| `npm test` | Runs the unit and component tests |
| `npx playwright test` | Runs the end-to-end tests in a real browser |

The unit and component tests don't need a database. The end-to-end tests sign in with `E2E_EMAIL` to the project in `.env.local`, so point it at your development project. They also need a browser, which you install once with `npx playwright install chromium`.

`npm run seed-feeds` and `npm run fetch-feeds` run the same scripts as step 5, but they don't read `.env.local`. They are meant for places where the keys are already set, such as GitHub Actions.

## Project structure

```text
app/          Pages, API routes and sign-in callbacks
components/   Interface, grouped by area (dashboard, auth, onboarding)
lib/          Feed parsing, database access, accounts and validation
data/         The list of sources and topics
scripts/      Add the sources and fetch articles
supabase/     Database migrations
tests/        End-to-end tests
proxy.ts      Redirects signed-out visitors away from private pages
```

## Deployment

The live site runs on Netlify. To host your own copy:

1. Set the three Supabase variables from step 2 on your host. The two `NEXT_PUBLIC_` ones must be there when the app is built.
2. Add your site's address to the Supabase site URL and allowed redirect URLs.
3. Add the same three variables as GitHub Actions secrets, for the checks and the feed job.

Every pull request is linted, tested and built, including the Docker image. The [feed job](.github/workflows/fetch-feeds.yml) is scheduled hourly, but GitHub can delay or skip runs, so new articles may take several hours to appear.

### Daily digest email

The feed job also sends each person who asked for it one email a day, through [Resend](https://resend.com). Without your own domain, Resend only delivers to the address of your Resend account, so the switch in Settings only shows for one test account.

To try it on your computer, add these to `.env.local`, start the app, turn on **Daily digest email** in Settings, then run the command:

```bash
RESEND_API_KEY=your-resend-key
DIGEST_TEST_EMAIL=the-email-you-sign-in-with
DIGEST_TEST_TO=your-resend-account-email # only if it's a different address
```

```bash
npx tsx --env-file=.env.local scripts/send-digests.ts --test
```

To switch it on for everyone, verify your domain in Resend. Then set `DIGEST_FROM`, such as `Frontpage <news@yourdomain.com>`, on your host and as a GitHub Actions secret, and add `RESEND_API_KEY` as a secret too.

### CAPTCHA

Guest accounts are free to make, so a bot could make thousands. To add a check with [Cloudflare Turnstile](https://www.cloudflare.com/application-services/products/turnstile/), in this order:

1. Create a Turnstile widget for your site's address, and for `localhost`.
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` on your host, and deploy.
3. Only then turn on CAPTCHA protection in Supabase, under Auth settings, with the widget's secret key. From then on, Supabase refuses every sign-in without a check.

## Not finished yet

- The daily digest email works, but only for a test account until the site has its own domain. See [Daily digest email](#daily-digest-email).
- Search shows the 20 best matches. There is no "load more" there.
- Guests whose Google login already has an account can switch to it, but the sources they picked as a guest stay behind.
- Guests who sign in with GitHub start with a new account, without the sources they picked as a guest.

## Credits

Frontpage is based on a [Frontend Mentor](https://www.frontendmentor.io) product challenge. Articles belong to their original publishers.
