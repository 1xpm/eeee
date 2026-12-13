# LARPO ER:LC Discord Bot — clean Railway package

IMPORTANT: Upload the CONTENTS of this folder to the root of your GitHub repository. `package.json` and `src/` must be visible at the repository top level. Do not upload this folder as an extra nested folder. In Railway, keep Root Directory empty (`/`).

## Railway variables

Required:
- `DISCORD_TOKEN` — Discord bot token
- `CLIENT_ID` — Discord Application ID
- `GUILD_ID` — Discord server ID
- `ERLC_SERVER_KEY` — ER:LC private server API key

Optional:
- `LOG_CHANNEL_ID` — text channel ID for join/kill log posting
- `POLL_INTERVAL_SECONDS` — polling interval, minimum 30 seconds
- `PORT` — Railway supplies this automatically

No database is required by this starter. Keep all tokens private.

## Deploy
1. Extract ZIP.
2. Upload the files inside `LARPO-ERLC-Railway-Clean` to the GitHub repository root.
3. Connect that repository to a Railway service.
4. Leave Root Directory empty.
5. Add variables above.
6. Start command: `npm start` (or leave blank for auto-detection).
7. Deploy.

## Command registration
On successful Discord login the bot automatically registers guild commands. Railway logs should show:
`SLASH_COMMANDS_REGISTERED count=11 guild=...`
If registration fails, inspect `SLASH_COMMAND_REGISTRATION_FAILED` and the Discord error.

## Commands
`/ping`, `/server`, `/players`, `/queue`, `/staff-online`, `/vehicles`, `/plate`, `/duty on`, `/duty off`, `/quota`, `/ssu`, `/ticket-panel`.

## Included / not yet included
Included: automatic slash registration, ER:LC status/player/queue/staff/vehicle/plate lookups, in-memory duty timers, SSU buttons, ticket panel placeholder, optional join/kill log polling, health endpoint.
Not yet included: persistent duty quotas, live SSU tally, ticket channel workflows, applications, staff promotions/infractions, moderation suite, remote in-game commands, analytics dashboard. Duty timers reset on bot restart.

## Check locally
Node 22+: `npm install`, `npm run check`, `npm start`.

The source is syntax-checked; live Discord registration and ER:LC API calls require your own valid credentials.
