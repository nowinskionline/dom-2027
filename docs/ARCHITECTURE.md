# Architektura v2
DOT -> mieszkania.json -> deterministyczny importer -> DOM-oferty.json -> portal. DOT zbiera wyłącznie nowe oferty, walidator sprawdza poprawność i kwalifikację, skrypt scala przyrost bez AI. Jeden HTML i jeden komponent tabeli; dynamicznie czyta trzy aktywne pliki oraz konfigurację. Nie ładuje analiz.
- DOM-oferty.json: offers, stałe ID, added_on, title, url, area_m2, price_pln, district, price_per_m2, rooms, floor, elevator (true/false/null), market, street/building_number/adres opcjonalnie, summary maks. 2–3 zdania, status. Starsze pola/historia zachowane, nie są obowiązkowe dla nowych rekordów.
- DOM-wybory.json: wybory, statusy i reguły wykluczeń. selections[]: offer_id, category (preferred/undecided/rejected), source (manual; przyszłościowo analyzer), reason (tekst/null), updated_at (ISO). Klucz logiczny offer_id + source; manual rejected ma veto nad automatem i gwiazdką. Wspólne decyzje niezależne od statusu oferty i lokalnych gwiazdek, nie dublować ich w selected_offer_ids. Stare wybory archiwalne.
- DOM-komentarze.json: user_comments po ID i UUID.
- mieszkania.json: eksport DOT, nie modyfikuj przez importer.
- testowe-dane.json: pięć syntetycznych lokali; nigdy produkcja.
- portal-config.json: progi i opisy; app.js obsługuje wspólną tabelę.
- archive/: zamrożone analizy, wyniki, stare reguły i dokumentacja. DOM-dane.json pozostaje historyczną kopią Library.
- index.html: jedyny HTML. DOM-2027.html nie jest już źródłem.
GitHub i Library mają mieć ten sam model danych. Zachowuj historię Git, scalaj po ID/UUID z kontrolą wersji. Nie kopiuj pełnych JSON do promptu; używaj kodu.

## Utrzymanie od 19.12.2026
Cykl pn/pt (Europe/Warsaw): DOT 06:00, kontrola 06:15, synchronizacja 06:30. Kontrola jedynie potwierdza wynik, nie importuje. Synchronizacja bez rzeczywistych różnic lub zaległej publikacji jest no-op. Portal statyczny dostępny cały tydzień; $dom-update działa na żądanie. Poza cyklem bez automatycznych operacji, analizator wyłączony.

- Wiedza: adres `?widok=wiedza`, treść z jednego pliku `podsumowanie-rozmow.md` odczytywanego przez HTTP. Wspólny bezpieczny renderer Markdown pokazuje nagłówki, akapity i płaskie tabele; bez JSON-a wiedzy i bez zmiany kryteriów.

- W trzech tabelach ofert (Wybrane, Spełniające kryteria, Wszystkie) kliknięcie każdego nagłówka danych przełącza porządek rosnący/malejący, liczby sortowane numerycznie, braki na końcu, remisy po ID. Domyślnie metraż malejąco. Kolumna Akcje i kolejność artykułów Wiedzy bez sortowania.
- Kontrola aktualności starych ofert: wyłącznie w cyklu pn/pt 06:30 lub na żądanie, dla wspólnych ofert widocznych w „Wybrane” (wszystkie kategorie; selectedRows z app.js, bez lokalnych niesynchronizowanych gwiazdek; rejected ma veto). Sprawdź każdy unikalny URL raz; tylko dostępność, bez ponownego researchu parametrów, cen, ocen czy całej bazy. Potwierdzone wycofanie/sprzedaż/nieaktywność zapisz w DOM-oferty.json po ID, zachowując historię i wybory; blokada, timeout, ogólne przekierowanie lub niepewność nie są dowodem wycofania. Bez zmian przy niepewności, zgłoś wyniki/ograniczenia. Kontroluj przed decyzją no-op, ale same znaczniki czasu nie wymuszają publikacji. Nie zmieniaj roli DOT (tylko nowe oferty) ani kontroli 06:15 (tylko wynik importu); nie uruchamiaj dodatkowego joba.
