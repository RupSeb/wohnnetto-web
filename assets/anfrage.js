// Anfrageformular im Abschnitt Kontakt. Schickt die Angaben an die Wohnnetto-Datenbank (Supabase, Frankfurt).
// Der Schlüssel ist öffentlich und für den Browser gedacht, die Funktion anfrage_senden prüft und begrenzt die Eingaben.
(function () {
  'use strict';
  var URL_ = 'https://thmsfwjucjvqvdmzoaua.supabase.co/rest/v1/rpc/anfrage_senden';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRobXNmd2p1Y2p2cXZkbXpvYXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3MzAzMTQsImV4cCI6MjExMDMwNjMxNH0.0dlXfbZBfshGb34htkIJzMaMMq4ojMt0HpgN0eMi_lk';
  var f = document.getElementById('anfrage');
  if (!f) return;
  var status = f.querySelector('.f-status'), knopf = f.querySelector('button[type="submit"]');
  function feld(n) { return (f.elements[n] && f.elements[n].value || '').trim(); }
  function fehler(el, text) {
    var box = el.closest('.f-feld'); if (box) box.classList.toggle('f-fehler', !!text);
    if (text) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  f.addEventListener('input', function (e) { if (e.target.matches('input,textarea')) fehler(e.target, ''); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = feld('name'), mail = feld('email'), falsch = [];
    if (name.length < 2) { fehler(f.elements.name, 1); falsch.push(f.elements.name); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { fehler(f.elements.email, 1); falsch.push(f.elements.email); }
    if (falsch.length) { status.textContent = 'Bitte Name und E-Mail-Adresse prüfen.'; status.className = 'f-status f-rot'; falsch[0].focus(); return; }
    knopf.disabled = true; status.className = 'f-status'; status.textContent = 'Wird gesendet …';
    fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ p_name: name, p_firma: feld('firma'), p_email: mail, p_telefon: feld('telefon'), p_nachricht: feld('nachricht'), p_falle: feld('website') })
    }).then(function (r) {
      if (r.ok) return null;
      return r.json().then(function (j) { throw new Error(j && j.message ? j.message : 'Fehler'); }, function () { throw new Error('Fehler'); });
    }).then(function () {
      f.classList.add('f-gesendet');
      f.innerHTML = '<p class="f-titel">Danke, Ihre Anfrage ist angekommen.</p><p class="f-text">Florian Mack meldet sich bei Ihnen, um einen Termin zu vereinbaren.</p>';
      f.setAttribute('tabindex', '-1'); f.focus();
    }).catch(function (err) {
      knopf.disabled = false; status.className = 'f-status f-rot';
      status.textContent = /^Bitte|^Eine|^Gerade/.test(err.message) ? err.message : 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie an fm@mack-steuerberater.de.';
    });
  });
})();
