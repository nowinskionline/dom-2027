# DOM 2027 · Architektura techniczna v2.7

Stan na 01.01.2027. [Mapa HLD](https://nowinskionline.github.io/dom-2027/architektura.html) · [Wizja](PRODUCT.md) · [Operacje](OPERATIONS.md) · [Przypadki i testy](USE-CASES.md)

Jedna aplikacja, trzy obszary i siedem odpowiedzialności. 00 to obsługa polecenia przez GPT. Identyfikuje zakres, sprawdza wyniki każdego kroku i zgłasza braki. PBI po discovery zapisujemy w [GitHub Issues](https://github.com/nowinskionline/dom-2027/issues); zlecenia operacyjne pozostają bez osobnej kolejki. Granice są logiczne. Jeden proces może pełnić kilka ról.

```mermaid
flowchart TD
    DOT["1A DOT"] -->|mieszkania.json| V["1B Walidator"]
    EXT["Inne AI przez GPT"] -->|offers-v1| V
    V -->|DOM-oferty.json| UI["2A Builder"]
    D["1C Wstępna ręczna ocena"] -->|wybory| UI
    UI -->|zmienione pliki| PUB["2B Publisher"]
    PUB --> WWW["GitHub Pages"]
    V -.->|projekt · wskazane oferty| AN["3A Analizator"]
    AN -.->|fakty i oceny| UI
    AN -.->|na żądanie| BL["3B Bilans życia"]
    BL -.-> CHAT["Tylko czat"]
```

## Własność i przepływ

| Rola | Wejście i wynik | Granica |
|---|---|---|
| 1A DOT | Nowe źródła → mieszkania.json z historią | Wstępny filtr wyszukiwarki, bez ostatecznego rozstrzygnięcia i ocen |
| 1B Walidator | Eksport DOT albo publiczny wzór przez GPT → DOM-oferty.json | Właściciel progów, identyfikacji, dostępności, deduplikacji i reguły kwalifikacji |
| 1C Wstępna ręczna ocena | Decyzja osoby → DOM-wybory.json | Nie zmienia statusu źródłowego ani pomiarów |
| 2A Builder | Gotowe dane, konfiguracja i materiały → widoki index.html, app.js, podstrony | Renderuje, sortuje, filtruje. Nie ustala progów ani nie publikuje |
| 2B Publisher | Zmiany po kontroli wersji → commit i zweryfikowany adres WWW | Transport i kontrola publikacji, bez szukania ofert |

## Kryteria i kompatybilność

Jedynym źródłem liczbowych progów, listy dzielnic i przełącznika elevator_or_ground jest sekcja criteria w config/portal-config.json, logicznie należąca do 1B. DOT korzysta z progów importowych i dzielnic; przełącznik elevator_or_ground stosuje wyłącznie filtr portalu, nie wyszukiwanie DOT ani przyjęcie przez Walidatora. Import i kwalifikacja to odrębne decyzje. scripts/dom_daily.py sprawdza przyjęcie do bazy. Funkcja matches w scripts/criteria.js nadal technicznie wykonuje kwalifikację w przeglądarce na podstawie konfiguracji i widoczności. Zmiana progu nie wymaga edycji widoku. Nie przenosimy całej walidacji na serwer.

Znane ID lub kanoniczny URL są pomijane przez przyrostowy import. Korekty wymagają osobnego scalenia. Cena ogłoszenia do 20 000 zł/m² bez doliczania garażu. Minimum 4 pokoje poniżej 100 m², od 100 m² minimum 3 bez sprawdzania przebudowy. Brak danych to null. Oferta może być aktywna i nie spełniać filtra. Widoczność uwzględnia veto ręczne oraz ukrycie. Opis kryteriów i szablon oferty-import.json są dostępne przez import.html (UC-011).

## Zdarzenia w MVP

Sygnałem jest zmiana treści pliku lub jawne zlecenie. Wykrywa ją obsługa danego cyklu lub polecenia. Sam zapis pliku nie uruchamia automatycznie usługi. Bez brokera, dodatkowych harmonogramów i kolejki. Przy ponowieniu sprawdź wersję i rzeczywistą różnicę. Publikacja po błędzie wymaga ponowienia wyłącznie niedokończonego kroku, o ile wejście pozostało aktualne.

- Zmiana eksportu → 1B ocenia przyrost.
- Zmiana ofert, wyborów, wiedzy lub widoku → 2A przygotowuje zmienioną część. Przy publikacji scripts/release.py uruchamia scripts/static.js (Node 20+). Wspólny renderer tworzy osobny HTML dla każdego widoku. Filtry, sortowanie i lokalne decyzje działają w JS. Do odczytu bez JS używaj bezpośrednich linków .html.
- Gotowe pliki → 2B publikuje różnice i sprawdza adres. Brak potwierdzenia WWW oznacza niepełną realizację.
- Zmiana ręcznej decyzji nie uruchamia ponownego wyszukiwania.

## Interfejsy przyszłe · bez wdrożenia

**3A Analizator.** Wejście to wybrane ID, rewizje ofert, źródła i wersja skali. Wynik na każde ID zawiera metrykę, wartość lub null, jednostkę, metodę, źródło, datę, wiarygodność, braki, ocenę i wersję reguły. Deklaracja oferenta i pomiar trasy mają osobne metody. Bez zatwierdzonych progów ocena pozostaje null. Docelowo tylko zatwierdzone fakty i oceny mogą zasilić 2A niezależnie od 3B. Bez zapisu do ofert, ręcznych wyborów i starych archiwów.

**3B Bilans życia.** Wejście to wynik 3A i aktualne prywatne preferencje. Wyjście wyłącznie w czacie — zyski, koszty, kompromis i warunek zmiany rekomendacji. Zmiana preferencji nie wymaga ponownego pomiaru ani publikacji. Nie przesyłaj profilu, sugestii ani treści czatu do 2A, Git ani logów. Pełne porównanie wymaga oddzielnego potwierdzenia 3A i 3B. Nie myl braku danych z pominięciem modułu.

## Zgodność stanu i archiwum

Kod i dokumentacja wykonawcza są na main. Library zachowuje zgodne kopie robocze i dane. Przed zapisem odczytaj obie wersje i rozstrzygnij konflikt po ID/UUID. Nie zastępuj nowszej treści. DOM-2027.html, DOM-dane.json, dawne DOM-analizy.json i DOM-wyniki.json oraz instrukcje rankingowe pozostają historyczne. Raport 01 pozostaje osobną próbą. Zakres MVP nie obejmuje migracji katalogów.
- DOM-oferty.json: offers, stałe ID, added_on, title, url, area_m2, price_pln, district, price_per_m2, rooms, floor, elevator (true/false/null), market, street/building_number/adres opcjonalnie, summary maks. 2–3 zdania, status. Starsze pola/historia zachowane, nie są obowiązkowe dla nowych rekordów.
- DOM-wybory.json: wybory, statusy i reguły wykluczeń. selections[]: offer_id, category (preferred/undecided/rejected), source (manual; przyszłościowo analyzer), reason (tekst/null), updated_at (ISO). Klucz logiczny offer_id + source; manual rejected ma veto nad automatem i gwiazdką. Wspólne decyzje niezależne od statusu oferty i lokalnych gwiazdek, nie dublować ich w selected_offer_ids. Stare wybory archiwalne.
- Archiwum: archive/DOM-komentarze-archiwum.json zachowuje dotychczasowe komentarze, poza aktywną bazą, buildem i GitHub Pages. Wersja 2.7 wycofuje komentarze oraz lokalne notatki. Lokalny zapis flag i eksport decyzji pozostają; dawne notatki w pamięci przeglądarki są ignorowane, bez celowego kasowania.
- testowe-dane.json: pięć syntetycznych lokali; nigdy produkcja.
## Warstwa analizy
Puste katalogi analysis/analizator/ oraz analysis/bilans-zycia/ zawierają tylko .gitkeep. Brak wykonania, harmonogramu i zapisu ocen. Progi czyta 1B. Portal odwołuje się do jego modułu criteria.js.


## 2.6.0 · 01.01.2027
UC-008 aktywny wyłącznie na żądanie. 17 ocen w konfiguracji portalu. Wybrane pokazują gwiazdki, plusy, minusy i braki. Automatyczna publikacja zachowuje oceny bez ponownej analizy. Poprzedni ranking pozostaje wyłączony.

## 2.7.0 · 01.01.2027 · [Issue #3](https://github.com/nowinskionline/dom-2027/issues/3)
Dwa aktywne JSON (oferty i wybory). Builder i Publisher nie wymagają pliku komentarzy. GitHub Issues to jedyny backlog zmian produktu; discovery w GPT, po akceptacji PBI z kryteriami. Link dostępny pod Portal. Nie powstaje dodatkowa baza zgłoszeń. Oceny AI i ich uzasadnienia zachowane.

## Aktywna ocena na żądanie · UC-008 · 2.8
Szybkie oceny Wybranych działają niezależnie od projektowanych modułów analysis/. Konfiguracja reviews przechowuje składniki i opis. Funkcja review w portal/app.js liczy wynik i kompletność dla obu wersji widoku. Reguły i format danych opisuje UC-008. DOT i Walidator nie przyznają ocen.


## 2.11 · 02.01.2027 · UC-018 (#10)
2A Builder renderuje wspólny panel nawigacyjny na wszystkich użytkowych HTML po wygenerowaniu widoków, w tym stronach archiwalnych i importowych. portal/navigation.js jest jednym rejestrem menu i opisów stron; portal/navigation.css odpowiada za układ. Raporty są odkrywane z selectionReports z konfiguracji; nie dodajemy zakładek dla instancji raportów. Wspólny HTML działa bez JS, a app.js uaktualnia zaznaczenie menu dla starych linków z widokiem. Strony historyczne zachowują adresy i treść, z odrębnymi kotwicami lokalnymi. Bez nowych frameworków lub procesów.

## 2.12 · 02.01.2027 · UC-019 (#11)
Dziennik oględzin to samodzielny statyczny widok i źródło wpisów w portal/dziennik-ogledzin.html. 2A aktualizuje tylko ten HTML na zlecenie użytkownika w GPT, zachowując data-visit-id i datowaną historię opinii. 2B publikuje go z pozostałymi stronami. Brak dodatkowego JSON, zapisu z przeglądarki, automatyzacji i zależności od modułu komentarzy lub bazy ofert.


## Plan oglądania (UC-020)
Pole viewing_plan w DOM-wybory.json: tygodnie (week_start ISO, opcjonalne label, items z offer_id i opcjonalnym alternative). Bez zmiany selections. scripts/viewing-plan.js renderuje publiczne kolumny z DOM-oferty.json, przy budowie statycznej plan-ogladania.html; nie powiela pól ofertowych w planie i nie odczytuje prywatnych opinii.
