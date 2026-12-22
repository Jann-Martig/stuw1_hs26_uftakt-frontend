<h1 align="center"><img src="docs/bilder/titelseite.png" width="800" alt="uftakt: Projektdokumentation von Sandro Fankhauser, Jann Martig und Luka Stanisic"></h1>

<p align="center"><b>Alle Events. Eine Wand. Ein Klick zum Event.</b><br><a href="https://uftakt.ch">uftakt.ch</a></p>

---


| **Modul**      | Studio WEB 1 (STUW1)                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| **Semester**   | 3. Semester, Herbstsemester 2026                                                                              |
| **Website**    | [uftakt.ch](https://uftakt.ch)                                                                                |
| **Screencast** | [Screencast ansehen](docs/Videos/uftakt_screencast.mp4)                                                       |
| **Scraper**    | [stuw1_hs26_uftakt-scripts](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts) (eigenes Repository) |

Dieses Repository enthält das Frontend. Scraper, Purge-Script und die Liste der Lokale liegen im separaten Repository [stuw1_hs26_uftakt-scripts](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts), siehe [Scraper](#scraper).

### Kurzbeschrieb

uftakt sammelt Konzerte und Clubnächte aus Schweizer Lokalen auf einer endlosen Poster-Wand. Frei herumziehen, nach Stadt oder Genre filtern und mit einem Klick zum Ticket gelangen.

### Team und Rollen

| Name              | Rolle                                                          |
| ----------------- | -------------------------------------------------------------- |
| Fankhauser Sandro | Frontend, Filter, Account und Login, Dokumentation             |
| Martig Jann       | Design, Hosting, Scraper                                       |
| Stanisic Luka     | Supabase, Cloudflare R2, Scraper, Frontend, technische Details |

Konzept und Ideenfindung haben wir gemeinsam gemacht.

### Screenshots

| Filter (Querformat) | Infokarte (Querformat) |
|---|---|
| <a href="docs/bilder/view-desktop-filter.png"><img src="docs/bilder/view-desktop-filter.png" width="360" alt="Filter nach Genre"></a> | <a href="docs/bilder/view-desktop-detail.png"><img src="docs/bilder/view-desktop-detail.png" width="360" alt="Geöffnetes Event"></a> |

| Poster-Wand (Hochformat)                                                                                                                | Infokarte (Hochformat)                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a href="docs/bilder/view-mobile-wand.png"><img src="docs/bilder/view-mobile-wand.png" width="200" alt="Poster-Wand auf dem Handy"></a> | <a href="docs/bilder/view-mobile-detail.png"><img src="docs/bilder/view-mobile-detail.png" width="200" alt="Geöffnetes Event auf dem Handy"></a> |

Die Screenshots zeigen die App mit echten Events. Die Rechte an den Postern und Fotos liegen bei den jeweiligen Clubs, Fotografinnen und Fotografen oder Agenturen. Gestaltung und Code: © 2026 Sandro Fankhauser, Jann Martig, Luka Stanisic.

### Deklaration von geistigem Eigentum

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

<a href="docs/bilder/prozess-00-double-diamond.png"><img src="docs/bilder/prozess-00-double-diamond.png" width="560" alt="Der Prozess als Double Diamond: Idee finden, dann Form finden"></a>

| Datum | Schritt | Ergebnis |
|---|---|---|
| 01.10.2026 | Brainstorming | Vier Konzepte |
| 23.10.2026 | Pitch | Entscheid für EventHub |
| 05.11.2026 | Feedback | «Radikaler und einzigartiger» |
| 11.11.2026 | Zwischenpräsentation | Ideenfindung rund um Live-Musik, Mischpult als Leitidee |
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
| <a href="docs/bilder/prozess-01-farben-der-landschaft.jpg"><img src="docs/bilder/prozess-01-farben-der-landschaft.jpg" width="360" alt="Miro-Board Farben der Landschaft"></a> | <a href="docs/bilder/prozess-02-trendbubble.jpg"><img src="docs/bilder/prozess-02-trendbubble.jpg" width="360" alt="Prototyp Trendbubble"></a> |

Am Pitch vom 23. Oktober entschieden wir uns für EventHub.

**Warum EventHub?** Von den vier Konzepten hatte dieses am meisten Hand und Fuss: Es löst ein Problem, das wir selbst nachvollziehen können. Wer wissen will, wann welche Acts spielen, muss heute die Website jedes Lokals einzeln aufrufen. Plattformen wie Eventfrog gibt es zwar, aber dort sind nicht alle Events zu finden, und Gestaltung und Bedienung überzeugten uns nicht. In dieser Lücke sahen wir unsere Chance.

Der wichtigste Unterschied liegt darin, wie die Events auf die Plattform kommen. Auf anderen Plattformen werden sie einzeln erfasst und kuratiert. Bei uns veröffentlicht ein Lokal sein Programm wie gewohnt nur auf der eigenen Website, und unser Scraper holt es dort ab. Für die Lokale entsteht so kein zusätzlicher Aufwand, und auch kleine Lokale ohne Zeit für mehrere Plattformen sind dabei. Das Ziel ist, mit der Zeit alle Lokale an einem Ort zu zeigen, schön gestaltet und intuitiv bedienbar.

### Zielgruppe und Fragestellung

**Wie finden Club- und Konzertgänger:innen schnell heraus, was am Wochenende in ihrer Stadt läuft, ohne jede Website einzeln abzusuchen?**

- **Zielgruppe:** 20 bis 28 Jahre, regelmässig an Clubnächten und Konzerten, mit digitalen Medien aufgewachsen.
- **Bedürfnis:** Entdecken statt gezielt suchen. Viele Events auf einen Blick, schnell ein Plan fürs Wochenende.
- **Mehrwert für Besucher:innen:** Alle Lokale an einem Ort, auch kleine, die sonst untergehen.
- **Mehrwert für Lokale:** Sie erreichen ein weiteres Publikum, ohne ihre Events ein zweites Mal zu erfassen.

### Moodboard

Für die Identität sammelten wir Begriffe: Schallwellen, Lautsprecher, Lichtshow, Nebel, Dunkelheit, Instrumente, Ticket, gebraucht. Daraus entstand die Richtung «Used Look»: Instrumente und Clubs sind Gebrauchsware, nicht Hochglanz. Deshalb sammelten wir Plattenspieler, Mischpulte, Drehknöpfe, Schallwellen und gebrauchte Oberflächen. Eine zweite Spur waren Chladni-Figuren: Sand auf einer schwingenden Platte, bei dem Genre und Tempo das Muster jedes Events bestimmen.

| Musik-Hardware | Chladni-Figuren |
|---|---|
| <a href="docs/bilder/prozess-03-moodboard-hardware.jpg"><img src="docs/bilder/prozess-03-moodboard-hardware.jpg" width="260" alt="Moodboard Musik-Hardware"></a> | <a href="docs/bilder/prozess-03-moodboard-chladni.jpg"><img src="docs/bilder/prozess-03-moodboard-chladni.jpg" width="360" alt="Moodboard Chladni-Figuren"></a> |

### Die Form finden

Das Feedback vom 5. November war, dass das Konzept radikaler und einzigartiger werden soll. An der Zwischenpräsentation zeigten wir darauf ein Mischpult als Leitidee. Danach bauten wir mehrere Prototypen.

**Warum kein Mischpult?** Die Idee war uns zu experimentell und nicht intuitiv genug. Wer ein Event sucht, soll nicht zuerst ein Gerät verstehen müssen.

#### CD-Player «Rotor»

Jedes Event ist eine CD auf einem Rad. Scrollen dreht das Rad, die oberste CD rastet im Player ein. Die Acrylklappe öffnet sich beim Scrollen und schliesst, sobald eine CD einrastet. Am 19. und 20. November entstanden 20 Stände, mit den echten Programmen von 6 Clubs und rund 255 Events. Der letzte Stand kehrte zum ruhigen Look von Stand 6 zurück.

| Früher Stand | Späterer Stand |
|---|---|
| <a href="docs/Videos/v1_player.gif"><img src="docs/Videos/v1_player.gif" width="360" alt="Rotor, früher Stand mit CD-Player und CDs"></a> | <a href="docs/Videos/v2_player.gif"><img src="docs/Videos/v2_player.gif" width="360" alt="Rotor, späterer Stand mit Filtern und Event-Bild im Hintergrund"></a> |

**Erkenntnis:** Der Player zeigt immer nur ein Event richtig. Gesucht war aber der Überblick. Den Player als Metapher haben wir deshalb nicht übernommen, einzelne Ideen daraus schon.

#### Swiping

Events als Karten, die man nach links oder rechts wischt, wie in einer Dating-App.

<a href="docs/Videos/Eventswiping.gif"><img src="docs/Videos/Eventswiping.gif" width="260" alt="Prototyp zum Wischen durch Events"></a>

**Erkenntnis:** Auf dem Handy ist Wischen ein guter Ansatz, auf einer Website wird es schnell sperrig. Ausserdem sieht man immer nur eine Karte und entscheidet Ja oder Nein. Bei uns steht aber das Entdecken im Vordergrund.

Den Prototyp hat Jann gebaut.

#### Begehbare Posterwand

Poster hängen in einem dunklen Raum, durch den man sich bewegt. Jedes Genre hat eine eigene Designsprache.

<a href="docs/Videos/begehbare-poster.gif"><img src="docs/Videos/begehbare-poster.gif" width="560" alt="Begehbare Posterwand in einem dunklen Raum"></a>

**Erkenntnis:** Die unterschiedlichen Designsprachen haben sich nebeneinander gebissen.

#### Eventfeld

Der direkte Vorläufer der Poster-Wand: ein endloses Feld, das man frei zieht und zoomt, wie auf der Plattform Cosmos. Städte, Lokale und Genres sind eigene Kacheln. Ein Klick darauf fasst alle passenden Events mit einem Rahmen in der Farbe des Genres zusammen.

<a href="docs/Videos/V1%20endless%20canvas.gif"><img src="docs/Videos/V1%20endless%20canvas.gif" width="560" alt="Eventfeld mit Kacheln für Events, Lokale, Städte und Genres"></a>

**Erkenntnis:** Die endlose Fläche verbindet Überblick und Entdecken. Daraus wurde in Janns Design die ruhigere Poster-Wand.

#### Was wir mitgenommen haben

| Aus den Prototypen | In uftakt |
|---|---|
| Posterwand | Endlose Fläche mit Postern |
| Weisse Filter in Pillenform | Navigation mit Filtern |
| Favoriten | Herz und «Favorites» |
| Zustände der CDs | Labels für abgesagt und verschoben |

### Name und Logo

An der Zwischenpräsentation hiess das Projekt noch EventHub, danach wurde daraus uftakt. Beim Logo testeten wir, wie weit sich die Buchstaben verschieben lassen und das Wort noch lesbar bleibt.

<a href="docs/bilder/prozess-09-logo-varianten.jpg"><img src="docs/bilder/prozess-09-logo-varianten.jpg" width="560" alt="Varianten des Logos"></a>

### Finales Design

Die Antwort auf unsere Fragestellung ist kein Feed und keine Liste, sondern eine Wand voller Poster, wie im Treppenhaus eines Clubs. Man durchstöbert sie frei.

Das finale Design entstand in Figma zusammen mit Claude. Wir arbeiteten wie beim Bildhauen: mit einer groben Form beginnen und dann Schritt für Schritt wegnehmen und verfeinern.

| Infokarte, heller Entwurf | Infokarte, dunkler Entwurf |
|---|---|
| <a href="docs/bilder/prozess-10-infokarte-hell.png"><img src="docs/bilder/prozess-10-infokarte-hell.png" width="260" alt="Heller Entwurf der Infokarte"></a> | <a href="docs/bilder/prozess-11-infokarte-dunkel.png"><img src="docs/bilder/prozess-11-infokarte-dunkel.png" width="260" alt="Dunkler Entwurf der Infokarte mit Bild"></a> |

Der Entwurf für die Registrierung steht unter [Views](#views).

#### Warum eine Wand und keine Liste?

Unsere Zielgruppe will entdecken und nicht gezielt suchen. Eine Liste ordnet Events untereinander: Was oben steht, wird gesehen, der Rest geht unter. Auf der Wand liegen viele Events gleichzeitig im Blick, und man kann in jede Richtung weiterziehen. Das hilft auch den kleinen Lokalen, die sonst untergehen.

Die Prototypen haben uns dorthin geführt. Der CD-Player zeigte nur ein Event richtig, uns fehlte der Überblick. In der begehbaren Posterwand bissen sich die Designsprachen der Genres. Das Eventfeld verband Überblick und Entdecken. Davon haben wir die endlose Fläche behalten und die Gestaltung beruhigt.

Der Preis dafür: Eine Wand ist weniger geordnet als eine Liste. Wer etwas Bestimmtes sucht, braucht deshalb die Filter.

#### Warum kein «Used Look»?

Die Richtung aus dem [Moodboard](#moodboard) mit gebrauchten Instrumenten und Bierflecken fanden wir alle interessant. Schwierig war, sie umzusetzen, ohne dass uftakt zu alternativ wirkt. Ein solcher Look spricht nur bestimmte Gruppen an. Wir wollen aber ein möglichst breites Publikum erreichen und sehr unterschiedliche Künstler:innen zeigen, von Metal bis Pop. Deshalb ist die Oberfläche neutral, und den Charakter bringen die Poster mit.

#### Wie die Wand aufgebaut ist

Die Fläche ist endlos. So gibt es keinen Rand und kein Ende, an dem Events schlechter dastehen. Alle Kacheln sind gleich breit und nach Datum geordnet, damit kein Event durch seine Grösse bevorzugt wird und die Reihenfolge nicht unserer Wertung folgt. Die Höhe richtet sich nach dem Bild: Poster sind fertig gestaltet, und in einem einheitlichen Format würden Titel oder Namen abgeschnitten.

Rund um die Poster haben wir fast alle Farbe weggelassen. Jedes Poster bringt eigene Farben und Schriften mit, eine farbige Oberfläche würde mit ihnen konkurrieren. Aus demselben Grund erscheinen Titel und Datum erst in der Vorschau. Viele Poster enthalten diese Angaben schon, dauerhaft eingeblendet stünden sie doppelt da und würden das Bild verdecken. Nur Events ohne Bild zeigen ihren Titel immer, sonst wüsste niemand, worum es geht.

#### Wie man sich darin bewegt

Früher liess sich die Wand auch am Computer zoomen. Das haben wir bewusst eingeschränkt, weil das Entdecken eine gewisse Konstanz braucht: Zu nah sieht man nur noch einzelne Poster, zu weit weg erkennt man nichts mehr. Am Computer bleibt die Grösse deshalb fest, auf dem Handy kann man etwas herauszoomen.

Auf dem Handy liegen Filter und Konto unten. Im Modul HUMAN haben wir gelernt, dass man das Handy meistens mit einer Hand hält und mit dem Daumen bedient. Der erreicht den unteren Bereich am besten.

#### Wie sich ein Event öffnet

Ein Event öffnet sich mitten in der Wand und nicht auf einer neuen Seite. Die Nachbarn bleiben dieselben, so verliert man die Stelle nicht und stöbert nach dem Schliessen dort weiter. Die Infokarte ist zur Hälfte Bild und zur Hälfte Text: Das Poster bleibt die Hauptsache, die Fakten stehen direkt daneben oder darunter. Der Text scrollt nicht, damit das Wichtigste auf einen Blick da ist. Längere Texte enden mit «Read more», das zum Original auf der Seite des Lokals führt.

### Feedback vom 9. Dezember

Nach dem letzten Feedback prüften wir die Poster-Wand in vier Punkten.

| Feedback | Umsetzung im Code |
|---|---|
| **Mobile:** Auf dem Handy gibt es kein Hover, alles muss per Tippen gehen. | Antippen öffnet das Event. Statt Hover gibt es einen unsichtbaren Kreis in der Mitte des Fensters: Bewegt sich eine Kachel darüber, zeigt sie Titel und Datum als Vorschau. |
| **Events ohne Foto** sollen nicht mehr auffallen als Events mit Bild. | Sie erhalten eine Karte, die nur den Titel zeigt, das Datum erscheint in der Vorschau. Die Karten sind grau, orange oder schwarz. Die Farbe hängt nicht vom Lokal ab, so sticht keines hervor. Die orangen Karten fallen weiterhin stärker auf. |
| **Keine versteckte Priorisierung** im Raster. | Alle Kacheln sind gleich breit und nach Datum verteilt. Die Höhe folgt dem Bildformat. |
| **Fokus:** Beim Anwählen sollen die anderen Events in den Hintergrund treten. | Die anderen Kacheln blenden aus, während das Event in die Mitte gleitet. Danach erscheinen sie wieder. Eine Unschärfe ist noch nicht umgesetzt. |

---

## 2. Resultat: Styleguide und Views

### Funktionen auf einen Blick

<a href="docs/bilder/feature-board.png"><img src="docs/bilder/feature-board.png" width="520" alt="Bento-Grid mit den Funktionen von uftakt: Poster-Wand, Vorschau auf dem Handy, Filter, Infokarte, Favoriten, helles und dunkles Design, Status, Login und App"></a>

Der orange Kreis auf dem Handy dient nur der Erklärung, in der App ist er unsichtbar. Die Rechte an den abgebildeten Postern und Fotos liegen bei den jeweiligen Urheberinnen und Urhebern.

### Styleguide

<a href="docs/bilder/design-board.png"><img src="docs/bilder/design-board.png" width="520" alt="Styleguide als Bento-Grid mit Logo, Schrift, Farben, Bausteinen, Formen, Raster und Bewegung"></a>

Die Oberfläche ist fast farblos, damit die Poster die Farbe bringen. Der stärkste Kontrast ist den wichtigen Aktionen vorbehalten, damit man sie neben den bunten Postern findet. Es gibt ein helles und ein dunkles Design. Standardmässig gilt die Einstellung des Geräts, weil man dort schon einmal gewählt hat. Im Account lässt sich die Wahl ändern.

| Farbe im Code | Hell | Dunkel |
|---|---|---|
| Hintergrund | `#F6F6F6` | `#171716` |
| Flächen | `#FFFFFF` | `#2D2D2B` |
| Text und Buttons | `#111111` | `#EEECE7` |

`#2D2D2B` und `#EEECE7` stammen aus unserem Branding.

**Akzentfarben.** Orange `#FF5A1F` kommt nur auf Kacheln ohne Foto vor, denn dort fehlt das Bild, das sonst die Farbe bringt. Grau, Orange und Schwarz (im dunklen Design Weiss) wechseln sich ab, ohne dass eine Farbe für ein Lokal steht. Rot `#C4321B` ist Fehlern und dem Löschen vorbehalten. Weil es sonst nirgends auftaucht, fällt eine Warnung sofort auf.

**Formen.** Poster sind eckig, wie auf Papier. Auch Genre und Tickets sind eckig, Filter, Ort und Datum dagegen rund. So lässt sich auf der Infokarte das Genre von Ort und Datum unterscheiden, ganz ohne Beschriftung.

**Raster.** Kacheln sind 220 px breit und haben immer 22 px Abstand, auch rund um ein geöffnetes Event. Der gleiche Abstand hält die Wand zusammen, obwohl die Kacheln verschieden hoch sind.

**Bewegung.** Zuerst gleitet das Poster in 700 ms in die Mitte, dann wächst es in 600 ms. Beide Bewegungen kommen sanft an. Die Schritte laufen nacheinander, damit das Auge dem Poster folgen kann.

### Views

**Poster-Wand.** Die Startseite. Man zieht die Fläche in jede Richtung, mit Maus, Trackpad, Finger oder Pfeiltasten, und kommt nie an einen Rand. Ein Klick auf das Logo setzt die Filter zurück und führt an den Anfang, denn auf einer Fläche ohne Ende braucht es einen einfachen Weg zurück.

Auf dem Handy füllt eine Spalte rund 60 % der Breite: So sind die Poster gross genug zum Lesen, und die angeschnittenen Nachbarn zeigen, dass es seitlich weitergeht. Mit zwei Fingern kann man dort für den Überblick etwas herauszoomen.

<a href="docs/bilder/view-desktop-wand.png"><img src="docs/bilder/view-desktop-wand.png" width="560" alt="Poster-Wand"></a>

**Filter.** Lokal, Stadt, Genre und Zeitraum. Jede Option zeigt, wie viele Events sie mit den anderen gewählten Filtern liefert. So weiss man vor dem Klick, was einen erwartet. Optionen ohne Treffer verschwinden, damit niemand auf einer leeren Wand landet.

Bei der Zeit gibt es «This weekend», weil genau das unsere Fragestellung ist, dazu einen frei wählbaren Zeitraum. Die Lokale schreiben über 100 verschiedene Genres, Schreibvarianten eingerechnet. Als Filter wäre das unbrauchbar, deshalb ordnet die App sie 12 Hauptgenres und «Other» zu. Auf der Infokarte steht weiterhin das Genre, wie es das Lokal schreibt.

<a href="docs/bilder/view-desktop-filter.png"><img src="docs/bilder/view-desktop-filter.png" width="560" alt="Filter"></a>

**Infokarte.** Ein Klick auf ein Poster öffnet die Infos zum Event: Ort, Datum, Genre und Beschreibung, dazu der Ticket-Link und das Herz. Bei Postern im Hochformat stehen sie rechts vom Bild, im Querformat und auf dem Handy darunter. So bleibt möglichst viel vom Poster sichtbar. Der Ticket-Link führt zum Lokal, weil wir Events zeigen und nicht selbst Tickets verkaufen.

<a href="docs/bilder/view-desktop-detail.png"><img src="docs/bilder/view-desktop-detail.png" width="560" alt="Infokarte"></a>

**Animation vom Endless Canvas zur Infokarte.** Beim Klick treten die anderen Kacheln in den Hintergrund und verschwinden. Das gewählte Poster gleitet in die Mitte und wächst. Dann blenden die Infos ein, und die Wand erscheint wieder rund um die Karte. So bleibt sichtbar, woher das Event kommt. Bild und Infos erscheinen nacheinander, damit nicht zwei Dinge gleichzeitig um Aufmerksamkeit kämpfen.

<a href="docs/bilder/view-infokarte-animation.gif"><img src="docs/bilder/view-infokarte-animation.gif" width="320" alt="Animation vom Endless Canvas zur Infokarte: Das Poster gleitet in die Mitte, wächst und die Infos blenden ein"></a>

[Video in voller Qualität](docs/Videos/Animation_infokarte.mp4)

**Login und Registrierung.** «Sign In» und «Sign Up» liegen auf derselben Karte, ein Umschalter wechselt zwischen ihnen. Bereits eingegebene Daten bleiben dabei erhalten, damit niemand die E-Mail zweimal tippen muss. Fehler erscheinen direkt im Button, weil man dort gerade hinschaut.

| Entwurf in Figma                                                                                                                                                | Umsetzung (helles Design)                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a href="docs/bilder/styleguide-account-entwurf.jpg"><img src="docs/bilder/styleguide-account-entwurf.jpg" width="360" alt="Entwurf für die Registrierung"></a> | <a href="docs/bilder/view-desktop-login.png"><img src="docs/bilder/view-desktop-login.png" width="360" alt="Login-Seite mit E-Mail, Passwort und Link zum Zurücksetzen"></a> |

| Funktion | Ablauf |
|---|---|
| **Registrieren (Sign Up)** | E-Mail und Passwort eingeben, danach die Adresse über den Link in der E-Mail bestätigen. |
| **Anmelden (Sign In)** | E-Mail und Passwort eingeben. Das Auge blendet das Passwort ein. |
| **Passwort zurücksetzen** | E-Mail eingeben und «Forgot password?» wählen. Der Link in der E-Mail führt zur Seite, auf der man ein neues Passwort setzt. |

**Animation im Button.** Wechselt man zwischen «Sign In» und «Sign Up», dreht sich der Pfeil im Button mit. So sieht man auch dort, dass sich die Funktion geändert hat.

<a href="docs/bilder/view-login-button.gif"><img src="docs/bilder/view-login-button.gif" width="320" alt="Animation: Der Pfeil im Button dreht sich beim Wechsel von Sign In zu Sign Up"></a>

**Animation im Hintergrund.** Hinter der Karte liegt eine ruhige Wand aus grauen Kacheln, ein Echo der Poster-Wand. So merkt man, dass man noch in uftakt ist, und die Karte steht trotzdem im Vordergrund. Fährt man mit der Maus über eine Kachel, blendet dahinter ein unscharfes Poster ein. Auf Touch-Geräten leuchten die Poster von selbst auf, eines nach dem anderen. Ein Klick auf eine Kachel führt zurück zur Startseite.

<a href="docs/bilder/view-login-hover.gif"><img src="docs/bilder/view-login-hover.gif" width="200" alt="Animation: Beim Überfahren blendet in einer grauen Kachel ein Poster ein"></a>



**Einstellungen.** Unter «Settings» verwaltet man Darstellung und Konto.

<a href="docs/bilder/view-desktop-settings.png"><img src="docs/bilder/view-desktop-settings.png" width="320" alt="Einstellungen mit Darstellung, E-Mail, Passwort, Abmelden und Konto löschen"></a>

| Einstellung | Funktion |
|---|---|
| **Appearance** | Helles oder dunkles Design wählen oder die Einstellung des Geräts übernehmen. Die Wahl wird pro Konto im Browser gespeichert. |
| **Email** | Neue Adresse und aktuelles Passwort eingeben. Die Änderung gilt erst, wenn der Link an die neue Adresse bestätigt ist. |
| **Password** | Aktuelles und neues Passwort eingeben. |
| **Sign out** | Auf diesem Gerät abmelden. |
| **Delete account** | Konto und gespeicherte Events löschen. Vorher muss man die Löschung bestätigen. |

Wer die E-Mail ändert, muss das Passwort eingeben, weil Supabase nur die neue Adresse anschreibt. Sonst könnte jemand an einem offenen Gerät das Konto unbemerkt übernehmen. Das Löschen braucht eine Bestätigung, weil es endgültig ist.

Darunter führen Links zu den Nutzungsbedingungen, zur Datenschutzerklärung und zum Impressum. Die E-Mail-Adresse im Bild ist ein Beispiel.

**Favorites.** Wer angemeldet ist, speichert Events mit dem Herz und findet sie unter «Favorites» wieder. Ohne Anmeldung erscheint beim Herz ein Hinweis mit Link zum Login. Zum Stöbern braucht es kein Konto, denn eine Anmeldung am Anfang wäre eine Hürde. Erst das Speichern braucht eines, weil die Favoriten zum Konto gehören und so auf jedem Gerät da sind. Die gespeicherten Events sehen gleich aus wie auf der Wand, damit man nichts neu lernen muss.

<a href="docs/Videos/favoritenfeed.gif"><img src="docs/Videos/favoritenfeed.gif" width="320" alt="Animation: Scrollen durch die gespeicherten Events unter Favorites"></a>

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

Das Frontend spricht direkt mit Supabase, ein eigenes Backend gibt es nicht. Bilder lädt der Browser direkt von Cloudflare R2.

**Hosting und Domain.** Die Domain ist bei Infomaniak registriert, Cloudflare verwaltet sie und leitet auf Janns Server. Dort läuft das Frontend, dazu Scraper und Purge-Script aus dem [Scraper-Repository](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts) als Cron-Jobs (siehe [Hosting und Betrieb](#hosting-und-betrieb)).

### Technologien

| Bereich | Technologie | Aufgabe |
|---|---|---|
| Frontend | Nuxt 4, Vue 3, Tailwind CSS 4 | Gesamte Web-App |
| Datenbank und Auth | Supabase | Events, Favoriten, Login |
| Scraping | Scrapling (Python) | Liest die Programme der Clubs aus (adaptives Scraping) |
| Bilder | Cloudflare R2 | Poster als WebP in mehreren Grössen |
| Aufräumen | Python-Script ([Scraper-Repository](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts)) | Löscht vergangene Events aus Supabase und R2 |
| E-Mail | Resend | Versand der Bestätigungsmails, erlaubt mehr E-Mails |
| Domain | Infomaniak, Cloudflare | Registrierung und DNS |
| Hosting | Janns VPS mit Caddy | Frontend und Cron-Jobs |
| Meldungen | Discord-Webhook | Bericht nach jedem Lauf von Scraper und Purge |

### Warum diese Technologien?

- **Nuxt:** Ein Open-Source-Framework, das wir im Unterricht behandelt haben. So konnten wir auf Bekanntem aufbauen.
- **Tailwind CSS:** Es vereinfacht das Gestalten, weil man Stile direkt im Markup setzt.
- **Scrapling:** Es braucht keine KI, um Websites auszulesen. Ändert sich der Code einer Website, kann es die gesuchten Elemente wiedererkennen und sich anpassen. Bei vielen verschiedenen Club-Websites spart das Unterhalt.

### Warum Supabase?

- **Benutzerfreundlich und gratis:** Die Oberfläche ist einfach zu bedienen, und für Datenbank und Login passt die Gratisversion zu unserem Projekt.
- **Alles in einem:** Datenbank und Login aus einer Hand, ohne eigenen Server dafür.
- **Sicherheit in der Datenbank:** Row Level Security (RLS) regelt den Zugriff direkt in Supabase.
- **Mehr Zeit fürs Frontend:** Dort liegt das Besondere an uftakt.

Mitte Oktober legten wir in einem Branch auch eine Struktur für PocketBase an. Aus den genannten Gründen setzten wir danach auf Supabase.

### Weitere technische Entscheide

**Aufbau.** Ein eigenes Backend haben wir weggelassen, weil das Frontend alles direkt aus Supabase laden kann. So gibt es einen Teil weniger, den wir bauen und betreiben müssen. Da alle Daten erst im Browser dazukommen, braucht es auch keinen Node-Server: uftakt besteht aus statischen Dateien.

**Bilder und E-Mails.** Für die vielen Bilder reichte das Gratis-Angebot von Supabase nicht, deshalb liegen sie in Cloudflare R2. Dort speichern wir sie als WebP in mehreren Grössen. Die Wand zeigt viele Bilder gleichzeitig und bleibt mit den kleinen Varianten flüssig, die schärfere lädt erst beim Öffnen. Die Bestätigungsmails verschickt Resend, weil damit mehr E-Mails möglich sind.

**Alte Events.** Vergangene Events löscht das Purge-Script im [Scraper-Repository](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts), denn auf der Wand nützen sie niemandem und sie belegen Speicherplatz. Anders ist es, wenn der Scraper ein kommendes Event nicht mehr findet: Dann setzt er nur `is_active` auf falsch. Es verschwindet von der Wand, bleibt aber unter «Favorites» sichtbar, damit gespeicherte Events nicht einfach weg sind.

### Hosting und Betrieb

**Hosting.** uftakt läuft auf Janns eigenem VPS. Caddy liefert dort die statischen Dateien aus und kümmert sich um HTTPS.

**Domain.** Registriert ist sie bei Infomaniak, das DNS verwaltet Cloudflare.

**Deployment.** Lokal `npm run generate` ausführen, dann den Inhalt von `.output/public` per SFTP-Programm in den Ordner auf dem VPS laden, den Caddy ausliefert.

**E-Mails.** Die Mails von Supabase (Registrierung bestätigen, neue E-Mail-Adresse bestätigen, Passwort zurücksetzen) verschickt Resend.

**Cron-Jobs.** Beide Scripts liegen im [Scraper-Repository](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts) und laufen auf dem VPS.

| Script                 | Wann          | Aufgabe                                                                                                 |
| ---------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| `venue_scraper.py`     | täglich 04:00 | Liest die Programme der Lokale aus und schreibt neue und geänderte Events in Supabase, die Bilder in R2 |
| `purge_past_events.py` | täglich 05:00 | Löscht vergangene Events aus Supabase und ihre Bilder aus R2                                            |

**Discord.** Nach jedem Lauf schickt jedes der beiden Scripts eine kurze Nachricht in unseren Discord-Kanal. Grün heisst alles in Ordnung, Orange oder Rot zeigt ein Problem an. Bei einem Problem erwähnt die Nachricht zusätzlich `@everyone`, damit es niemand übersieht.

| Script | Inhalt der Nachricht |
|---|---|
| Scraper | Anzahl Events und Lokale, Dauer und Startzeit. Pro Lokal die gefundenen Events oder der Fehler. In Supabase: gespeichert, neu, deaktiviert. Dazu die Liste der neuen Konzerte und alle Warnungen und Fehler. |
| Purge | Wie viele Events gelöscht und wie viele Bilder aus R2 entfernt wurden, bis zu welchem Datum, dazu die Liste der gelöschten Konzerte. Bei einem Problem der Grund und die Warnungen. |

### Datenmodell

In diesem Projekt haben wir vier relevante Tabellen eingerichtet:

**music_events**: Hier werden alle Musik-Events von unserem Scraper hochgeladen und Nutzer rufen diese Events auf

**user_favorited_events**: Hier werden die favoritisierten Events von den Nutzern gespeichert.

**venues**: Hier wird für die Filter-Option "Venues" weitere Informationen abgespeichert; Anzeigename, Stadt und lokale URL zu den Logos im `public/` Folder vom Frontend

**auth.users**: Hier werden die Credentials von den Nutzern gespeichert. Diese Tabelle wird von Supabase zur Verfügung gestellt und läuft über Supabase Auth.

Das ERD-Diagramm:
```mermaid
erDiagram
    auth_users ||--o{ user_favorited_events : "speichert"
    music_events ||--o{ user_favorited_events : "wird gespeichert"
    auth_users["auth.users"] {
        uuid id PK
    }
    user_favorited_events {
        int8 id PK "Identity"
        uuid user_id FK "auth.users.id"
        int8 event_id FK "music_events.id"
    }
    music_events {
        int8 id PK "Identity"
        text venue_name "not null, wie venues.venue_name"
        text title "not null"
        text description
        text image_url
        text event_link
        date date
        time time
        text status "z. B. cancelled, postponed"
        jsonb genre "Liste der Genres"
        timestamptz scraped_at "not null"
        text fingerprint "not null, Venue + Titel + Datum"
        timestamptz first_seen_at "not null"
        timestamptz last_seen_at "not null, letzter Scraper-Lauf"
        bool is_active "not null, nur aktive auf der Wand"
        jsonb image_variants "Breite und URL"
        int4 image_width
        int4 image_height
        text image_source "Bild-URL der Venue"
        text image_etag
        timestamptz image_checked_at
        timestamptz detail_checked_at
    }
    venues {
        text venue_name PK
        text name "not null, Anzeigename"
        text city
        text logo_url
    }
```

Das "Schema Visualizer" von Supabase:

<a href="docs/bilder/supabase_schema.png"><img src="docs/bilder/supabase_schema.png" width="700" alt="Datenbankschema von Supabase"></a>

Die RLS-Policies für die jeweiligen Tabellen sind wie folgt eingerichtet:

**music_events**
- Alle Nutzer können alle Events lesen (SELECT)

**venues**
- Alle Nutzer sehen alle Venues (SELECT)

**user_favorited_events**
- Authentifizierte Nutzer können eigene Favoriten lesen (SELECT)
- Authentifizierte Nutzer können Events favoritisieren (INSERT)
- Authentifizierte Nutzer können eigene Favoriten löschen (DELETE)

**auth.users**
- Ist eine Tabelle, die von Supabase verwaltet wird, hierzu können wir die RLS-Policies nicht verwalten



### Aufbau des Frontends

| Datei | Aufgabe |
|---|---|
| `app/pages/index.vue` | Lädt die Events und verbindet Filter und Wand |
| `app/components/EventCanvas.vue` | Bindet die Poster-Wand in Vue ein, Favoriten |
| `app/canvas/engine.js` | Poster-Wand: Raster, Kamera, Gesten, Fokus, Vorschau |
| `app/canvas/sheet.js` | Kachel und Infokarte eines Events |
| `app/canvas/events.js` | Bereitet die Daten aus Supabase für die Wand auf |
| `app/components/NavigationBar.vue`, `EventFilter.vue`, `FilterSelect.vue`, `IslandPanel.vue` | Navigation und Filter |
| `app/composables/useEventFilter.js` | Logik der Filter und Zähler |
| `app/utils/posterUrl.ts`, `posterPreload.ts` | Wahl und Vorladen der Bildgrösse |
| `app/utils/venues.js` | Name, Stadt und Logo der Lokale |
| `app/pages/feed.vue`, `account.vue`, `login.vue`, `register.vue`, `confirm.vue`, `reset-password.vue` | Favoriten und Konto |

### Wie die Poster-Wand funktioniert

**Endlose Fläche.** Die Events liegen nach Datum sortiert in höchstens 12 Spalten. Jedes kommt in die gerade kürzeste Spalte. Jede Spalte wiederholt sich in ihrem eigenen Rhythmus, und die Spalten wiederholen sich seitlich. Gezeichnet werden nur Kacheln im sichtbaren Bereich und knapp darum herum.

**Bewegung.** Ziehen, Schwung und Kamera sind selbst programmiert, ohne Bibliothek. Maus, Touch und Trackpad lösen dieselben Bewegungen aus. Mit der Tastatur geht es über die Pfeiltasten, `Esc` schliesst ein Event. Von Hand zoomen kann man nur auf dem Handy, und nur etwas heraus.

**Vorschau ohne Hover.** Mit der Maus erscheinen Titel und Datum, sobald der Cursor über einer Kachel steht. Auf Touch-Geräten übernimmt das ein unsichtbarer Kreis mit 60 px Radius in der Mitte der freien Fläche. Beim Ziehen zeigt immer die Kachel, die der Mitte am nächsten ist, ihre Vorschau. Sie wechselt erst, wenn eine andere Kachel deutlich näher liegt. So flackert nichts, wenn eine Lücke durch die Mitte zieht.

**Bilder.** Die Wand lädt nur die kleinste Variante jedes Posters. Erst beim Anklicken lädt die App eine schärfere, im Normalfall höchstens 1100 px breite Version. Das passiert, während das Poster in die Mitte gleitet.

**Favoriten.** Das Herz reagiert sofort, gespeichert wird im Hintergrund. Schlägt das Speichern fehl, springt es zurück und eine Meldung erscheint.

### Scraper

Der Scraper liegt im eigenen Repository **[stuw1_hs26_uftakt-scripts](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts)**. Darin:

| Datei | Inhalt |
|---|---|
| `venue_scraper.py` | Der Scraper: liest die Programme der Lokale aus, schreibt die Events in Supabase und die Bilder in R2, schickt die Meldung an Discord |
| `venues.toml` | Die Lokale (zurzeit 29): Adresse des Programms und Selektoren, wo Titel, Datum, Bild und Text stehen |
| `purge_past_events.py` | Das Purge-Script: löscht vergangene Events aus Supabase und ihre Bilder aus R2 |
| `venue_events_deleter.py` | Löscht alle Events eines Lokals samt Bildern, zum Debuggen |
| `README.md` | Anleitung zu Installation, Aufruf und allen Optionen der drei Scripts und von `venues.toml` |
| `env.example` | Vorlage für die Zugangsdaten (Supabase, R2, Discord) |

#### Ablauf

Der Scraper läuft jede Nacht um 04:00 auf dem VPS:

1. Pro Lokal lädt er die Programmseite, wo nötig in einem Browser, und findet darin die Events: über die Selektoren aus `venues.toml`, über strukturierte Daten (schema.org) oder über eine automatische Erkennung.
2. Fehlt etwas, zum Beispiel die Beschreibung, liest er die Seite des einzelnen Events.
3. Er vereinheitlicht Datum, Zeit, Status (abgesagt, verschoben, ausverkauft) und Genres und lässt vergangene Events weg.
4. Die Poster lädt er herunter, wandelt sie in WebP mit 400 und 800 px Breite um und legt sie in R2 ab.
5. Er schreibt die Events in die Tabelle `music_events` und schickt eine Meldung an Discord.

#### Umgang mit Fehlern

| Fall | Was der Scraper macht |
|---|---|
| Ein Lokal schlägt fehl | Die anderen laufen weiter. Die Events des Lokals in Supabase bleiben, wie sie waren, und Discord meldet den Fehler mit `@everyone`. |
| Ein Event verschwindet aus dem Programm | Es wird nicht gelöscht, sondern auf `is_active = false` gesetzt. So bleiben die Favoriten erhalten. |
| Ein Lokal liefert plötzlich viel weniger Events | Sind es weniger als halb so viele wie aktiv (ab 6 aktiven), deaktiviert er nichts. Wahrscheinlich ist dann die Seite kaputt und nicht das Programm leer. |
| Titel oder Datum ändern sich | Über den Link erkennt er das Event wieder. Die Zeile und die Favoriten bleiben. |
| Eine Website wird umgebaut | Scrapling sucht das Element, das dem bisherigen am ähnlichsten ist, und das Log schlägt einen neuen Selektor vor. |
| Ein Bild lässt sich nicht laden | Das Event erscheint ohne Bild, nie mit einem Link auf den Server des Lokals. |

Die Details stehen im [README des Scrapers](https://github.com/hslukastanisic/stuw1_hs26_uftakt-scripts#readme).

Unsere Erfahrungen mit Scrapling sind positiv. Scrapling ist ein sehr moderner Framework und 95% der Venue-Sonderheiten lassen sich lösen. Der Scraper musste mit weiteren gescrapten Venues immer wieder mit weiterem Code ergänzt werden, aber das ist in Ordnung.

Wir haben auch Crawl4AI angeschaut, ein AI-Web Scraping Framework. Aber nachdem wir sowohl Crawl for AI als auch Scrapling getestet haben, ist uns aufgefallen, dass wir keinen AI-Web Scraper brauchen, da Scrapling uns alles liefert, was wir brauchen. Es würde auch enorm viel Kosten auftauchen in Form von AI-Tokens, die wir uns nicht leisten können.

### Rechtliche Fragen

Rechtlich ist uftakt der heikelste Teil des Projekts. Wir haben mit den Lokalen bisher nicht abgesprochen, dass wir ihre Programme auslesen und ihre Bilder zeigen. Auch die Bildrechte sind nicht geklärt: Sie liegen je nach Bild beim Lokal, bei der Fotografin oder dem Fotografen oder bei einer Agentur. Selbst wenn ein Lokal zustimmt, darf es ein Bild also nicht in jedem Fall weitergeben.

| Risiko | Bedeutung | Grundlage im URG |
|---|---|---|
| Rechtekette | Die Rechte an Bandfotos liegen meist bei Fotografinnen und Fotografen, nicht bei den Clubs. | Art. 10 Abs. 2 lit. c |
| Jedes Foto zählt | Seit 2020 sind auch einfache Fotos geschützt. | Art. 2 Abs. 3bis, Art. 29 |
| Kein Freipass | Auch ein nicht kommerzielles Projekt darf Bilder nicht einfach öffentlich zeigen. | Art. 19 |
| Abmahnung | Agenturen können Unterlassung und Schadenersatz fordern, vorsätzliche Verletzungen sind strafbar. | Art. 62, Art. 67 |

Datum, Ort und Name eines Events sind dagegen Fakten und weniger heikel. Das automatische Auslesen ganzer Programme bleibt trotzdem eine Grauzone, weil es gegen die Nutzungsbedingungen der Websites oder das Lauterkeitsrecht verstossen kann.

Wir vermuten, dass viele Lokale nichts dagegen hätten. uftakt verkauft nichts und führt über den Link direkt zu ihrer Website und ihren Tickets. Sie bekommen also zusätzliche Aufmerksamkeit ohne Aufwand. Gefragt haben wir sie aber noch nicht, und für Fotograf:innen und Agenturen gilt dieser Vorteil nicht: Sie verdienen an ihren Bildern und nicht an den Tickets.

uftakt ist deshalb heute ein Studienprojekt und kein fertiges Angebot. Die Events verlinken auf die Originalseite des Lokals. Wer Rechte an einem Inhalt hat, kann ihn über die Adresse in den Nutzungsbedingungen und im Impressum entfernen lassen. Das ersetzt aber keine Einwilligung. Vor einem richtigen Betrieb müssten wir:

1. die Lokale anfragen und ihr Einverständnis für Daten und Bilder einholen,
2. mit ihnen klären, welche Bilder sie weitergeben dürfen,
3. bei ungeklärten Rechten nur den Titel zeigen. Die Kacheln ohne Bild gibt es dafür schon.

---

## 4. Reflexion

### Herausforderungen

| Herausforderung | Was wir daraus gelernt haben |
|---|---|
| **Eine Idee und ihre Form finden.** | Die Ideenfindung war anspruchsvoll. Wir mussten den Prozess zweimal öffnen, zuerst für die Idee, dann für die Darstellung. |
| **Wie eine Web-App als Ganzes funktioniert.** | Wir haben Einblick in die Architektur gewonnen, vom Scraper über Datenbank und Bildspeicher bis zu Hosting und Domain. |
| **Jede Club-Website ist anders aufgebaut.** | Jede Quelle braucht eigene Anpassungen. |
| **Flüssiges Scrollen mit vielen Bildern.** | Kleine Bildvarianten laden, nur Sichtbares zeichnen. |
| **Das Format der Bilder ist vorher unbekannt.** | Die Masse gehören in die Datenbank. Fehlen sie, schätzt die App das Format und misst nach, sobald das Bild geladen ist. |
| **Die Auflösung der Bilder hängt von den Lokalen ab.** | Wir können nur die Qualität zeigen, die ein Lokal hochlädt. Dafür haben wir keine Lösung gefunden, einzelne Poster bleiben deshalb unscharf. |
| **Auf dem Handy gibt es keinen Cursor und damit kein Hover.** | Die Bewegung der Wand kann den Cursor ersetzen: Ein unsichtbarer Kreis in der Mitte löst die Vorschau aus. |
| **Die Rechte an Daten und Bildern sind nicht geklärt.** | Wir haben die Lokale nicht vorab angefragt. Nächstes Mal würden wir das vor dem ersten Scraper tun, weil die ganze Idee davon abhängt. |
| **Grenzen der Gratis-Angebote.** | Bilder und E-Mails brauchten separate Dienste, darum kamen Cloudflare R2 und Resend dazu. |
| **Favoriten liessen sich scheinbar löschen, blieben aber bestehen.** | Supabase meldet keinen Fehler, wenn eine RLS-Regel fehlt. Die Regeln fürs Lesen und Löschen gehören von Anfang an dazu. |
| **Viele Branches und mehrere Versionen der Event-Tabelle.** | Die Wechsel zwischen `events`, `eventsnew` und `eventstwo` haben Zeit gekostet. Nächstes Mal würden wir Branches früher zusammenführen und bei einer Tabelle bleiben. |
| **Experimentell und trotzdem bedienbar.** | Bekannte Gesten wie Ziehen und Antippen machen eine ungewohnte Oberfläche verständlich. |

### Persönliche Learnings

**Sandro:** In diesem Projekt habe ich zum ersten Mal mit einem Framework programmiert und dabei gelernt, wie ein Nuxt-Projekt aufgebaut ist. Auch Supabase war neu für mich, inzwischen habe ich es auch in privaten Projekten eingesetzt. Das Frontend habe ich parallel mit Claude programmiert. So kam ich schnell voran, aber nicht jeden Teil des Codes habe ich so tief verstanden, wie ich es gerne hätte. Nächstes Mal würde ich früher ins Projekt starten, damit mehr Zeit bleibt, um tiefer ins Programmieren einzusteigen und den Code wirklich zu verstehen.

**Jann:** In diesem Projekt habe ich viel über Softwarearchitektur und die ganzen technischen Bereiche hinter einer Webseite gelernt und konnte mein Wissen und meine Einschätzungsgabe somit verbessern. Zudem habe ich einen neuen Designprozess durchlaufen in Zusammenarbeit mit KI, in dem ich einen Figma-Prototypen designt habe, das dann von KI bauen lassen habe und danach zusammen mit KI kleine Änderungen vorgenommen habe.

**Luka:** Ich habe vorallem die Infrastruktur rundum so ein Web-Projekt kennengelernt, vorallem Supabase als Backend und Cloudflare R2 als Object-Storage. Weitere technische Kleinigkeiten wie DNS bei Cloudflare und Resend als SMPT-Anbieter habe ich auch gelernt, dass es diese Produkte gibt. Am Ende hat mich mega fasziniert, wie alles miteinander arbeitet. Aus den Inputs von Nick und vom Jann's technischen Wissen vorallem bei Hosting konnte ich viel profitieren.

### Tools

| Zweck | Tools |
|---|---|
| Ideen, Planung und Festhalten des Prozesses | Miro |
| Design | Figma, Claude |
| Entwicklung | GitHub, VS Code, Claude |

### Ausblick

- **Mehr Quellen:** zuerst alle geplanten Lokale in Zürich, Bern und Luzern, später möglichst viele in der ganzen Schweiz, mit einer Überwachung, die meldet, wenn sich eine Website ändert.
- **Neue Funktionen:** Vorschläge aus den Favoriten, Kalender-Export, Erinnerungen, Infos zu den Künstler:innen und ein Radio mit Musik der kommenden Acts.
- **Betrieb:** rechtliche Abklärungen, Finanzierung, mögliche Einnahmen und allenfalls eigene Apps.

Installation und Start stehen im [README](README.md).

---

## 5. Quellen und Hilfsmittel

- **Frameworks und Bibliotheken:** [Nuxt](https://nuxt.com), [Vue](https://vuejs.org), [Tailwind CSS](https://tailwindcss.com), [Nuxt Image](https://image.nuxt.com), [Nuxt Supabase](https://supabase.nuxtjs.org), [Scrapling](https://github.com/D4Vinci/Scrapling)
- **Dienste:** Supabase, Cloudflare, Resend, Infomaniak
- **Bilder im Designprozess:** Moodboards und Prototypen enthalten Bilder Dritter. Die Rechte liegen bei den jeweiligen Urheberinnen und Urhebern.

### Einsatz von KI

Für dieses Projekt haben wir KI eingesetzt:

- **Frontend:** Einen grossen Teil des Nuxt-Codes haben wir mit KI geschrieben.
- **Scraper:** Der Scraper ist mit Hilfe von KI entstanden.
- **Design:** Bei den Design-Prototypen haben wir KI gebraucht.
- **Technische Fragen:** Bei gewissen technischen Fragen haben wir KI zurate gezogen.
