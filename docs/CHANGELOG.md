# Historia wersji
## 2.14.0 — 02.01.2027 · UC-021 (#13)
Top 10 Artura: osiem ręcznie wskazanych lokali w raporcie połączonym z aktualną bazą, zdjęcia gdzie dostępne, tabela i karty mobilne. Bez rankingu i zmian wyborów.
## 2.13.0 — 02.01.2027 · UC-020 (#12)
Plan oglądania: trzy tygodnie i 12 wskazanych lokali, statyczne tabele z kartami na mobile; dane z dwóch istniejących JSON, bez prywatnych informacji i zmian ocen.
## 2.12.0 — 02.01.2027 · UC-019 (#11)
Dziennik oględzin w sekcji Mieszkania: statyczna tabela z widokiem kart na telefonie, datowane opinie, trzy decyzje; aktualizacja przez GPT. Niezależny od bazy i wycofanego modułu komentarzy.
## 2.11.0 — 02.01.2027 · UC-018 (#10)
Wspólny responsywny sidebar, statyczne linki z oznaczeniem bieżącej strony, katalog raportów i dokumentacji na wszystkich stronach. Zachowane adresy, dane, oceny i procesy.
## 2.10.0 — 02.01.2027 (#9)
Metraż do 20 pkt, wyjątki poniżej 100 m², aktualizacja ocen ręcznych Wybranych i osobny raport AI 02 z rozwijanymi wynikami 64 ofert. AI 01 bez zmiany ocen.
## 2.9.2 — 02.01.2027 · UC-017 (#7)
Korekta raportu AI: wykluczono Wolę i Śródmieście, zmieniono tytuł i datę, dodano trzy ocenione oferty z Bielan i Ursusa. Zachowano 10 propozycji, dotychczasowy URL i pozostałe oceny, bez zmian danych, wyborów i kryteriów globalnych.
## 2.2.1 — 21.12.2026 (plan publikacji)
W trzech tabelach ofert (Wybrane, Spełniające kryteria, Wszystkie) kliknięcie każdego nagłówka danych przełącza porządek rosnący/malejący, liczby sortowane numerycznie, braki na końcu, remisy po ID. Domyślnie metraż malejąco. Kolumna Akcje i kolejność artykułów Wiedzy bez sortowania. Kontrola aktualności ofert tylko w Wybranych w istniejącym cyklu.
## 2.2.0 — 21.12.2026 (plan publikacji)
Zakładka Wiedza: trzykolumnowa tabela z Markdown, cykle i linki do badań; bez zmian kryteriów i bazy.
## 2.1.0 — 19.12.2026
Selekcja ręczna z Excela, trzy chipsy radio, tagi i powody; odrzucenia wykluczone z kryteriów, zachowane w bazie. 52 dopasowane URL-e (53 rekordy: 41 odrzuconych, 6 najlepszych, 6 do zdecydowania). Dwa URL-e Literackiej bez dopasowania; jedna para odrzuconych ma wspólny URL, jeden preferowany URL ma dwa istniejące rekordy — wybrano ID z podstawowym URL. DOM-0020 przeniesiono z głębokiej rezerwy do najlepszych. Bez rankingu i zmian harmonogramu.
## 19.12.2026 — harmonogram utrzymania
Poniedziałek i piątek: import 06:00, kontrola 06:15 (tylko status), synchronizacja 06:30 wyłącznie przy zmianach lub zaległym wdrożeniu. Aktualizacja na żądanie zachowana; analizator wyłączony. Portal dostępny stale.
## 2.0.0 — 19.12.2026 (plan publikacji)
Uproszczenie: DOT wyłącznie nowe oferty, walidator, trzy identyczne tabele sortowane po metrażu, jeden HTML, wybrane od zera, cztery statusy, opisy widoków, dokumentacja use cases, izolowane testowe dane. Analizator, TOP 20 i głęboka analiza zamrożone. Dashboard, dokumentacja, wizja, historia wersji pozostają.
## 1.x — do 18.12.2026
Pięć JSON, ranking rodzina-5, TOP 20, audyty i oddzielny szablon. Pełne wcześniejsze wydania w Git i archiwalnych dokumentach. Powrót możliwy na żądanie, bez utraty zapisanych analiz.

- Audyt migracji: zachowano 11 historycznych oznaczeń „Do zadzwonienia” i ich powody w DOM-wybory.json; lokal może spełniać podstawowe kryteria mimo oznaczenia do telefonu.



## 22.12.2026
Porównanie 01 — samodzielny raport HTML trzech ofert, dostępny z nawigacji produkcyjnej.

## 23.12.2026 · Import i kryteria
Publiczny szablon ofert v1, polecenie dla AI i opis progów z konfiguracji. Import ręczny przez GPT.

## 23.12.2026 · v2.3
Dodano mapę architektury, granice ról, kontrakty przyszłych 3A/3B i odczyt progów 1B ze wspólnej konfiguracji. Bez migracji danych i zmian harmonogramów.

## 2.4 · 24.12.2026
Foldery według odpowiedzialności, odrębne reguły kwalifikacji, schemat i korekty importu. Wspólny cykl kontroli i publikacji, kontrola treści po wdrożeniu. Analiza ma tylko puste katalogi.

## 24.12.2026 · UC-011
Publiczne polecenie z regułami i przykładem, validator.json z konfiguracji, import.schema.json jako kopia offers-v1. Kontrola WWW obejmuje pakiet i obie podstrony.

## 24.12.2026 · UC-011 · Duplikaty
Ujednolicono instrukcję AI i opis importu z regułą URL. Dodano testy znanych, nowych i mieszanych wpisów bez zmiany modelu danych.

## 24.12.2026 · UC-013 · Audyty
Opublikowano cztery ręczne audyty pilotażowe w osobnej zakładce z metodologią HQI + Place Standard (osiem obszarów i cztery kolory), porównaniem ze stanem referencyjnym, SWOT oraz instrukcją uruchomienia na żądanie i utrzymania. Zachowano Porównanie 01. Bez rankingu, osobnej warstwy personalnej, zmian danych, harmonogramu ani uruchomienia Analizatora.

## 2.4.1 · 24.12.2026 · UC-011 · Import i kryteria
Przeniesiono generowanie pełnej treści import.html do budowy wydania. Instrukcja, kryteria, schemat i przykład są czytelne bez JavaScriptu; wszystkie pochodzą z dotychczasowych źródeł. Bez zmian importera i danych. Dodano krótki opis przeznaczenia i wersję w nagłówku strony. Polecenie AI doprecyzowano o zakres źródeł i zakaz zgadywania.

## 2.4.2 · 24.12.2026 · UC-011 · Trzy kanały wyszukiwania
Wspólna baza i trzy gotowe prompty generowane statycznie przy budowie portalu. Rozdzielono duże portale, alternatywne źródła i rynek pierwotny. Zachowano szybki filtr, trzy grupy dzielnic dla pierwszego kanału i swobodę odkrywania źródeł w drugim. Bez zmian kryteriów, schematu, importera, danych, deduplikacji, harmonogramu ani pozostałych widoków.

## 2.4.3 · 24.12.2026 · UC-011
Import zewnętrzny pomija błędne rekordy z diagnostyką i zachowuje poprawne. Dodano --simulate oraz last_import i import_id przy przyroście. Bez zmian progów i deduplikacji.

## 24.12.2026 · UC-014 · Porównanie AI
Dodano statyczne porównanie pełnych TOP 10 GPT i Gemini w dwóch kolumnach, datę, klikalne tytuły i link z nawigacji. Bez zmian danych ani automatyzacji.

## 2.5.0 — 31.12.2026 · DR-01
DOM-01/03/04/05/06/11/13. Statyczne widoki z linkami w tytułach. Wybrane domyślnie, Wszystkie z filtrem kwalifikacji, Raporty z miejscem na nowe zestawienia i archiwum, Wiedza, Portal z narzędziami.
DOM-07/08. DOT, import nowych ofert i filtr korzystają z nowych progów. Cena ogłoszenia do 20 000 zł/m² bez doliczania garażu. Minimum 4 pokoje poniżej 100 m², od 100 m² minimum 3 bez sprawdzania przebudowy.
Zachowujemy historię, dwie kolumny i treść Wiedzy. DOM-09/10 odroczone.


## 2.6.0 · 01.01.2027
UC-008 aktywny wyłącznie na żądanie. 17 ocen w konfiguracji portalu. Wybrane pokazują gwiazdki, plusy, minusy i braki. Automatyczna publikacja zachowuje oceny bez ponownej analizy. Poprzedni ranking pozostaje wyłączony.

## 2.7.0 · 01.01.2027 · [Issue #3](https://github.com/nowinskionline/dom-2027/issues/3)
Wycofano komentarze użytkownika i lokalne notatki z UI, eksportu, synchronizacji oraz Pages. Historyczny JSON zachowano w archive/; build korzysta z dwóch aktywnych JSON. Opisy ofert, oceny AI, uzasadnienia wyborów i flagi pozostają. Discovery w GPT; zaakceptowane PBI w GitHub Issues; Portal → Backlog. Dodano TC-02.

## 2.8.0 — 01.01.2027 · #5
Kalibracja 17 ocen. Cena 20 pkt, usunięto ciszę, układ ma cztery niezależne składniki. Kompletność steruje kolejnością Wybranych. Dopłaty przeniesiono do ceny. W E4, F71 i przy Alternatywy nie przyznano punktów za niepotwierdzone sypialnie. Bez zmian bazy i ręcznych wyborów.

## 01.01.2027 · UC-016 · Reguły biznesowe (#4)
Dodano statyczne opisy etapów i macierz decyzji oraz Markdown dla AI. Progi importu z konfiguracji. Bez zmiany danych, ocen i harmonogramów.


## 01.01.2027 · UC-004 · Zakres wyszukiwania DOT
Doprecyzowano, że elevator_or_ground ogranicza wyłącznie kwalifikację w portalu. DOT ma wyszukiwać również lokale bez windy, Walidator przyjmuje je na dotychczasowych zasadach. Bez zmiany kodu, progów, bazy i harmonogramów.


## 2.9.0 — 01.01.2027 · #7
Osobny raport Wybrane przez AI z 10 ocenami. Najnowszy raport dostępny przy ręcznych wyborach, pełna lista w Raportach.

## 2.9.1 — 02.01.2027 · UC-008
Jednorazowy przegląd 17 ręcznych wyborów i 10 pozycji raportu AI. Uzupełniono źródła, układy, otoczenie i koszty. DOM-0103 pozostaje w raporcie bez oceny z uwagi na użytkowe przeznaczenie. Wagi bez zmian.
