# DOM 2027 v2.3 — reguły agentów
Pracuj po polsku. Zacznij od docs/PRODUCT.md i tylko właściwego UC w docs/USE-CASES.md; dla importu czytaj docs/OPERATIONS.md, dla zmian technicznych docs/ARCHITECTURE.md. portal-config.json jest źródłem progów i opisów widoków. Nie czytaj historii ani archiwów analiz bez wyraźnego zlecenia.
- DOT: wyłącznie nowe oferty i ich podstawowe fakty; Pareto, bez researchu starych ID.
- 1B Walidator odpowiada za criteria w portal-config.json, przyjęcie do bazy oraz kwalifikację. DOT i GPT dostarczają dane. Brak danych = null, do weryfikacji.
- 2A Builder: index.html, podstrony, app.js, trzy tabele, bez rankingu. Komentarze i wybory zachowuj po ID/UUID.
- 00 obsługuje zlecenie. 1C zapisuje ręczne wybory i komentarze. 2B publikuje gotowe różnice i weryfikuje WWW. Aktualna mapa: architektura.html oraz docs/ARCHITECTURE.md. Stare instrukcje pięciu JSON, generatora i TOP20 pozostają archiwalne.
- 3A i 3B tylko projekty interfejsów. Sugestie osobiste wyłącznie w rozmowie. Automatyczny Analizator: WSTRZYMANY. Żadnego uruchamiania, punktacji, audytów, Deep Dive, przeliczeń i odczytu archiwów w aktywnym cyklu.
- Zmiany najpierw sprawdź na testowe-dane.json (?test=1); nigdy nie importuj danych testowych do produkcji.
- Zachowaj najnowsze wersje danych Library i GitHub, scal po ID/UUID, nie nadpisuj konfliktów. Produkcja main w poniedziałek i piątek o 06:30 Europe/Warsaw albo natychmiast na żądanie ($dom-update); tylko różnice, bez force; sprawdź Pages i raportuj nierozwiązane błędy. Nie publikuj poczty, metadanych i danych dostępowych.
- Harmonogram: pn/pt 06:00 DOT (od ostatniego udanego importu), 06:15 tylko kontrola wyniku, 06:30 synchronizacja wyłącznie różnic; bez automatycznych operacji w inne dni. Brak zmian i zaległego wdrożenia = brak synchronizacji/publikacji. Portal dostępny cały tydzień; urbanistyka 08:00 bez zmian.
- Aktualizuj use case, test i CHANGELOG razem ze zmianą. Nie buduj harnessu ani nowych agentów.

- Selections w DOM-wybory.json: zachowuj decyzje manual po offer_id + source, z powodem i datą; ręczne rejected ma veto. Nie dopisuj automatycznych rekomendacji przy zamrożonym analizatorze.

- Wiedza: płaska tabela z aktualnego `podsumowanie-rozmow.md` z projektu „Rozmowy o Mieszkaniu - wiedza”; synchronizacja tylko w istniejącym cyklu pn/pt 06:30 lub na żądanie. Hipotezy nie zmieniają Analizatora.

- W trzech tabelach ofert (Wybrane, Spełniające kryteria, Wszystkie) kliknięcie każdego nagłówka danych przełącza porządek rosnący/malejący, liczby sortowane numerycznie, braki na końcu, remisy po ID. Domyślnie metraż malejąco. Kolumna Akcje i kolejność artykułów Wiedzy bez sortowania.
- Kontrola aktualności starych ofert: wyłącznie w cyklu pn/pt 06:30 lub na żądanie, dla wspólnych ofert widocznych w „Wybrane” (wszystkie kategorie; selectedRows z app.js, bez lokalnych niesynchronizowanych gwiazdek; rejected ma veto). Sprawdź każdy unikalny URL raz; tylko dostępność, bez ponownego researchu parametrów, cen, ocen czy całej bazy. Potwierdzone wycofanie/sprzedaż/nieaktywność zapisz w DOM-oferty.json po ID, zachowując historię i wybory; blokada, timeout, ogólne przekierowanie lub niepewność nie są dowodem wycofania. Bez zmian przy niepewności, zgłoś wyniki/ograniczenia. Kontroluj przed decyzją no-op, ale same znaczniki czasu nie wymuszają publikacji. Nie zmieniaj roli DOT (tylko nowe oferty) ani kontroli 06:15 (tylko wynik importu); nie uruchamiaj dodatkowego joba.
