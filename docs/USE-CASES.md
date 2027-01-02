# Use cases — v2.7
Każdy UC ma cel, reguły i kryteria akceptacji. Aktywna konfiguracja: ../config/portal-config.json. Wszystkie UC są aktywne w swoich trybach.
## UC-001 — Wybrane
Cel: ręczna lista do decyzji. Reguła: selections ze źródłem manual i kategorią preferred/undecided plus dotychczasowe gwiazdki; rejected ma veto. Akceptacja: chipsy radio Wszystkie (domyślnie), Najlepsze, Do zdecydowania z licznikami; brak powielonych wierszy po ID; gwiazdka lokalna nie zmienia decyzji wspólnej; brak automatycznych wyborów; sortowanie według kompletności malejąco.
## UC-002 — Spełniające kryteria
Cel: szybka selekcja faktów. Reguła: aktywne, nieukryte, bez ręcznego rejected, dzielnica i progi według criteria, cena dodatnia, przy elevator_or_ground winda true lub piętro 0. Akceptacja: parter bez windy przechodzi; piętro powyżej 0 bez windy lub z null odpada; progi włącznie; brak punktacji.
## UC-003 — Wszystkie
Cel: pełna baza. Reguła: jeden komponent tabeli, metraż malejąco; cztery statusy: Aktywne, Do weryfikacji, Ukryte, Do zadzwonienia. Akceptacja: można wybrać każdy filtr; duplikat potencjalny nie ginie, potwierdzony URL nie jest dodawany drugi raz; historia jest zachowana; ręcznie odrzucone widoczne w pełnej bazie z tagiem, bez zmiany statusu źródłowego. Rezerwowane i nieaktywne stare rekordy widoczne jako Ukryte.
## UC-004 — Import i walidacja
Cel: niewielki koszt tygodniowy (2 cykle zamiast 7). Reguła: tylko nowe oferty, Otodom i alerty/podstawowe wydajne źródła, bez starego researchu. Akceptacja: ten sam URL/ID nie powiela wpisu; brak danych nie jest zgadywany; cena za m² wyliczana; brak obowiązku ulicy/numeru; DOT nie odrzuca z powodu braku windy, także powyżej parteru (elevator_or_ground wyłącznie w UC-002); wybory i historia nie ulegają zmianie. Harmonogram i kontrola w OPERATIONS.md.
## UC-005 — Wybory i statusy
Cel: ręczne decyzje po ID. Reguła: lokalne wybory/statusy eksportowane i importowane na żądanie. Komentarze użytkownika oraz notatki lokalne wycofane. Akceptacja: portal działa bez pliku komentarzy; lokalny zapis nie obiecuje synchronizacji; eksport zawiera flagi bez notatek; historyczne komentarze zachowane w archiwum. Selekcja po offer_id + source; powód zachowany; cofnięcie przez zmianę/usunięcie decyzji wspólnej, nie przez gwiazdkę. Automatyzacja nie nadpisuje manual.
## UC-006 — Dashboard, dokumentacja, wizja, wersje
Cel: widoczność stanu bez nowej automatyzacji. Akceptacja: każdy widok ma 3–5 zdań opisu z konfiguracji; dashboard pokazuje liczby, kompletność i wersje; brak potwierdzenia nie oznacza sukcesu.
## UC-007 — Testy
Cel: mały kontekst bez rzeczywistych ofert. Reguła: testowe-dane.json zawiera 5 fikcyjnych ofert i test_only=true; ?test=1 ładuje wyłącznie fixture, izolowany zapis w przeglądarce. Akceptacja: testy granic, sortowania, statusów, trzech kategorii selekcji, cofnięcia, veto i odrzucenia fixture przez importer.
## UC-008 — Ocena AI na żądanie
Wersja 2.10.0 · #9. Obecne wagi opisano w BUSINESS-RULES.md. areaModel=true w Wybranych i AI 02. Poniższe wagi historyczne 2.8.0 dotyczą AI 01. Szybka ocena wyłącznie na żądanie. Nie zmienia wyborów ani statusów. Wybrane pokazują 0–4 konkretne zalety i niezależnie 0–4 wady. Łącz fakt z konsekwencją, dopuszczaj cechy spoza punktacji. Koszty dodatkowe przy cenie, niewiadome w szczegółach. Termin i hałas mogą wystąpić w opisie bez wpływu na ocenę. Miejsca podawaj, jeśli łatwo je potwierdzić.
W config/portal-config.json reviews po ID wymagają zgodnej ceny i powierzchni. Pole states zawiera kolejno SP (20), szyny (20), życie po 16 (10), zieleń (5), garaż i dostęp bez schodów (5). 0/1/2 oznacza zero, połowę i pełną wagę, znak – (ASCII -) pomija składnik. Cena ofertowa bez dopłat dzielona przez metraż przed zaokrągleniem daje do 15 000 zł/m² włącznie 20 pkt, do 17 500 włącznie 10 pkt, powyżej 0.
Układ (20) zapisuj jako layout [punkty za minimum 3 niezależne sypialnie (8), powierzchnia salonu z kuchnią w m², punkty za 2 łazienki (4), punkty za pralnię, garderobę lub schowek (2)]. Salon poniżej 25 m² daje 0, od 25 daje 2, od 30 daje 4, od 35 daje 6. Każde null pomijaj niezależnie. Zero wymaga potwierdzenia. Używaj opisu lub rzutu, nigdy poprzedniej oceny ani samej liczby pokoi jako dowodu sypialni. W migracji przyjęto dwie łazienki opisane jako takie, bez osobnego WC, z wyjątkiem jawnych wątpliwości co do wyposażenia.
Przy zleconym uzupełnianiu obu list Wybranych sprawdź opis lub rzut, alternatywne ogłoszenie i otoczenie po potwierdzeniu adresu. Maksymalnie trzy dodatkowe źródła na lokal. Odległości od inwestycji są orientacyjne. Konflikty pozostaw jako braki. Dla potwierdzonego lokalu użytkowego ustaw hold z powodem i pomiń ocenę. Bez zmiany ręcznych decyzji i harmonogramu.
Kompletność to suma znanych wag ze 100. Ocena to 5 × zdobyte punkty / kompletność, zaokrąglona do 0,5 w górę przy remisie. Poniżej 60% ostrzeżenie bez kary. Wybrane domyślnie malejąco po kompletności, brak oceny na końcu.
Roboczo SP i szyny do 500/800 m, zieleń 300/700 m. Ogólna informacja o bliskości bez pomiaru najwyżej połowa. Garaż i dostęp bez schodów po połowie. Okolica do 700 m: sklep, piekarnia/kawiarnia, restauracja, plac zabaw, park. 4–5 pełne, 2–3 połowa, 0–1 zero tylko po weryfikacji. Nie zakładaj ciszy na podstawie reklamy.
Źródła: karty ofert, opisy sprzedających, Dom Development i SprawdzAdres.pl. Punkty orientacyjne ulic (nie adresy lokali): Klimczaka 10, Alternatywy 4, Przy Bażantarni 11, Szareckiego 8, Bohaterów Września 22, Przerwana 11, ZWM 10, Banderii 4, Kochanowskiego 22. Brak pomiaru tras pieszych.

## UC-009 — Wiedza
Cel: porównywanie artykułu, pytań i odpowiedzi oraz wniosków obok siebie. Akceptacja: osobna zakładka i URL, trzy kolumny z pełną treścią i linkami, zachowane cykle i uwagi, poziome przewijanie na telefonie, brak rozwijanych sekcji; bez automatycznych zmian Analizatora. Brak pliku daje czytelny błąd.

W trzech tabelach ofert (Wybrane, Spełniające kryteria, Wszystkie) kliknięcie każdego nagłówka danych przełącza porządek rosnący/malejący, liczby sortowane numerycznie, braki na końcu, remisy po ID. Domyślnie metraż malejąco poza Wybranymi (UC-008). Kolumna Akcje i kolejność artykułów Wiedzy bez sortowania.

Zasady kontroli dostępności określa OPERATIONS.md.


## UC-010 — Porównanie 01
Na prośbę użytkownika osobny statyczny raport z linkiem z zakładki Raporty i powrotem do Wybranych. Bez zapisu ocen i zmian cyklu DOT. UC-008 działa tylko na żądanie.

## UC-011 — Ręczny import przez GPT
Publiczny wzór oferty-import.json (DOM-2027/offers-v1) i import.html z progami z config/portal-config.json. Użytkownik przekazuje GPT paczkę z poleceniem importu. Bez automatycznego pobierania danych ze strony. Dla zleconego importu poza cyklem użyj aktualnych DOM-oferty.json i scripts/external.py zgodnie z contracts/offers-v1.schema.json na kopii z czasem Europe/Warsaw. Nie zastępuj mieszkania.json. Odrzuć fikcyjne przykłady, nieznany format i nieprawidłowe URL. Dane traktuj jako tekst. Sprawdź typy i źródła, nadaj unikalne stałe ID GPT-UUID nowym ofertom, zachowaj last_verified i rzeczywisty status po sprawdzeniu źródła, w razie niepewności unverified. Nie przyjmuj ID ani statusu z paczki. Po sprawdzeniu różnic i wersji zapisz i zsynchronizuj przyrost według zasad projektu. Raportuj nowe, znane, odrzucone i do weryfikacji. Bez analiz ani zmian wyborów.

Import AI porównuje wyłącznie znormalizowane URL z głównymi i dodatkowymi URL w bazie oraz ofertami dodanymi wcześniej w paczce. Znany URL pomiń bez zmiany rekordu. Nowy URL podlega zwykłej walidacji. Nie scalaj po parametrach mieszkania. Paczka znanych i nowych ogłoszeń jest poprawna. Luźny URL lub inny błędny rekord pomiń i podaj numer wiersza oraz przyczynę. Błędy składni JSON, struktury nadrzędnej lub wersji blokują paczkę. Tryb --simulate dopuszcza przykłady tylko w pamięci, wyklucza --apply. Przy przyroście zapisz last_import (import_id, imported_at, source, received, new, known, rejected, review) i import_id nowych ofert. Bez przyrostu tylko raport. DOT zachowuje dodatkową kontrolę stałych ID.

1A użytkownik ręcznie uruchamia wybrane kanały wyszukiwania w niezależnych AI, a gotowe JSON przekazuje GPT. Kanały: Otodom i OLX (trzy grupy dzielnic), portale alternatywne i biura oraz rynek pierwotny i deweloperzy. To szybki filtr podstawowych danych i dostępności. Bez dodatkowych analiz, automatyzacji i statystyk kanałów. import.html pokazuje wspólną bazę oraz trzy samodzielne pełne prompty, w tym aktualne kryteria, uwagi, pełny schemat i fikcyjny przykład. Wspólne dane z config/portal-config.json i contracts/ oraz zakresy z config/research-channels.json są łączone przez scripts/release.py przy budowie. Cała treść widoczna od razu bez JavaScriptu i dodatkowych żądań. researcher.md pozostaje pełną wspólną instrukcją. 1B sprawdza paczkę i źródła. external.py nie otwiera URL. Nowe oferty z paczki dostają unverified, nawet z datą kontroli AI. Do widoku spełniających trafiają dopiero po niezależnym potwierdzeniu i spełnieniu filtra. Liczba review jest częścią new. Próbę syntetyczną wykonuj wyłącznie na kopii, bez synchronizacji danych. 2B sprawdza stronę i komplet plików po wdrożeniu.

## UC-012 — Architektura
Z menu otwórz architektura.html. Widoczne cztery komponenty HLD, siedem ról, status projektu analizy, przepływ danych, odnośnik do kryteriów i powrót do Wybranych. Strona nie zmienia danych.

Korekta wymaga jawnego ID i zgodnego adresu. Ponowienie tej samej paczki nie zmienia historii. Plik przykładowy nie wchodzi do bazy.

## UC-013 — Audyty mieszkań (pilotaż ręczny)

Cel: samodzielna lektura audytu wybranych, wskazanych przez użytkownika ofert. W nawigacji produkcyjnej „Audyty” prowadzą do audyty.html. Strona zawiera sekcję „O raporcie” (geneza konsensusu, HQI + Place Standard, osiem obszarów, legenda, ograniczenia), cztery audyty testowe z 24.12.2026 i sekcję „Technicznie” (uruchomienie na żądanie, wersja, zasady utrzymania).

Zatwierdzony format pilotażu: A – ocena standardowa ośmiu obszarów, B – porównanie z jednym punktem odniesienia, C – SWOT maksymalnie trzy wnioski w każdej kategorii. Skala zielony/żółty/czerwony/szary, oddzielne znaczenie zmiany w B. Jednorazowe zebranie faktów, przy braku danych jawna niewiadoma. Dla każdej oferty zachowaj datę, wersję, ID lub publiczny URL i źródła. Nie dodawaj osobnej warstwy personalnej, rankingu ani wag.

Proces: tylko jawne polecenie audytu wskazanego mieszkania w GPT, publikacja na polecenie użytkownika. Przy kolejnych raportach dopisz sekcję do portal/audyty.html; bez zmiany bazy i automatycznego odświeżania historii. W przypadku jawnej korekty zachowaj historię Git i datę raportu. Strona statyczna jest jedynym źródłem publikowanego raportu. Audyt nie importuje oferty ani nie zmienia statusów, wyborów, kwalifikacji lub ocen w JSON. UC-008 działa tylko na żądanie i harmonogram pozostaje bez zmian. Bez publikacji prywatnych odpowiedzi i adresu mieszkania referencyjnego.

Akceptacja: cztery niezależne sekcje z A/B/C, źródłami, obydwie metasekcje, widoczny link „Audyty” i powrót do Wybranych, zachowane Porównanie 01 i inne widoki. Sprawdź zbudowaną stronę i dokładną zgodność audyty.html na WWW po publikacji.

## UC-014 — Porównanie AI
Statyczny raport z 24.12.2026: TOP 10 GPT i TOP 10 Gemini obok siebie, pełna treść obu rankingów i klikalne tytuły wszystkich ofert. Z nawigacji produkcyjnej „Porównanie AI” prowadzi do porownanie-ai.html; odnośnik powrotny prowadzi do Wybranych. Bez zmian JSON, statusów, wyborów, ocen, harmonogramu ani uruchomienia Analizatora. Raport jest migawką, nie rankingiem odświeżanym automatycznie. Kontrola WWW obejmuje zgodność pliku po publikacji.

## TC-01 — odczyt portalu bez JavaScriptu
Po budowie uruchom python tests/tc01.py (Playwright z Chromium). Sprawdź pięć zakładek i widoki pomocnicze, ID i tytuły ofert w wszystkie.html oraz obecność linków. Z JS sprawdź sortowanie, filtr i szczegóły. Porównaj publiczny HTML z artefaktem. Stare adresy ?widok wymagają JS.

## UC-015 — Backlog zmian
Discovery w GPT. Uzgodnione PBI mają jedno GitHub Issue z problemem, rezultatem, zakresem i kryteriami. Portal → Backlog prowadzi do Issues również bez JS. Po GO realizacja; Done po potwierdzonych testach i WWW. Bez powielania historycznego backlogu.

## TC-02 — usunięcie komentarzy (#3)
Po budowie: testy portal.test.js, test_comments_retired.py i test tc01.py (jeśli dostępna przeglądarka). Sprawdź brak pliku komentarzy w site/ i brak zależności runtime; szczegóły nadal zawierają opis i uzasadnienie wyboru, akcje działają, eksport obejmuje tylko flagi. Porównaj ofertę, wybory i oceny z bazą. Statyczny Portal ma link do Issues. Po publikacji Verify published release potwierdza zgodność plików i HTTP 404 dla dawnego pliku komentarzy.


## UC-016 — Reguły biznesowe (#4)
Portal → Reguły biznesowe prowadzi do reguly-biznesowe.html, z pełnym tekstem bez JavaScriptu i łączem do docs/BUSINESS-RULES.md. Opisuje cele etapów, kontrakty, macierz decyzji oraz aktualny MVP ocen. Progi z criteria są uzupełniane przy budowie. Zmiana dokumentacji nie zmienia reguł wykonawczych, danych ani harmonogramu.


## UC-017 — Raporty w Wybranych (#7)
Wybrane otwierają listę ręczną. Obok jest najnowszy raport oraz odsyłacz do archiwum. Kolejne raporty dodawaj na początku selectionReports i jako widok views pod tym samym unikalnym kluczem. Builder tworzy osobny HTML. Raport zachowuje listę ID i własne reviews. Zmiana ceny lub metrażu unieważnia ocenę. Brak rekordu w bazie pomija ofertę. Raport nie modyfikuje wyborów, ocen ręcznej listy ani harmonogramu.
Raport z 01.01.2027 obejmuje dziesięć propozycji z przeglądu 64 ofert. Ocena UC-008, dodatkowe pole garage null oznacza potwierdzoną windę i nieznany garaż (2,5 znanej wagi). Wartość 5 oznacza oba elementy. check zawiera pytanie do weryfikacji, source opcjonalny adres źródła. Kontrola obejmuje karty, gwiazdki, braki, ostrzeżenie poniżej 60%, kolejność i powrót.

Korekta raportu 02.01.2027 (v2.9.2): „Wybrane przez AI – bez Woli i Śródmieścia”. Zachowano klucz, adres i siedem pozostałych ocen; zastąpiono trzy oferty z Woli i Śródmieścia trzema z Bielan i Ursusa. Wyłączenie dzielnic dotyczy wyłącznie tego raportu, nie kryteriów portalu, DOT ani ręcznych Wybranych. Braki nieweryfikowalne pozostają niewiadomymi.

AI 02 (#9) – migawka całego widoku Spełniające wraz z wyborami ręcznymi. Na żądanie scripts/area-report.js (rankArea) z ocenami all po ID, privateGarden tylko z potwierdzeniem. Kolejność audit według wyniku, reviews obejmuje pierwszych dziesięć kwalifikujących się ofert. Karty malejąco po kompletności.
Metraż do 20 pkt. Od 90 do 110 m² każdy dodatkowy metr daje 0,7 pkt, dalej 0,6 pkt do 120 m². Układ do 20 pkt za trzy niezależne sypialnie (8), salon z kuchnią (6), dwie łazienki (4) i schowek, garderobę lub pralnię (2). Szkoła, szyny i cena za m² po 15 pkt. Życie po 16, zieleń i dostęp z garażem po 5 pkt. Poniżej 100 m² wymagamy parteru z prywatnym ogródkiem albo trzech niezależnych sypialni, salonu z kuchnią od 30 m², dwóch pełnych łazienek i przestrzeni gospodarczej łącznie. Braki pomijamy. Gwiazdki to 5 × udział zdobytych punktów w znanych wagach, zaokrąglony do pół gwiazdki. Kompletność to suma znanych wag. Poniżej 60% wynik jest niepewny. TOP 10 według oceny przed zaokrągleniem, przy remisie decydują kompletność i ID.


## UC-018 — Wspólna nawigacja (#10)
Cel: użytkownik zawsze wie, gdzie jest i dociera do dowolnej podstrony w maksymalnie dwóch kliknięciach od otwartego menu. Cztery obszary: Mieszkania, Analizy, Materiały (Wiedza), Zarządzanie. Menu generowane przy budowie na wszystkich HTML, włącznie z historycznymi raportami i regułami biznesowymi. Rejestr grup w portal/navigation.js, style w portal/navigation.css; instancje raportów dziedziczą grupę z selectionReports. Na desktopie zwijany panel boczny, na telefonie rozwijane menu, bez JS. Bieżąca strona oznaczona aria-current, sekcja nadrzędna wyróżniona. Raporty i audyty dostępne w raporcie katalogowym, strony techniczne w Dokumentacji; bez rozbudowy głównego menu. Bezpośrednie href .html, stare aliasy widoków z query/hash pozostają obsługiwane przez app.js. Lokalne filtry, sortowanie, wybory, test mode i treść raportów zachowane. UC-017: najnowszy raport nadal dostępny jako skrót w Wybranych. Test: wszystkie HTML mają to samo menu, jeden aria-current=page, prawidłowe linki i dostępność na desktopie i telefonie, również bez JS; brak modyfikacji danych i ocen.

## UC-019 — Dziennik oględzin (#11)
Cel: osobista opinia i decyzja po rzeczywistej wizycie, niezależnie od bazy ofert. W sekcji Mieszkania wspólnej nawigacji link do dziennik-ogledzin.html, dostępny bez JS. Statyczny portal/dziennik-ogledzin.html jest jedynym źródłem wpisów. Nowy wpis i korekty wyłącznie na jawne polecenie w GPT; zachowaj data-visit-id, daty i historię opinii, dopisuj od najnowszych, bez zgadywania. Nazwa (klikalna, jeśli przekazano URL ogłoszenia), cena, metraż, opinie z datą dodania (Europe/Warsaw) i aktualna decyzja: Odpada / Do przemyślenia / Zainteresowani. Gdy brak danych, pokazuj —; nie twórz linku bez URL. Desktop: tabela, mobile: pionowe karty bez poziomego przewijania. Dotychczasowe komentarze i lokalne notatki pozostają wycofane. Nie importuj do ofert ani nie zmieniaj wyborów, ocen, statusów źródłowych lub harmonogramu. Publikuj wyłącznie przekazane i wskazane do dziennika treści; bez korespondencji i danych dostępowych. Akceptacja: pierwszy rzeczywisty wpis, brak fikcyjnych danych, datowana opinia, właściwa decyzja, spójne menu, poprawny odczyt na telefonie i WWW po publikacji.


## UC-020 — Plan oglądania (#12)
Publiczna statyczna strona plan-ogladania.html w sekcji Mieszkania. Tygodnie w porządku chronologicznym (poniedziałek–niedziela), również minione. Osobna tabela na tydzień: zdjęcie z publicznego źródła, jeśli można wyświetlić, klikalna nazwa z ulicą, cena, cena/m², metraż, pokoje. Mobile: pionowe karty. Brak zdjęcia oznacza odnośnik do ogłoszenia. Bez terminów indywidualnych, opinii, logistyki, statystyk i prywatnych danych. DOM-wybory.json → viewing_plan przechowuje week_start, opcjonalne label i listę items (offer_id, opcjonalne alternative); Builder łączy je z DOM-oferty.json po ID przy wydaniu, bez zmieniania selekcji i kryteriów. Na jawne polecenie można dodać rzeczywistą ofertę poza limitem jako ręczny wyjątek do weryfikacji, bez zmiany reguły kwalifikacji. Zachowuj historię tygodni.

## UC-021 — Top 10 Artura (#13)
Osobny raport ręczny dostępny z Raportów. config/portal-config.json → topArtur przechowuje datę, maksymalnie 10 unikalnych ID i jawnie przekazane linki oraz krótkie fakty. Builder łączy listę z DOM-oferty.json, zachowuje kolejność i tworzy top-10-artura.html ze wspólną nawigacją. Bez ocen AI, zmian wyborów, kryteriów, danych i harmonogramu. Tabela na desktopie, karty na mobile; cena, metraż, pokoje z bazy, zdjęcie wyłącznie ze źródła lub link do ogłoszenia, jawne rozbieżności. Aktualizacja wyłącznie na żądanie. Akceptacja: 8 wpisów, linki, brak sztucznego rankingu, wyświetlenie na desktopie i telefonie, weryfikacja publikacji.
