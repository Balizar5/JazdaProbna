# JazdaProbna
## Prawda czy fake news?

Formularz korzysta z funkcji Cloudflare Pages pod adresem `/api/weryfikacja`.
W projekcie Cloudflare Pages ustaw sekret `OPENAI_API_KEY` dla środowiska
produkcyjnego i ponownie wdróż stronę. Skonfiguruj limit żądań POST dla tej
ścieżki w Cloudflare i limit wydatków lub alert w projekcie OpenAI.
Weryfikacja korzysta z płatnego API. Sam hosting statyczny nie wykonuje funkcji.
