/* NEXUS AI service worker v1.3.0 */
"use strict";
const CACHE_PREFIX = "nexus-lab-";
const CACHE_NAME = `${CACHE_PREFIX}v1.3.0`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./api/openapi.yaml",
  "./assets/nexus-icon.svg",
  "./app.js",
  "./pwa.js",
  "./src/core/storage.js",
  "./src/core/backup.js",
  "./src/core/logger.js",
  "./src/core/error-monitor.js",
  "./src/core/diagnostics.js",
  "./src/core/service-client.js",
  "./src/modules/calculator.js",
  "./src/modules/simulator.js",
  "./src/modules/records.js",
  "./src/modules/test-runner.js",
  "./src/modules/task-manager.js",
  "./src/core/diagnostic-report.js"
];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put("./index.html", response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request)) || (await caches.match("./index.html")) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});