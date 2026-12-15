const form = document.querySelector('#claim-form');
const claim = document.querySelector('#claim');
const status = document.querySelector('#check-status');
const result = document.querySelector('#check-result');
const sources = document.querySelector('#check-sources');
const links = document.querySelector('#check-links');
const button = form.querySelector('button');
const fallback = document.querySelector('#check-fallback');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  fallback.hidden = true;
  const statement = claim.value.trim();
  result.hidden = true;

  if (statement.length < 10 || statement.length > 500) {
    status.textContent = 'Wpisz twierdzenie o długości od 10 do 500 znaków.';
    claim.focus();
    return;
  }

  button.disabled = true;
  status.textContent = 'Szukam źródeł i sprawdzam twierdzenie…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 32000);

  try {
    const response = await fetch('/api/weryfikacja', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claim: statement }),
      signal: controller.signal
    });
    if (!response.ok) fallback.hidden = false;
    if (!response.headers.get('Content-Type')?.includes('application/json')) {
      if (response.status === 502 || response.status === 504) {
        const ray = response.headers.get('CF-Ray');
        const reference = ray ? ` Identyfikator Cloudflare: ${ray}.` : '';
        status.textContent = `Brama Cloudflare nie otrzymała poprawnej odpowiedzi z weryfikacji (HTTP ${response.status}).${reference}`;
        return;
      }
      status.textContent = response.status === 404 || response.status === 405
        ? `Funkcja weryfikacji jest niedostępna na tym wdrożeniu (HTTP ${response.status}).`
        : `Serwer nie zwrócił wyniku weryfikacji (HTTP ${response.status}).`;
      return;
    }

    const data = await response.json();
    if (!response.ok) {
      status.textContent = data.error || 'Weryfikacja jest chwilowo niedostępna.';
      return;
    }

    document.querySelector('#check-verdict').textContent = data.verdict;
    document.querySelector('#check-explanation').textContent = data.explanation;
    links.replaceChildren(...data.sources.map(source => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = source.url;
      link.textContent = source.title;
      item.append(link);
      return item;
    }));
    sources.hidden = links.childElementCount === 0;
    result.hidden = false;
    status.textContent = 'Ocena gotowa. Porównaj uzasadnienie z podanymi źródłami.';
  } catch {
    fallback.hidden = false;
    status.textContent = controller.signal.aborted
      ? 'Przekroczono czas oczekiwania na odpowiedź. Spróbuj ponownie.'
      : 'Przeglądarka nie mogła odczytać odpowiedzi serwera weryfikacji.';
  } finally {
    clearTimeout(timeout);
    button.disabled = false;
  }
});

status.textContent = '';
button.disabled = false;
