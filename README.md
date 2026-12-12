# Good Grounds

A desktop and mobile field guide to specialty coffee. Browse a curated café directory and map for Portland, New York, and San Francisco, then save places you want to visit. Café entries link to the business, so you can check current hours and offerings before a trip.

## Run on desktop

Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then run from this repository:

```sh
uv run --locked app.py
```

This creates a project-local, ignored virtual environment using the committed [uv.lock](uv.lock). Python 3.11+ is required; there are no third-party runtime packages, JS build step, accounts, or map API keys.

The launcher opens a standalone app window in a supported Chromium browser if available, otherwise a tab in your default browser. It serves the guide at **http://127.0.0.1:8765/**. Keep the terminal running while using the local app; press Ctrl+C to stop the server. For a launcher icon, use your browser's **Install** action if offered.

To start just the server, or choose another port:

```sh
uv run --locked app.py --no-open
uv run --locked app.py --no-open --port 8780
```

Saved places are stored in the browser profile on this device, not synced to an account. Use the same address and port when you return.

## Use on a phone

For a quick preview on the same trusted Wi-Fi network:

```sh
uv run --locked app.py --lan --no-open
```

On your phone, open `http://<your-computer-LAN-IP>:8765/`. The default launcher only listens on your computer; `--lan` explicitly enables network access.

**For installation and offline use on mobile, use HTTPS.** Refresh the offline release and serve the contents of [public/](public/) on any HTTPS static host:

```sh
uv run --locked app.py --prepare-static
```

Open the HTTPS address in Safari on iOS (**Share → Add to Home Screen**) or Chrome on Android (**Install app** or **Add to Home screen**). Ordinary LAN HTTP is suitable for preview but is not a secure context for a service worker or device location.

## Offline and updates

After a complete online load and service-worker installation, the app shell, directory, local maps, images, and fonts packaged in [public/](public/) are cached together. Outbound links, including café websites and directions, still need a connection. This is a curated guide, not a live source of hours, availability, or nationwide search results.

The [launcher](app.py) refreshes [the offline inventory](public/precache.js) on startup. After editing the frontend or directory, rerun `--prepare-static` **before distributing the static files**, and close other app windows so the browser can activate the new release. The app can also be served from a subdirectory; keep its files together.

## Verify locally

Start the server, open the guide, switch cities, select a map marker, and save a café. Reload to check that the saved place persists. In a browser with service-worker support, wait for the worker to become active, switch the network to offline in Developer Tools, then reload. The directory and maps should still be usable.
