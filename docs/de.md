# NYT Games

NYT-Statistiken zu Wordle, Spelling Bee und Connections: Serien, gespielte Spiele.

Cloud-Integration, weltweit nutzbar. Sie liest Ihre Statistiken vom Spieledienst der New York Times, wie die Home-Assistant-Integration „NYT Games".

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **NYT Games** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

1. Melden Sie sich in Ihrem Browser bei [nytimes.com](https://www.nytimes.com) an.
2. Öffnen Sie die Entwicklertools (F12), dann **Speicher** (oder **Anwendung**) > **Cookies** > `https://www.nytimes.com`, und kopieren Sie den Wert des Cookies `NYT-S`.
3. Fügen Sie ihn im Feld **NYT-S-Cookie** der Integration ein und speichern Sie. Der Wert wird als Geheimnis gespeichert und nie protokolliert.
4. Klicken Sie auf **Verbindung testen**. Das Cookie läuft irgendwann ab: Fügen Sie ein neues ein, wenn die Integration meldet, dass es abgelehnt wurde.

Das **Aktualisierungsintervall** (mindestens 5 Minuten, standardmäßig 15) legt fest, wie oft die Statistiken gelesen werden.

## Verwendung

Öffnen Sie den Tab Entdeckung und fügen Sie die drei Geräte hinzu: **NYT Wordle**, **NYT Spelling Bee** und **NYT Connections**. Ihre Merkmale sind schreibgeschützte Zähler:

- Wordle und Connections: aktuelle Serie, beste Serie, gespielte Spiele, gewonnene Spiele.
- Spelling Bee: begonnene Rätsel, gefundene Wörter, gefundene Pangramme.

## Szenen und Dashboards

- **Auslöser**: _Spiel gespielt_ (ein neues Spiel wurde erkannt, mit `game`, `games_played`, `current_streak`) und _Serie verloren_ (die Wordle- oder Connections-Serie ist gesunken, mit `game`, `previous_streak`). Sie lösen bei der Aktualisierung aus, die die Änderung sieht, nie direkt nach einem Neustart.
- **Aktion**: _NYT-Games-Statistiken aktualisieren_ liest ein Spiel oder alle sofort und liefert die Zahl der aktualisierten Spiele und die beiden Serien. Sie löst keine Auslöser aus: Das übernimmt die nächste reguläre Aktualisierung.
- **Widget**: _NYT Games_ zeigt live die Wordle- und Connections-Serien und die Spelling-Bee-Wörter, mit einem Aktualisieren-Knopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-nyt-games/issues).
