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
docker compose up -d --build   # http://127.0.0.1:8081
```

## Deploy

```bash
DEPLOY_HOST=user@server DEPLOY_DIR=/srv/fatherson ./deploy.sh
```

`deploy.sh` runs the tests and build, copies the sources with `rsync`, then rebuilds the container on the server.

The container listens on `127.0.0.1:8081`. The server's reverse proxy terminates HTTPS for `fatherson.com.ua` and forwards requests to it.

## Permanent links

| Link | Use |
|------|-----|
| `https://fatherson.com.ua/qr` | Encoded in the printed QR code (`public/qr/`). Redirects to `/?src=qr` |
| `https://fatherson.com.ua/book.pdf` | Redirects to the current web PDF |

## Folders

- `drafts/`: design prototypes A–G. Not deployed.
- `public/book/dobrovolets.pdf`: web-optimised book (4.8 MB, linearised). The print original is not part of the site.
