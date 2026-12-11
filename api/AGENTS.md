# Smarf API

Laravel 9 JSON API for Smarf: users, boards, categories, and heroes. Sign-in is Discord-only: the UI sends the code Discord gives it to `POST /api/auth/discord`, which trades it through Socialite (stateless) for the Discord profile, finds or creates the user by `discord_id`, and returns a Sanctum personal access token (30 days, `config/sanctum.php`). The UI sends it as a bearer token.

## Commands

```bash
valet php --site=smarf artisan serve --host=0.0.0.0 --port=13001   # or `make start:api` from the root
valet php --site=smarf artisan migrate
valet php --site=smarf artisan smarf:hero --pretty # print OpenDota hero list for a migration
valet php --site=smarf artisan dev:session [username] # print a sign-in token (local only)
valet php --site=smarf vendor/bin/phpunit
```

PHP 8.1 is pinned in `.valetrc`. Valet only reads it for a linked site, so pass `--site=smarf` (`make install:api` links `api/` as `smarf`). The database is the root `compose.yaml` (127.0.0.1:3308, root/root).

Discord sign-in needs `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` in `.env`, from an app at https://discord.com/developers/applications whose OAuth2 redirects list the UI's `/login/discord` (`http://mbp.boga-parore.ts.net:13000/login/discord` locally).

## Signing in without Discord

Agents and scripts can't complete Discord's sign-in. Use `dev:session` instead.

- It prints a Sanctum token for a user, found by Discord username.
- An unknown username (default `dev`) becomes a demo user with two boards.
- An existing user is signed in as-is and never changed.
- Each run revokes that user's earlier `dev:session` tokens.
- It only runs when `APP_ENV=local`.

Use the token:

- curl: `curl -H "Authorization: Bearer $(valet php --site=smarf artisan dev:session)" …`
- Browser: on the UI's address (port 13000), not the API's, run this and reload:
  `document.cookie = 'smarf-oauth-token=' + encodeURIComponent(token) + '; path=/'`

Do not add a login route.

## Structure

```
app/Http/Controllers/   Admin, Auth (me), DiscordAuth, Boards, Categories, Heroes
app/Http/Middleware/    UserIsAdmin (admin), UserOwnsBoard (board.own), UserOwnsCategory (category.own)
app/Models/             User, Board, Category, Hero (Board/Category use the Uuid trait)
app/Console/Commands/   smarf:hero, dev:session
database/migrations/    schema; hero rows are inserted by migrations, not seeders
routes/api.php          all endpoints
```

## Best practices

- Put every board/category route behind `auth:api` and the matching ownership middleware. Two exceptions, for public boards: `GET boards/{board}` has no auth middleware (the owner, or anyone when `is_public`; others get a 404), and `POST boards/{board}/duplicate` is `auth:api` only (the owner, or anyone signed in when it's public). Both check in `BoardsController`.
- Admin routes (`admin/*`) sit behind `auth:api` and `admin`: `User::ADMIN_EMAIL` only, others get a 404.
- Boards are found by `slug` in routes (`Board::getRouteKeyName()`), not their uuid: six case-sensitive characters from `Board::SLUG_ALPHABET`, set when a board is created. The uuid stays the key that categories point at.
- Change the hero list with a new migration (use `smarf:hero` to generate it). Don't edit old migrations.
- Validate in the controller with `$request->validate()` and return models or resources, not hand-built arrays.
- Write a feature test for any new or changed endpoint.
