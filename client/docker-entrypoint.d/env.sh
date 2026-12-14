#!/bin/sh
set -e
printf 'window.__env__ = { VITE_APP_SERVER: "%s" };\n' "${VITE_APP_SERVER:-}" > /usr/share/nginx/html/env-config.js
