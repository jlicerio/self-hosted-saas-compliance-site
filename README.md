# Compliance Research Site Deployment Guide

This static website presents our compiled self-hosted compliance research and evaluation matrix. It is designed to be easily deployed on **Coolify** using the provided Dockerfile.

## Deployment Details

*   **Platform:** Coolify
*   **Build Source:** Dockerfile (contained in this directory)
*   **Internal Port:** `80` (Standard HTTP)
*   **Deployable Folder:** `/home/selfsim/self-hosted-saas/site`

## Tailscale Proxy Configuration

The application is intended to be securely exposed through our existing Tailscale proxy:

*   **URL:** `http://selfsim.tailfceaca.ts.net/compliance` (or the corresponding path-prefix proxy configured on the Tailscale control node).
*   **Path Routing:** The proxy will route any path-prefixed requests matching `/compliance/*` directly to this container's exposed port `80`.
*   **Security Note:** All assets (JS, CSS) use relative paths (`styles.css`, `app.js`, `data.js`), ensuring that the site runs flawlessly behind any path-prefix proxy out-of-the-box.
