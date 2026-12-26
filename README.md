NOTE: This whole project was vibe coded and custom made for my media server environment. It may or may not be suitable for yours.

# Seerr-Gate

Hides Seerr behind a "server is full" splash page when the library disk is low on free space.

nginx in the container serves the splash. `gate.sh` watches free space on the library mount and writes a Traefik file-provider router. Below the close threshold, that router sends the Seerr hostnames to this container. At or above the threshold plus a reopen margin, the router matches no real Host and Seerr is in front again. Seerr itself is not modified.

One invalid file in Traefik's watched directory drops the whole file provider, so the gate only ever installs one of two fixed documents.

## Deployment requirements

A proficient operator needs these pieces in place. The exact compose file is an environment choice; the requirements are not.

- Traefik, or an equivalent reverse proxy, already routing the Seerr hostnames to Seerr. Traefik must watch a file-provider directory. The gate writes `seerr-gate.yml` into that directory. The generated router uses a higher priority than the Seerr router when the gate is closed.
- The Traefik file-provider directory mounted read-write at `/traefik`. That directory must already contain `tls.yml`. The gate refuses to start without it.
- The library filesystem mounted read-only at `/data`. `/data` must be a mount point. The gate measures that mount.
- The container reachable from Traefik at the URL in `SEERR_SPLASH_URL`. The process listens on port 80.
- `PRIVATE_HOSTNAME` and `PUBLIC_HOSTNAME`. The closed router matches:
  - `seerr.${PRIVATE_HOSTNAME}`
  - `jellyseerr.${PUBLIC_HOSTNAME}`
  - `seerr.${PUBLIC_HOSTNAME}`
  - `requests.${PUBLIC_HOSTNAME}`
- Optional mode file mounted read-only at `/gate/mode`. The file contains `auto`, `open`, or `closed`. A missing file follows `SEERR_GATE_MODE`. `open` keeps Seerr in front regardless of free space. `closed` keeps the splash in front. `auto` follows disk space.

The image is built from this repository. A release tag is the usual deploy pin. `GET /logo.svg` is the health check.

The container needs permission to write `seerr-gate.yml` into the Traefik directory. It runs as root, matching the nginx image.

## Disk rules

Free space is measured with `stat` on `/data`. The close and reopen lines use binary units (`GiB`, `TiB`) or SI units (`GB`, `TB`).

- In `auto`, the gate closes when free space is below `SEERR_CLOSE_BELOW`.
- It reopens when free space is at least `SEERR_CLOSE_BELOW` plus `SEERR_REOPEN_MARGIN`.
- If the measured pool is smaller than `SEERR_MIN_POOL_BYTES`, or `/data` cannot be measured, `auto` leaves the current router in place.
- An unreadable or unknown mode value is treated as `auto`.

Force a state without filling the disk by writing `open`, `closed`, or `auto` to the mode file. Remove the file to follow `SEERR_GATE_MODE` again. A leftover `open` keeps requests up after the disk fills.

## Splash page

Existing files (`splash.css`, `reel.js`, `logo.svg`, `stuffed-server.png`) are served as themselves. Every other path, including `/` and the Seerr API, returns the splash with HTTP 503 and `Retry-After: 3600`. Responses send `Cache-Control: no-store`.

The page is a static Seerr-styled card: library storage shown as full, and a TMDB backdrop reel. The container needs outbound HTTPS to `image.tmdb.org` and `fonts.googleapis.com` for those assets. The browser loads them; the container does not fetch them.

## Environment

| Variable | Meaning |
| --- | --- |
| `PRIVATE_HOSTNAME` | Internal DNS suffix for the `seerr.` hostname. Required. |
| `PUBLIC_HOSTNAME` | Public DNS suffix for the Seerr hostnames. Required. |
| `SEERR_DATA_PATH` | Mount to measure. Defaults to `/data`. |
| `SEERR_TRAEFIK_DIR` | Traefik file-provider directory. Defaults to `/traefik`. |
| `SEERR_CLOSE_BELOW` | Free-space line that closes requests. Defaults to `1TiB`. |
| `SEERR_REOPEN_MARGIN` | Extra free space required to reopen. Defaults to `50GiB`. |
| `SEERR_MIN_POOL_BYTES` | Smallest pool the gate will trust. Defaults to `10TiB`. `0` disables the check. |
| `SEERR_CHECK_INTERVAL` | Seconds between checks. Defaults to 30. Values below 5 become 5. |
| `SEERR_GATE_MODE` | Mode when `/gate/mode` is absent. Defaults to `auto`. |
| `SEERR_SPLASH_URL` | URL Traefik should send closed traffic to. Defaults to `http://requests-closed:80`. Must be `http://host:port`. |

## Source layout

- `gate.sh` watches free space and writes the Traefik router.
- `nginx.conf` and `default.conf` serve the splash.
- `html/` is the splash page.

## Build

```
docker build -t seerr-gate:v0.1.0 .
```
