# Rescue 1122 — Smart Emergency Response (starter)

A responsive React + Vite PWA prototype with IndexedDB local alert storage.

## Requirements
- Node.js LTS (install from https://nodejs.org/)
- VS Code

## Run on your computer
1. Extract this ZIP.
2. Open the extracted `Rescue1122` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the Local URL printed by Vite (usually http://localhost:5173).

## Build
```bash
npm run build
npm run preview
```

## Test offline
1. Open the app once while online.
2. In Chrome DevTools → Application → Service Workers, verify the service worker is active.
3. Use DevTools Network → Offline, or install the PWA on a supported phone and test airplane mode.
4. Trigger SOS. The alert is stored in IndexedDB on that device.
5. Restore connectivity. This starter keeps the alert locally because no server API is configured yet.

## Important current limitations
- This is a university prototype, not an official Rescue 1122 dispatch service.
- SOS creates a local alert record and local audible/vibration feedback. It does NOT contact real emergency services.
- GPS requires permission and a secure context (HTTPS or localhost).
- Offline caching is a starter cache strategy. For production, use a Workbox-generated precache of the full Vite build.
- API sync is not implemented until an API endpoint is supplied.
- Bluetooth button only demonstrates device discovery/selection where Web Bluetooth is supported. It does not send an ESP32 siren command yet.
- SMS sending requires a native Android integration, SIM/device permission, and user/OS approval. A browser PWA cannot silently send SMS.
- For reliable Android hardware access, wrap the app with Capacitor and implement native Bluetooth/SMS plugins.
- Do not use this prototype as a replacement for calling the official emergency number.

## Suggested next steps
1. Add a secure backend API (Node/Express) for multi-device alert delivery and admin dashboard.
2. Add Capacitor Android project.
3. Build ESP32 firmware and agree on a Bluetooth GATT service/characteristic protocol.
4. Add authenticated responder/admin roles, audit logs, privacy controls and production security.
