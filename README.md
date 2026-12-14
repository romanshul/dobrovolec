# fatherson.com.ua — «Доброволець. Шлях воїна Володимира Дев’яна»

Memorial landing page with an in-page reader for the father's book. React 19 + Vite 8 + TypeScript, static build served by Nginx in Docker.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest + Testing Library
npm run build      # type-check + production build into dist/
```

## Edit content

All text lives in `src/content/` and the media in `public/media/`:

- `chapters.ts`: the 10 chapters, the fellow soldiers' words, the values. Wrap a phrase in `[[...]]` to highlight it.
- `media.ts`: the photo and video strip and the awards.
- `site.ts`: name, dates, book metadata.

To hold something back until the family agrees, add `published: false` to a voice or frame. It stays in the data but is not shown.

## Run locally in Docker

```bash
docker compose up -d --build   # http://127.0.0.1:8081 (local testing only)
```

## Deploy (shared stack on the server)

On the server the site is the `fatherson` service of the parent `docker-compose.yml`, behind the shared edge Nginx that handles HTTPS. The ready-made pieces are in `deploy/`:

- `compose-snippet.yml`: the service, plus the lines to add to the edge `nginx` service.
- `edge/fatherson.com.ua.http.conf`: port 80, for the Let's Encrypt check and the redirect to HTTPS.
- `edge/fatherson.com.ua.conf`: HTTPS. Mount it only after the certificate exists.

```bash
DEPLOY_HOST=user@server STACK_DIR=/path/to/stack ./deploy.sh
```

This rebuilds only `fatherson`; the other sites keep running.

## Permanent links

| Link | Use |
|------|-----|
| `https://fatherson.com.ua/qr` | Encoded in the printed QR code (`public/qr/`). Redirects to `/?src=qr` |
| `https://fatherson.com.ua/book.pdf` | Redirects to the current web PDF |

## Folders

- `drafts/`: design prototypes A–G. Not deployed.
- `public/book/dobrovolets.pdf`: web-optimised book (4.8 MB, linearised). The print original is not part of the site.
