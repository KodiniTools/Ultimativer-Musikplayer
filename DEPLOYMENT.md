# Deployment – Ultimativer Musikplayer

Die App ist ein statischer Astro-Build (Landingpage + Vue-Island für den Player).
Es läuft kein Backend.

| | |
|---|---|
| Live-URL | `https://kodinitools.com/ultimativer-musikplayer/` |
| Server-Ordner | `/var/www/kodinitools.com/ultimativer-musikplayer` |
| Build-Ordner | `dist/ultimativer-musikplayer/` |
| Deploy-Skript | `deploy.sh` (einziges Deploy-Skript) |
| nginx-Konfiguration | `nginx.conf` |

> Der frühere Pfad `/ultimativermusikplayer/` (ohne Bindestrich) wird nur noch
> per 301 auf `/ultimativer-musikplayer/` umgeleitet. Nichts mehr dorthin deployen
> und nicht mehr darauf verlinken.

## Deployen

Voraussetzungen: Node.js/npm, `ssh` und idealerweise `rsync`.
Unter Windows `deploy.sh` in **Git Bash** oder **WSL** ausführen.

```bash
# Vom Entwicklungsrechner (Build lokal, Übertragung per SSH)
./deploy.sh

# Direkt auf dem Server (Repo liegt dort)
./deploy.sh --local

# Anderer Server oder Zielordner
SERVER="root@example.com" REMOTE_PATH="/pfad" ./deploy.sh
```

Das Skript führt `npm run build` aus und synchronisiert `dist/ultimativer-musikplayer/`
mit `rsync --delete` in den Server-Ordner. Ohne `rsync` wird der Ordner geleert und
per `scp`/`cp` neu befüllt.

## nginx

Der Inhalt von `nginx.conf` gehört in den `server { … }`-Block von `kodinitools.com`.
Er enthält:

- die 301-Weiterleitung vom alten Pfad `/ultimativermusikplayer` auf den neuen,
- einen Cache-Block für die fingerprinted Assets unter `/_astro/`,
- die Embed-Location `/ultimativer-musikplayer/embed/` ohne SSI, die per
  `Content-Security-Policy: frame-ancestors *` auf jeder Domain eingebettet werden darf,
- die Haupt-Location mit SSI (Navigation, Footer, Cookie-Banner) und Clickjacking-Schutz
  (`X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`).

**Wichtig zu Headern:** `add_header` in einer `location` ersetzt alle `add_header` aus dem
`server { … }`-Block, es wird nichts geerbt. Setzt der Server-Block oder ein `include`
(z. B. `security-headers.conf`) per `more_set_headers` ein globales `X-Frame-Options`, muss es
für `/embed/` mit `more_clear_headers X-Frame-Options;` entfernt werden. Gleiches gilt bei
`add_header_inherit merge;` (ab nginx 1.29.3).

Im Server-Block darf **kein** alter Block `location /ultimativermusikplayer { alias … }`
mehr stehen. Er würde mit der Weiterleitung kollidieren.

```bash
nginx -t && systemctl reload nginx
```

## Einbetten (iframe)

Die Embed-Ansicht ist derselbe Player ohne Navigation, Footer und Cookie-Banner von
kodinitools.com. Oben links führt „Auf KodiniTools öffnen“ (neuer Tab) zur Landingpage.
Snippet für Nutzer:

```html
<iframe
  src="https://kodinitools.com/ultimativer-musikplayer/embed/"
  title="Ultimativer Musikplayer – KodiniTools"
  width="100%"
  height="820"
  style="border: 0; border-radius: 12px; max-width: 1280px"
  allow="autoplay; fullscreen"
  loading="lazy"
></iframe>
```

Optionen per Query: `?theme=dark` oder `?theme=light`, `?lang=en` (kombinierbar,
z. B. `embed/?theme=dark&lang=en`). Auf Mobilgeräten (< 480 px) reicht `height="760"`.

```bash
# Embed-Route: frame-ancestors *, kein X-Frame-Options
curl -sI https://kodinitools.com/ultimativer-musikplayer/embed/ | grep -iE 'x-frame|content-security'
# App-Seite: weiterhin SAMEORIGIN
curl -sI https://kodinitools.com/ultimativer-musikplayer/app/ | grep -iE 'x-frame|content-security'
```

## Prüfen

```bash
# Neue URL muss 200 liefern
curl -sI https://kodinitools.com/ultimativer-musikplayer/ | head -1

# Alte URL: genau ein 301 auf den neuen Pfad, danach 200
curl -sIL --max-redirs 10 https://kodinitools.com/ultimativermusikplayer/ | grep -iE "^HTTP|^location"

# Sitemap
curl -s https://kodinitools.com/ultimativer-musikplayer/sitemap.xml
```

Wenn die Weiterleitung korrekt funktioniert, kann ein alter Ordner
`/var/www/kodinitools.com/ultimativermusikplayer` auf dem Server gelöscht werden.
nginx liefert daraus ohnehin nichts mehr aus.
