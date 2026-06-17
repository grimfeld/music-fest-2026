# Context

Domain glossary for the music-fest-2026 map app. Glossary only — no implementation details.

## Venue

A fixed physical place on the map (bar, square, club). Rendered as exactly one map marker with one popup. May host multiple Sets across the night. Carries an address and a link.

## Set

One act performing at one Venue during one time interval (e.g. "DJ X, 22:00–23:30"). Carries a genre and an act name, plus a start time and end time. A Venue holds zero or more Sets, nested inside its popup. Genre lives on the Set, not the Venue, because a Venue's lineup can span genres across the night.

## Mode

The single control for time filtering. Has two values:

- **All** — every Venue shown; every Set shown normally in popups.
- **From now** — a Venue is shown on the map only if it has at least one Set that has not finished (`end > now`). In a shown Venue's popup, all Sets are listed, but past Sets (`end ≤ now`) are greyed out.

## Past Set

A Set whose end time is at or before the current time (`end ≤ now`). Greyed out in popups; never causes a Venue to appear in "From now" mode.

## Live-now Venue

A Venue with at least one Set currently running (`start ≤ now < end`). Its marker is tinted distinctly so you can see what is playing this second.

## Upcoming-only Venue

A Venue with no live Set but at least one Set that has not started yet (`start > now`). Its marker carries a different tint from a Live-now Venue.

## Now

The current time used by all time logic. Defaults to the real device clock; overridable via the `?now=<ISO datetime>` URL parameter for testing outside the festival window.
