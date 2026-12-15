# uftakt

**Alle Events. Eine Wand. Ein Klick zum Event.**

![Poster-Wand auf dem Desktop](docs/bilder/view-desktop-wand.png)

| | |
|---|---|
| **Modul** | STUW1, Fokus Web <!-- TODO: ausgeschriebenen Modulnamen ergänzen --> |
| **Semester** | 3. Semester, Herbstsemester 2026 |
| **Hochschule** | Hochschule Luzern, Digital Ideation |
| **Website** | TODO: Production-URL |
| **Screencast** | TODO: Link (kommentiert, max. 2 Minuten, Full HD) |

### Kurzbeschrieb

uftakt sammelt Konzerte und Clubnächte aus Schweizer Lokalen auf einer endlosen Poster-Wand. Frei herumziehen, nach Stadt oder Genre filtern und mit einem Klick zum Ticket gelangen.

### Team und Rollen

| Name | Rolle |
|---|---|
| Fankhauser Sandro | Frontend, Filter, Account und Login, Dokumentation |
| Martig Jann | Design, Hosting, Scraper |
| Stanisic Luka | Supabase, Scraper, Frontend |

Konzept und Ideenfindung haben wir gemeinsam gemacht.

### Screenshots

| Filter (Querformat) | Infokarte (Querformat) |
|---|---|
| ![Filter nach Genre](docs/bilder/view-desktop-filter.png) | ![Geöffnetes Event](docs/bilder/view-desktop-detail.png) |

| Poster-Wand (Hochformat) | Infokarte (Hochformat) |
|---|---|
| <img src="docs/bilder/view-mobile-wand.png" width="320" alt="Poster-Wand auf dem Handy"> | <img src="docs/bilder/view-mobile-detail.png" width="320" alt="Geöffnetes Event auf dem Handy"> |

Die Screenshots zeigen die App mit erfundenen Events und selbst erzeugten Postern. So sind keine fremden Bilder in der Dokumentation der Views. © 2026 Sandro Fankhauser, Jann Martig, Luka Stanisic.

### Deklaration von geistigem Eigentum

> **TODO (alle drei):** Entwurf lesen, korrigieren und gemeinsam bestätigen.

Wir erklären, dass wir diese Arbeit selbst erstellt haben. Fremde Inhalte, Bibliotheken und Dienste sind unter [Quellen und Hilfsmittel](#5-quellen-und-hilfsmittel) aufgeführt. KI haben wir für Design, Code, Prototypen und Fragen zur Architektur eingesetzt. Auch beim ersten Entwurf dieser Dokumentation hat KI geholfen.

Event-Texte und Event-Bilder in der App gehören den jeweiligen Clubs, Fotografinnen und Fotografen oder Agenturen.

---

## Inhalt

1. [Konzeptions- und Designprozess](#1-konzeptions--und-designprozess)
2. [Resultat: Styleguide und Views](#2-resultat-styleguide-und-views)
3. [Technische Architektur](#3-technische-architektur)
4. [Reflexion](#4-reflexion)
5. [Quellen und Hilfsmittel](#5-quellen-und-hilfsmittel)

---

## 1. Konzeptions- und Designprozess

### Überblick

Wir haben den Prozess zweimal geöffnet und wieder geschlossen. Zuerst suchten wir die Idee und wählten aus vier Konzepten eines aus. Danach suchten wir die Form: Nach dem Feedback vom 5. November stellten wir die Darstellung nochmals ganz infrage.

| Datum | Schritt | Ergebnis |
|---|---|---|
| Anfang Oktober <!-- TODO: Datum prüfen, in der Präsentation steht 01.10. --> | Brainstorming | Vier Konzepte |
| 23.10.2026 | Pitch | Entscheid für EventHub |
| 05.11.2026 | Feedback | «Radikaler und einzigartiger» |
| 11.11.2026 | Zwischenpräsentation | Mischpult als Leitidee |
| 19.11.2026 | Formsuche | CD-Player, Swiping, Posterwand |
| 27.11.2026 | Infinite Canvas | Eventfeld als endlose Fläche |
| 09.12.2026 | Finales Design | Poster-Wand, Design von Jann |
| 11.12.2026 | Abschlusspräsentation | uftakt |

### Die Idee finden

Am Anfang standen vier Konzepte. Wir haben sie nach Aufwand, Datenlage und Reiz verglichen.

| Konzept | Idee |
|---|---|
| Farben der Landschaft | Landschaftsfotos werden nach ihrer Farbe in ein gemeinsames Farbspektrum eingeordnet |
| Tracking Game | Eine Scroll-Story zeigt, welches Profil Tracker von dir anlegen und wie viel Energie das kostet |
| Trendbubble | Trends aus dem Netz als Blasen, deren Grösse die Erwähnungen zeigt |
| **EventHub** | Konzerte und Clubnächte vieler Lokale an einem Ort |

| Farben der Landschaft | Trendbubble |
|---|---|
| ![Miro-Board Farben der Landschaft](docs/bilder/prozess-01-farben-der-landschaft.jpg) | ![Prototyp Trendbubble](docs/bilder/prozess-02-trendbubble.jpg) |

Am Pitch vom 23. Oktober entschieden wir uns für EventHub.

> **TODO (alle):** Warum EventHub? Was sprach gegen die anderen drei? Zwei bis drei Sätze, am besten mit der Bewertung aus dem Miro-Board.

### Zielgruppe und Fragestellung

**Wie finden Club- und Konzertgänger:innen schnell heraus, was am Wochenende in ihrer Stadt läuft, ohne jede Website einzeln abzusuchen?**

- **Zielgruppe:** 20 bis 28 Jahre, regelmässig an Clubnächten und Konzerten, mit digitalen Medien aufgewachsen.
- **Bedürfnis:** Entdecken statt gezielt suchen. Viele Events auf einen Blick, schnell ein Plan fürs Wochenende.
- **Mehrwert:** Alle Lokale an einem Ort, auch kleine, die sonst untergehen.

### Moodboard

Instrumente und Clubs sind Gebrauchsware, nicht Hochglanz. Deshalb sammelten wir Plattenspieler, Mischpulte, Drehknöpfe, Schallwellen und gebrauchte Oberflächen. Eine zweite Spur waren Chladni-Figuren: Sand auf einer schwingenden Platte, bei dem Genre und Tempo das Muster jedes Events bestimmen.

| Musik-Hardware | Chladni-Figuren |
|---|---|
| ![Moodboard Musik-Hardware](docs/bilder/prozess-03-moodboard-hardware.jpg) | ![Moodboard Chladni-Figuren](docs/bilder/prozess-03-moodboard-chladni.jpg) |

### Die Form finden

Das Feedback vom 5. November war, dass das Konzept radikaler und einzigartiger werden soll. An der Zwischenpräsentation zeigten wir darauf ein Mischpult als Leitidee. Danach bauten wir mehrere Prototypen.

> **TODO:** Bild vom Mischpult-Konzept der Zwischenpräsentation einfügen.

#### CD-Player «Rotor»

Jedes Event ist eine CD auf einem Rad. Scrollen dreht das Rad, die oberste CD rastet im Player ein. In zwei Tagen entstanden 20 Stände, mit den Programmen von 6 Clubs und rund 255 Events.

| Früher Stand | Späterer Stand |
|---|---|
| ![Rotor, früher Stand](docs/bilder/prozess-04-rotor-frueh.jpg) | ![Rotor, späterer Stand](docs/bilder/prozess-05-rotor-spaet.jpg) |

**Erkenntnis:** Der Player zeigt immer nur ein Event richtig. Gesucht war aber der Überblick. <!-- TODO: im Team prüfen, ob das der Hauptgrund war -->

#### Swiping

Events als Karten, die man nach links oder rechts wischt, wie in einer Dating-App.

<img src="docs/bilder/prozess-06-swiping.jpg" width="420" alt="Prototyp zum Wischen durch Events">

> **TODO:** Wer hat den Prototyp gebaut, und warum haben wir ihn verworfen?

#### Begehbare Posterwand

Poster hängen in einem dunklen Raum, durch den man sich bewegt. Jedes Genre hat eine eigene Designsprache.

![Begehbare Posterwand](docs/bilder/prozess-07-posterwand.jpg)

**Erkenntnis:** Die unterschiedlichen Designsprachen haben sich nebeneinander gebissen.

#### Eventfeld

Ein endloses Feld, das man frei zieht und zoomt. Städte, Lokale und Genres sind eigene Kacheln. Ein Klick darauf fasst alle passenden Events mit einem farbigen Rahmen zusammen.

![Eventfeld mit gruppierten Events](docs/bilder/prozess-08-eventfeld.jpg)

**Erkenntnis:** Die endlose Fläche verbindet Überblick und Entdecken. Daraus wurde die ruhigere Poster-Wand.

#### Was wir mitgenommen haben

| Aus den Prototypen | In uftakt |
|---|---|
| Posterwand | Endlose Fläche mit Postern |
| Weisse Filter in Pillenform | Navigation mit Filtern |
| Favoriten | Herz und «My feed» |
| Zustände der CDs | Labels für abgesagt und verschoben |

### Name und Logo

Aus EventHub wurde uftakt. Beim Logo testeten wir, wie weit sich die Buchstaben verschieben lassen und das Wort noch lesbar bleibt.

![Varianten des Logos](docs/bilder/prozess-09-logo-varianten.jpg)

> **TODO (Jann):** Herkunft des Namens und Wahl der Logo-Variante in zwei bis drei Sätzen.

### Finales Design

Das finale Design entstand in Figma zusammen mit Claude. Wir arbeiteten wie beim Bildhauen: mit einer groben Form beginnen und dann Schritt für Schritt wegnehmen und verfeinern.

> **TODO (Jann):** Zwei bis drei Zwischenstände aus Figma ergänzen.

### Feedback vom 9. Dezember

Nach dem letzten Feedback prüften wir die Poster-Wand in vier Punkten.

| Feedback | Umsetzung im Code |
|---|---|
| **Mobile:** Auf dem Handy gibt es kein Hover, alles muss per Tippen gehen. | Antippen öffnet das Event. Der Titel beim Überfahren erscheint nur auf Geräten mit Maus. |
| **Events ohne Foto** sollen nicht mehr auffallen als Events mit Bild. | Sie erhalten eine Karte mit Datum, Titel und Ort in ruhiger Farbe. Offen ist die orange Karte von Bogen F, die stärker auffällt. |
| **Keine versteckte Priorisierung** im Raster. | Alle Kacheln sind gleich breit und nach Datum verteilt. Die Höhe folgt dem Bildformat. |
| **Fokus:** Beim Anwählen sollen die anderen Events in den Hintergrund treten. | Die anderen Kacheln blenden aus, während das Event in die Mitte gleitet. Danach erscheinen sie wieder. Eine Unschärfe ist noch nicht umgesetzt. |

---

## 2. Resultat: Styleguide und Views

### Styleguide

![Styleguide mit Farben, Typografie, Bausteinen und Raster](docs/bilder/styleguide.png)

Die Oberfläche ist hell und fast farblos, damit die Poster die Farbe bringen. Schwarz ist den wichtigen Aktionen vorbehalten. Die Werte stammen aus dem Code.

> **TODO (Jann):** Mit Figma abgleichen. Im Branding der Präsentation stehen `#EEECE7`, `#2D2D2B` und `#141413`, im Code `#F3F2EF` und `#2C2C2C`. Ausserdem zeigt die Navigation den Namen als Text, nicht das Logo.

### Views

**Poster-Wand.** Die Startseite. Man zieht die Fläche in jede Richtung, zoomt mit zwei Fingern, Mausrad oder Tastatur und kommt nie an einen Rand.

![Poster-Wand](docs/bilder/view-desktop-wand.png)

**Filter.** Lokal, Stadt, Genre und Zeitraum. Jede Option zeigt, wie viele Events sie mit den anderen gewählten Filtern liefert. Optionen ohne Treffer verschwinden.

![Filter](docs/bilder/view-desktop-filter.png)

**Infokarte.** Ein Klick holt das Poster in die Mitte, vergrössert es und dreht es um. Auf der Rückseite stehen Ort, Datum, Genre und Beschreibung, dazu der Ticket-Link und das Herz.

![Infokarte](docs/bilder/view-desktop-detail.png)

**Account und My feed.** Wer angemeldet ist, speichert Events mit dem Herz und findet sie in «My feed» wieder. Unter «Account» lassen sich E-Mail und Passwort ändern und das Konto löschen.

| Entwurf in Figma | Stand im Code |
|---|---|
| ![Entwurf für die Registrierung](docs/bilder/styleguide-account-entwurf.jpg) | ![Login im Code](docs/bilder/view-desktop-login.png) |

> **TODO (Sandro):** Login, Registrierung und Account sind im Code noch nicht gestaltet. Danach den Screenshot rechts ersetzen und «My feed» ergänzen.

---

## 3. Technische Architektur

### Übersicht

```mermaid
flowchart LR
    A[Websites der Clubs] --> B[Scraper<br/>Python, Scrapling]
    B -->|Event-Daten| C[(Supabase<br/>Datenbank und Auth)]
    B -->|Bilder als WebP| D[(Cloudflare R2)]
    C <--> E[Frontend<br/>Nuxt 4]
    D --> E
    E --> F[Nutzer:in]
    F -->|Ticket-Link| A
    P[Purge-Script<br/>Python] -->|löscht alte Events| C
    P -->|löscht alte Bilder| D
```

Das Frontend spricht direkt mit Supabase, ein eigenes Backend gibt es nicht. Scraper und Purge-Script laufen als Cron-Jobs auf Janns Server.

### Technologien

| Bereich | Technologie | Aufgabe |
|---|---|---|
| Frontend | Nuxt 4, Vue 3, Tailwind CSS 4 | Gesamte Web-App |
| Datenbank und Auth | Supabase | Events, Favoriten, Login |
| Scraping | Scrapling (Python) | Liest die Programme der Clubs aus |
| Bilder | Cloudflare R2 | Poster als WebP in mehreren Grössen |
| Aufräumen | Python-Script | Löscht vergangene Events aus Supabase und R2 |
| E-Mail | Resend | Versand der Bestätigungsmails |
| Domain | Infomaniak, Cloudflare | Registrierung und DNS |
| Hosting | Janns Server | Frontend und Cron-Jobs |

### Warum Supabase?

- **Alles in einem:** Datenbank und Login aus einer Hand, ohne eigenen Server dafür.
- **Sicherheit in der Datenbank:** Row Level Security (RLS) regelt den Zugriff direkt in Supabase.
- **Mehr Zeit fürs Frontend:** Dort liegt das Besondere an uftakt.

Mitte Oktober legten wir in einem Branch auch eine Struktur für PocketBase an, setzten danach aber auf Supabase.

> **TODO (Luka):** Grund für den Wechsel in einem Satz.

### Datenmodell

```mermaid
erDiagram
    USERS ||--o{ USER_FAVORITED_EVENTS : speichert
    MUSIC_EVENTS ||--o{ USER_FAVORITED_EVENTS : "wird gespeichert"
    MUSIC_EVENTS {
        id id
        text title
        date date
        time time
        text venue_name
        text genre "mehrere, mit Komma getrennt"
        text description
        text status "z. B. cancelled, postponed"
        text event_link
        text image_url
        json image_variants "Breite und URL"
        int image_width
        int image_height
    }
    USER_FAVORITED_EVENTS {
        id user_id
        id event_id
    }
```

Das Modell ist aus den Abfragen im Frontend abgeleitet.

> **TODO (Luka):** Mit dem Schema in Supabase abgleichen und die RLS-Regeln kurz beschreiben.

### Aufbau des Frontends

| Datei | Aufgabe |
|---|---|
| `app/pages/index.vue` | Lädt die Events und verbindet Filter und Wand |
| `app/components/EventCanvas.vue` | Poster-Wand: Raster, Kamera, Gesten, Fokus, Favoriten |
| `app/components/EventPoster.vue` | Einzelne Kachel, mit Bild oder als Textkarte |
| `app/components/EventInfo.vue` | Rückseite mit den Infos zum Event |
| `app/components/NavigationBar.vue`, `EventFilter.vue`, `FilterSelect.vue`, `IslandPanel.vue` | Navigation und Filter |
| `app/composables/useEventFilter.js` | Logik der Filter und Zähler |
| `app/utils/posterUrl.ts`, `posterPreload.ts` | Wahl und Vorladen der Bildgrösse |
| `app/utils/venues.js` | Name, Stadt und Farben der Lokale |
| `app/pages/feed.vue`, `account.vue`, `login.vue`, `register.vue`, `confirm.vue` | Favoriten und Konto |

### Wie die Poster-Wand funktioniert

**Endlose Fläche.** Die Events liegen nach Datum sortiert in höchstens 12 Spalten. Jedes kommt in die gerade kürzeste Spalte. Jede Spalte wiederholt sich in ihrem eigenen Rhythmus, und die Spalten wiederholen sich seitlich. Gezeichnet werden nur Kacheln im sichtbaren Bereich und knapp darum herum.

**Bewegung.** Ziehen, Schwung und Zoom sind selbst programmiert, ohne Bibliothek. Maus, Touch und Trackpad lösen dieselben Bewegungen aus. Mit der Tastatur geht es über Pfeiltasten, `+`, `-`, `0` und `Esc`.

**Bilder.** Die Wand lädt nur die kleinste Variante jedes Posters. Erst beim Anklicken lädt die App eine schärfere, im Normalfall höchstens 1100 px breite Version. Das passiert, während das Poster in die Mitte gleitet.

**Favoriten.** Das Herz reagiert sofort, gespeichert wird im Hintergrund. Schlägt das Speichern fehl, springt es zurück und eine Meldung erscheint.

### Scraper

> **TODO (Jann, Luka):** Der Scraper liegt nicht in diesem Repository. Bitte ergänzen: Ablauf, abgedeckte Lokale, wie oft er läuft, Umgang mit Fehlern und Link zum Code.

### Rechtliche Fragen

Seit 2020 schützt das Schweizer Urheberrecht auch einfache Fotos. Die Rechte an Bandfotos liegen oft bei Fotografinnen und Fotografen, nicht bei den Clubs. Datum, Ort und Name eines Events sind dagegen Fakten.

Unsere Haltung: Wir verlinken immer auf die Originalseite und wollen Bilder nur mit Einwilligung der Clubs oder über offizielle Schnittstellen zeigen. Das automatische Auslesen ganzer Programme bleibt eine Grauzone, etwa wegen der Nutzungsbedingungen der Websites.

> **TODO (alle):** Festhalten, für welche Clubs eine Einwilligung vorliegt und was die App bei den übrigen zeigt.

---

## 4. Reflexion

### Herausforderungen

| Herausforderung | Was wir daraus gelernt haben |
|---|---|
| **Jede Club-Website ist anders aufgebaut.** | Jede Quelle braucht eigene Anpassungen. |
| **Flüssiges Scrollen mit vielen Bildern.** | Kleine Bildvarianten laden, nur Sichtbares zeichnen und die Bildmasse in der Datenbank speichern. |
| **Grenzen der Gratis-Angebote.** | Bilder und E-Mails brauchten separate Dienste, darum kamen Cloudflare R2 und Resend dazu. |
| **Favoriten liessen sich scheinbar löschen, blieben aber bestehen.** | Supabase meldet keinen Fehler, wenn eine RLS-Regel fehlt. Die Regeln fürs Lesen und Löschen gehören von Anfang an dazu. |
| **Viele Branches und mehrere Versionen der Event-Tabelle.** | Früher zusammenführen und bei einer Tabelle bleiben. |
| **Experimentell und trotzdem bedienbar.** | Bekannte Gesten wie Ziehen und Zoomen machen eine ungewohnte Oberfläche verständlich. |

### Zusammenarbeit

> **TODO (alle):** Wie haben wir uns organisiert? Was lief gut, was würden wir anders machen?

### Arbeit mit KI

Wir nutzten KI im Design, beim Programmieren, für Prototypen und für Fragen zur Architektur. Besonders bei der Formsuche half das Tempo: Vom CD-Player entstanden 20 Stände in zwei Tagen.

> **TODO (alle):** Ein Beispiel, bei dem KI nicht geholfen oder in die falsche Richtung geführt hat.

### Persönliche Learnings

> **TODO:** Je drei bis fünf Sätze.

**Sandro:**

**Jann:**

**Luka:**

### Tools

| Zweck | Tools |
|---|---|
| Ideen und Planung | Miro |
| Design | Figma, Claude |
| Entwicklung | GitHub, Claude <!-- TODO: Editor und weitere Tools ergänzen --> |

### Ausblick

- **Mehr Quellen:** möglichst viele Lokale in der ganzen Schweiz, mit einer Überwachung, die meldet, wenn sich eine Website ändert.
- **Neue Funktionen:** Vorschläge aus den Favoriten, Kalender-Export, Erinnerungen.
- **Betrieb:** rechtliche Abklärungen, Finanzierung und allenfalls eigene Apps.

Installation und Start stehen im [README](README.md).

---

## 5. Quellen und Hilfsmittel

- **Frameworks und Bibliotheken:** [Nuxt](https://nuxt.com), [Vue](https://vuejs.org), [Tailwind CSS](https://tailwindcss.com), [Nuxt Image](https://image.nuxt.com), [Nuxt Supabase](https://supabase.nuxtjs.org), [Scrapling](https://github.com/D4Vinci/Scrapling)
- **Dienste:** Supabase, Cloudflare, Resend, Infomaniak
- **Event-Daten:** Websites von Schüür, Dynamo, KIFF, Bogen F, Café Kairo und Cave12 <!-- TODO: aktuelle Liste prüfen -->
- **Bilder im Designprozess:** Moodboards und Prototypen enthalten Bilder Dritter. Die Rechte liegen bei den jeweiligen Urheberinnen und Urhebern. <!-- TODO: Bildquellen ergänzen oder Bilder ersetzen -->
