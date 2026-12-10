const form = document.querySelector('#form');
const status = document.querySelector('#status');
const results = document.querySelector('#results');
const empty = document.querySelector('#empty');
const warnings = document.querySelector('#warnings');
const submit = document.querySelector('#submit');
const count = document.querySelector('#count');
const names = { reddit: 'Reddit', twitter: 'X / Twitter', google: 'Google' };
async function checkConnections() {
  const box = document.querySelector('#configuration');
  try {
    const response = await fetch('/api/health');
    if (!response.ok) throw Error();
    const config = await response.json();
    const ready = config.ai && config.paidEnabled && Object.values(config.sources).some(Boolean);
    box.classList.toggle('needs-setup', !ready);
    box.textContent = ready ? Object.entries(config.sources).map(([source, provider]) => `${names[source]}: ${provider || 'not configured'}`).join(' · ')
      : 'Setup needed: add OpenAI and Serper API keys to .env, enable API calls, and restart the server.';
  } catch { box.textContent = 'Cannot reach the server. Start the app with npm start.'; box.classList.add('needs-setup'); }
}
function showWarnings(errors = []) {
  warnings.replaceChildren(); warnings.hidden = !errors.length;
  if (errors.length) {
    const title = document.createElement('strong'); title.textContent = 'Some sources were unavailable'; warnings.append(title);
    for (const error of errors) { const p = document.createElement('p'); p.textContent = `${names[error.source] || error.source}: ${error.message}`; warnings.append(p); }
  }
}
function renderCard(item, index) {
  const card = document.createElement('article'); card.className = 'opportunity panel';
  const top = document.createElement('div'); top.className = 'card-top';
  const source = document.createElement('span'); source.className = `source ${item.source}`; source.textContent = `${String(index + 1).padStart(2, '0')} / ${names[item.source] || item.source}`;
  const score = document.createElement('span'); score.className = 'score'; score.textContent = `${item.relevanceScore}/100 relevance`;
  top.append(source, score);
  const summary = document.createElement('h3'); summary.textContent = item.summary;
  const reason = document.createElement('p'); reason.className = 'reason'; reason.textContent = item.relevanceReason;
  const link = document.createElement('a'); link.className = 'card-link';
  try { const url = new URL(item.url); if (!['https:', 'http:'].includes(url.protocol)) return; link.href = url.href; } catch { return; }
  link.textContent = 'Read the original conversation ↗'; link.target = '_blank'; link.rel = 'noopener noreferrer';
  card.append(top, summary, reason, link); results.append(card);
}
document.querySelector('#example').addEventListener('click', () => {
  form.elements.product.value = 'An invoicing app that automatically sends friendly payment reminders and tracks overdue invoices.';
  form.elements.targetCustomer.value = 'Freelance designers and small creative agencies.';
  form.elements.problem.value = 'Freelancers waste time chasing late client payments and need an easier way to manage overdue invoices.';
  form.elements.product.focus();
});
form.addEventListener('submit', async event => {
  event.preventDefault(); submit.disabled = true; document.querySelector('#example').disabled = true;
  results.replaceChildren(); showWarnings(); empty.hidden = true; results.setAttribute('aria-busy', 'true');
  count.textContent = 'SEARCHING'; status.className = 'status loading'; status.textContent = 'Finding conversations and evaluating fit. This can take up to 2 minutes…';
  try {
    const response = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))), signal: AbortSignal.timeout(140000) });
    const data = await response.json(); showWarnings(data.errors);
    if (!response.ok) throw Error(data.error || 'Search failed. Please try again.');
    if (!Array.isArray(data.opportunities)) throw Error('The server returned an invalid response.');
    count.textContent = `${data.opportunities.length} FOUND`;
    status.textContent = data.opportunities.length ? `${data.opportunities.length} opportunities, ranked by relevance to your product.`
      : data.errors?.length === 3 ? 'No sources could complete this search. Check the provider messages below.' : 'No relevant conversations found. Try a broader problem description or a more specific customer group.';
    data.opportunities.forEach(renderCard);
  } catch (error) {
    count.textContent = 'TRY AGAIN'; status.textContent = error.name === 'TimeoutError' ? 'The search took too long. Wait a moment, then try again.' : error.message;
  } finally {
    status.classList.remove('loading'); submit.disabled = false; document.querySelector('#example').disabled = false; results.setAttribute('aria-busy', 'false');
    checkConnections();
  }
});
checkConnections();
