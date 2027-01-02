# Reguły biznesowe · DOM 2027

Celem procesu jest wyłonienie mieszkań wartych rozważenia, przy możliwie małym koszcie wyszukiwania. Import do bazy, kwalifikacja do widoku, ocena jakości i ręczny wybór to cztery różne decyzje. Nie wolno ich utożsamiać.

## 1A · DOT — wyszukiwanie i wstępna selekcja

Cel: szybko znaleźć nowe ogłoszenia mieszczące się w podstawowym zakresie poszukiwań. DOT przegląda najbardziej wydajne źródła metodą Pareto, bez obietnicy kompletności rynku. Na wejściu ma publiczne ogłoszenia oraz poprzedni eksport. Na wyjściu zapisuje mieszkania.json z nowymi faktami, stałymi ID i zachowaną historią. Zasady wyszukiwania wynikają z config/portal-config.json i docs/OPERATIONS.md. Nie analizuje jakości życia, nie nadaje ocen, nie przeszukuje ponownie starych rekordów. Braki zapisuje jako null. Aktualny prompt wykonywanego zadania DOT nie został bezpośrednio odczytany; opis dotyczy obowiązującego kontraktu, nie dowodu wykonania każdego filtra.

## 1B · Walidator — kontrola przyjęcia do bazy

Cel: utrzymać jedną wiarygodną bazę bez duplikatów i przypadkowych ofert spoza zakresu. Na wejściu ma eksport DOT lub paczkę z innego AI. Weryfikuje zakres, typy, źródło i identyfikację; znane ID lub kanoniczne URL pomija, nie aktualizując automatycznie istniejącego rekordu. Nowa zgodna oferta trafia do DOM-oferty.json jako aktywna lub do weryfikacji. Znana niezgodność cenowa, metrażowa, pokojowa lub geograficzna powoduje pominięcie nowego rekordu. Niekompletne dane nie są automatycznie odrzuceniem. Ręczne korekty wymagają osobnego scalenia po ID. Import zewnętrzny dodatkowo sprawdza schemat i nie przyjmuje statusu z paczki. Skrypt nie otwiera URL.

## Kwalifikacja — filtr „Spełniające kryteria”

Cel: pokazać aktywne mieszkania zgodne ze wszystkimi podstawowymi warunkami, bez konieczności przeglądania całej bazy. Na wejściu ma ofertę, konfigurację i ręczne decyzje. Na wyjściu daje odpowiedź tak/nie dla tego widoku. Wymaga potwierdzonej aktywności, braku ukrycia i ręcznego veto oraz zgodności z progami; dodatkowo stosuje warunek windy lub parteru, jeżeli jest włączony. Wykluczenie z widoku nie usuwa rekordu z bazy, nie zmienia statusu źródłowego i nie oznacza odrzucenia mieszkania przez użytkownika.

## 1C · Wstępna ręczna ocena — wybór użytkownika

Cel: zachować osobistą decyzję o tym, które mieszkania warto dalej rozważać. Wybory są niezależne od statusu źródłowego, punktacji i kwalifikacji. Decyzje preferred, undecided i rejected zapisuje się po ID w DOM-wybory.json. Ręczne rejected ma pierwszeństwo, ale rekord pozostaje w historii.

## 3A · Analizator — ocena jakości

Cel: pomóc porównać wskazane mieszkania pod względem funkcjonalności, otoczenia i relacji ceny do wartości. Na wejściu ma wskazane oferty i dostępne fakty; na wyjściu ocenę, plusy, minusy i braki. Produkcyjny MVP UC-008 jest jednorazową oceną na żądanie, nie automatycznym rankingiem. Rozbudowana warstwa 3A nie została wdrożona. Nie odrzuca z bazy, nie zmienia statusów ani decyzji ręcznych. Brak danych nie jest negatywnym faktem. Aktualna punktacja może być niepełna; nie należy traktować wysoko ocenionej oferty z brakami jako bezwarunkowo lepszej.

## Macierz decyzji

| Reguła i cel | DOT (kontrakt) | Walidator (nowa oferta) | Kwalifikacja | Analizator MVP |
|---|---|---|---|---|
| Minimum @@MIN_AREA@@ m² — przestrzeń rodzinna | Pomija poniżej | Odrzuca poniżej | Wyklucza poniżej | Ocenia metraż |
| Cena > 0 i do @@MAX_PRICE@@ zł — zakres budżetu lokalu | Pomija poza zakresem | Odrzuca poza zakresem | Wyklucza poza zakresem | Ocenia cenę/m² |
| Cena do @@MAX_PER_M2@@ zł/m² — unikanie przepłacania | Pomija powyżej | Odrzuca powyżej | Wyklucza powyżej | Ocenia cenę/m² |
| Minimum @@MIN_ROOMS@@ pokoje; 3 od @@THREE_FROM@@ m² — funkcjonalność rodzinna | Pomija poza regułą | Odrzuca poza regułą | Wyklucza poza regułą | Ocenia układ |
| Dzielnice z konfiguracji — ograniczenie obszaru poszukiwań | Pomija poza listą | Odrzuca poza listą | Wyklucza poza listą | Ocenia otoczenie |
| Winda lub parter — komfort dostępu | Zbiera informację; nie potwierdzono aktualnego promptu | Brak windy sam nie odrzuca; null kieruje do weryfikacji | @@ELEVATOR@@ | Ocenia dostęp |
| Garaż — codzienna logistyka | Zbiera, jeśli dostępne | Nie odrzuca | Nie wyklucza | Ocenia |
| Druga łazienka — równoległe potrzeby rodziny | Zbiera, jeśli dostępne | Nie odrzuca | Nie wyklucza | Ocenia układ |
| Szkoła, szyny, usługi i zieleń — jakość otoczenia | Bez głębokiego researchu | Nie odrzuca | Nie wyklucza | Ocenia |
| Duplikat ID/URL — spójność historii | Pomija znane | Pomija znane | Nie jest testem kwalifikacji | Nie usuwa rekordów |
| Brak wymaganych danych — wiarygodność | null | Do weryfikacji, jeśli brak potwierdzonej niezgodności | Wyklucza brak wymaganej aktywności lub faktów | Pomija metrykę bez danych |
| Ręczne rejected — decyzja użytkownika | Nie zmienia | Nie zmienia | Wyklucza | Nie zmienia |

Dzielnice: @@DISTRICTS@@.

Cena dotyczy samego lokalu, bez doliczania garażu. Progi są włączne. Wyjątek trzech pokoi od wskazanego metrażu nie wymaga dziś sprawdzania przebudowy.

## Analizator — cele kryteriów i aktualne wagi

| Kryterium | Waga MVP | Cel i interpretacja biznesowa |
|---|---:|---|
| Metraż | 20 | Od 90 do 110 m² po 0,7 pkt za metr ponad 90, dalej 0,6 pkt za metr do 120 m². Maksimum 20. |
| Układ | 20 | Sprawdza możliwość równoległego funkcjonowania rodziny, prywatność i użyteczność pomieszczeń. Trzy niezależne sypialnie 8 pkt, dwie łazienki 4, przestrzeń gospodarcza 2. Salon z kuchnią poniżej 25 m² daje 0 pkt, od 25, 30 i 35 m² odpowiednio 2, 4 i 6 pkt. |
| Szkoła podstawowa | 15 | Ułatwia codzienne dojścia i przyszłą samodzielność dzieci. Progi robocze 500/800 m. |
| Transport szynowy | 15 | Ogranicza zależność od samochodu i czas dojazdów. Tramwaj, metro, kolej i WKD; progi 500/800 m. |
| Cena za m² | 15 | Porównuje wartość oferowanej powierzchni. Do 15 000 zł/m² pełna ocena, do 17 500 połowa, wyżej zero. |
| Życie po 16 | 5 | Sprawdza dostęp do codziennych wyjść bez auta: sklep, piekarnia/kawiarnia, restauracja, plac zabaw, park. W promieniu 700 m: 4–5 kategorii pełna ocena, 2–3 połowa, 0–1 zero po weryfikacji. |
| Zieleń | 5 | Ułatwia spacery, rekreację i odpoczynek blisko domu. Progi 300/700 m. |
| Garaż i dostęp bez schodów | 5 | Ogranicza trudności z parkowaniem i przemieszczaniem się z dziećmi oraz bagażem. Każdy element odpowiada połowie wagi. |

Poza układem i metrażem skala 0/1/2 oznacza zero, połowę i pełną wagę. Brak danych usuwa wagę z mianownika. Ocena = 5 × zdobyte punkty / suma znanych wag, zaokrąglona do 0,5. Każdy składnik układu rozliczamy osobno. Kompletność to suma znanych wag ze 100. Wybrane sortujemy po niej malejąco. Poniżej 60% pokazujemy ostrzeżenie. Hałas i termin mogą pojawić się w opisie bez punktów. Dopłaty prezentujemy przy cenie. Pokazujemy do czterech zalet i do czterech wad. Odległości są robocze i nie zawsze mierzone trasą pieszą.

## Przypadki graniczne

| Przykład | Wynik |
|---|---|
| 3 pokoje, dokładnie @@THREE_FROM@@ m², pozostałe warunki spełnione | Mieści się w zakresie, bez sprawdzania możliwości wydzielenia pokoju. |
| Lokal na piętrze bez windy | Może być w bazie, ale przy włączonym warunku dostępu nie kwalifikuje się do widoku. |
| Znany URL w nowej paczce | Pominięcie duplikatu, bez nadpisania starej oferty. |
| Nieznana odległość od szkoły | Nie wyklucza przy imporcie ani kwalifikacji; Analizator oznacza brak. |
| Ręcznie odrzucona oferta | Pozostaje w bazie, nie pojawia się w Wybranych ani Spełniających. |

## Źródła i utrzymanie

Progi kwalifikacji: portal-config.json (criteria). Kod przyjęcia DOT: scripts/dom_daily.py; import zewnętrzny: scripts/external.py; kwalifikacja: scripts/criteria.js. Opis operacyjny: docs/OPERATIONS.md. Oceny: docs/USE-CASES.md (UC-008) i portal-config.json (reviews). Zmiana progów importu jest widoczna w tym dokumencie podczas budowy wydania. Reguły ocen mają opis wersji MVP i wymagają aktualizacji dokumentacji po zatwierdzonej zmianie UC-008.

## Raport AI 02 i ręczne Wybrane od 2.10.0
Metraż do 20 pkt. Od 90 do 110 m² każdy dodatkowy metr daje 0,7 pkt, dalej 0,6 pkt do 120 m². Układ do 20 pkt za trzy niezależne sypialnie (8), salon z kuchnią (6), dwie łazienki (4) i schowek, garderobę lub pralnię (2). Szkoła, szyny i cena za m² po 15 pkt. Życie po 16, zieleń i dostęp z garażem po 5 pkt. Poniżej 100 m² wymagamy parteru z prywatnym ogródkiem albo trzech niezależnych sypialni, salonu z kuchnią od 30 m², dwóch pełnych łazienek i przestrzeni gospodarczej łącznie. Braki pomijamy. Gwiazdki to 5 × udział zdobytych punktów w znanych wagach, zaokrąglony do pół gwiazdki. Kompletność to suma znanych wag. Poniżej 60% wynik jest niepewny. TOP 10 według oceny przed zaokrągleniem, przy remisie decydują kompletność i ID. Wyjątki dotyczą selekcji AI. Pierwszy raport zachowuje poprzednie wagi.
