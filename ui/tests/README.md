# Native UI regression tests

Run `bun run build` from the repository root, serve the repository with a local
HTTP server (for example `python3 -m http.server 8000`), and open
`http://localhost:8000/ui/tests/audit.html` in a browser. The page reports each
scenario and sets `#results[data-status]` to `passed` or `failed` when complete.

The suite uses the built framework and UI packages, real native events, focus
and DOM nodes. It covers generated IDs, tab navigation and disabled tabs,
dropdown lifecycle, command filtering, table identity and chart values. The
core test suite also simulates unavailable `crypto.randomUUID` independently
of browser security context.

No runtime or test-runner dependencies are required. The browser suite is
separate from `bun test` (which runs the core and DOM-double tests).
