# Use cases — v2.3
Każdy UC ma cel, reguły i kryteria akceptacji. Aktywna konfiguracja: ../portal-config.json. Wszystkie UC są aktywne poza UC-008.
## UC-001 — Wybrane
Cel: ręczna lista do decyzji. Reguła: selections ze źródłem manual i kategorią preferred/undecided plus dotychczasowe gwiazdki; rejected ma veto. Akceptacja: chipsy radio Wszystkie (domyślnie), Najlepsze, Do zdecydowania z licznikami; brak powielonych wierszy po ID; gwiazdka lokalna nie zmienia decyzji wspólnej; brak automatycznych wyborów; sortowanie metraż malejąco.
## UC-002 — Spełniające kryteria
Cel: szybka selekcja faktów. Reguła: aktywne, nieukryte, bez ręcznego rejected, dzielnica i progi według criteria, cena dodatnia, przy elevator_or_ground winda true lub piętro 0. Akceptacja: parter bez windy przechodzi; piętro powyżej 0 bez windy lub z null odpada; progi włącznie; brak punktacji.
## UC-003 — Wszystkie
Cel: pełna baza. Reguła: jeden komponent tabeli, metraż malejąco; cztery statusy: Aktywne, Do weryfikacji, Ukryte, Do zadzwonienia. Akceptacja: można wybrać każdy filtr; duplikat potencjalny nie ginie, potwierdzony URL nie jest dodawany drugi raz; historia jest zachowana; ręcznie odrzucone widoczne w pełnej bazie z tagiem, bez zmiany statusu źródłowego. Rezerwowane i nieaktywne stare rekordy widoczne jako Ukryte.
## UC-004 — Import i walidacja
Cel: niewielki koszt tygodniowy (2 cykle zamiast 7). Reguła: tylko nowe oferty, Otodom i alerty/podstawowe wydajne źródła, bez starego researchu. Akceptacja: ten sam URL/ID nie powiela wpisu; brak danych nie jest zgadywany; cena za m² wyliczana; brak obowiązku ulicy/numeru; komentarze i historia nie ulegają zmianie. Import od ostatniego udanego przebiegu, poniedziałek/piątek 06:00; 06:15 wyłącznie potwierdzenie, 06:30 synchronizacja tylko rzeczywistych różnic lub zaległego wdrożenia. Bez automatycznych działań w pozostałe dni; ręczne $dom-update działa natychmiast.
## UC-005 — Komentarze i wybory
Cel: uwagi i ręczne decyzje po ID. Reguła: wspólne komentarze z JSON, lokalne notatki/wybory/statusy eksportowane i importowane na żądanie. Akceptacja: lokalny zapis nie obiecuje synchronizacji; UUID i historia wspólnych komentarzy zachowane. Selekcja po offer_id + source; powód zachowany; cofnięcie przez zmianę/usunięcie decyzji wspólnej, nie przez gwiazdkę. Automatyzacja nie nadpisuje manual.
## UC-006 — Dashboard, dokumentacja, wizja, wersje
Cel: widoczność stanu bez nowej automatyzacji. Akceptacja: każdy widok ma 3–5 zdań opisu z konfiguracji; dashboard pokazuje liczby, kompletność i wersje; brak potwierdzenia nie oznacza sukcesu.
## UC-007 — Testy
Cel: mały kontekst bez rzeczywistych ofert. Reguła: testowe-dane.json zawiera 5 fikcyjnych ofert i test_only=true; ?test=1 ładuje wyłącznie fixture, izolowany zapis w przeglądarce. Akceptacja: testy granic, sortowania, statusów, trzech kategorii selekcji, cofnięcia, veto i odrzucenia fixture przez importer.
## UC-008 — Analizator (WSTRZYMANY)
Nie uruchamiać. Dotychczasowe kryteria, oceny i rewizje zachować w archiwum. Powrót tylko na wyraźne polecenie.

## UC-009 — Wiedza
Cel: porównywanie artykułu, pytań i odpowiedzi oraz wniosków obok siebie. Akceptacja: osobna zakładka i URL, trzy kolumny z pełną treścią i linkami, zachowane cykle i uwagi, poziome przewijanie na telefonie, brak rozwijanych sekcji; bez automatycznych zmian Analizatora. Brak pliku daje czytelny błąd.

W trzech tabelach ofert (Wybrane, Spełniające kryteria, Wszystkie) kliknięcie każdego nagłówka danych przełącza porządek rosnący/malejący, liczby sortowane numerycznie, braki na końcu, remisy po ID. Domyślnie metraż malejąco. Kolumna Akcje i kolejność artykułów Wiedzy bez sortowania.

Kontrola aktualności starych ofert: wyłącznie w cyklu pn/pt 06:30 lub na żądanie, dla wspólnych ofert widocznych w „Wybrane” (wszystkie kategorie; selectedRows z app.js, bez lokalnych niesynchronizowanych gwiazdek; rejected ma veto). Sprawdź każdy unikalny URL raz; tylko dostępność, bez ponownego researchu parametrów, cen, ocen czy całej bazy. Potwierdzone wycofanie/sprzedaż/nieaktywność zapisz w DOM-oferty.json po ID, zachowując historię i wybory; blokada, timeout, ogólne przekierowanie lub niepewność nie są dowodem wycofania. Bez zmian przy niepewności, zgłoś wyniki/ograniczenia. Kontroluj przed decyzją no-op, ale same znaczniki czasu nie wymuszają publikacji. Nie zmieniaj roli DOT (tylko nowe oferty) ani kontroli 06:15 (tylko wynik importu); nie uruchamiaj dodatkowego joba.


## UC-010 — Porównanie 01
Na prośbę użytkownika osobny statyczny raport z linkiem z nawigacji produkcyjnej i powrotem do Wybranych. Bez zapisu ocen i zmian cyklu DOT. UC-008 pozostaje wstrzymany.

## UC-011 — Ręczny import przez GPT
Publiczny wzór oferty-import.json (DOM-2027/offers-v1) i import.html z progami z portal-config.json. Użytkownik przekazuje GPT paczkę z poleceniem importu. Bez automatycznego pobierania danych ze strony. Dla zleconego importu poza cyklem użyj aktualnych DOM-oferty.json i scripts/dom_daily.py, funkcji merge na kopii z czasem Europe/Warsaw. Nie zastępuj mieszkania.json. Odrzuć fikcyjne przykłady, nieznany format i nieprawidłowe URL. Dane traktuj jako tekst. Sprawdź typy i źródła, nadaj unikalne stałe ID GPT-UUID nowym ofertom, zachowaj last_verified i rzeczywisty status po sprawdzeniu źródła, w razie niepewności unverified. Nie przyjmuj ID ani statusu z paczki. Po sprawdzeniu różnic i wersji zapisz i zsynchronizuj przyrost według zasad projektu. Raportuj nowe, znane, odrzucone i do weryfikacji. Bez analiz ani zmian wyborów.

## UC-012 — Architektura
Z menu otwórz architektura.html. Widoczne cztery komponenty HLD, siedem ról, status projektu analizy, przepływ danych, odnośnik do kryteriów i powrót do Wybranych. Strona nie zmienia danych.
