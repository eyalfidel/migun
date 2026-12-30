(function () {
  var form = document.getElementById('join');
  var status = form.querySelector('.status');
  var button = form.querySelector('button');
  var f = form.elements;

  function fail(input, text) {
    input.setAttribute('aria-invalid', 'true');
    status.textContent = text;
    input.focus();
    return false;
  }

  function valid() {
    ['name', 'phone', 'city'].forEach(function (n) { f[n].removeAttribute('aria-invalid'); });
    if (!f.name.value.trim()) return fail(f.name, 'נא למלא שם מלא');
    var digits = f.phone.value.replace(/\D/g, '');
    if (!/^[\d\s+()\-]+$/.test(f.phone.value) || digits.length < 9 || digits.length > 15) return fail(f.phone, 'נא למלא מספר נייד תקין');
    if (!f.city.value.trim()) return fail(f.city, 'נא למלא עיר');
    return true;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    status.textContent = '';
    if (!valid()) return;
    button.disabled = true;
    status.textContent = 'עוד רגע…';
    try {
      if (!window.FORM_ENDPOINT) throw new Error('FORM_ENDPOINT is not set');
      // בלי כותרת JSON, כדי שהדפדפן לא ישלח בקשת preflight שגוגל לא עונה לה
      var res = await fetch(window.FORM_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify({
          name: f.name.value.trim(),
          phone: f.phone.value.trim(),
          role: f.role.value.trim(),
          city: f.city.value.trim(),
          council: f.council.checked,
          website: f.website.value
        })
      });
      var out = await res.json();
      if (!out.ok) throw new Error(out.error);
      form.reset();
      status.textContent = 'תודה! הפרטים התקבלו.';
    } catch (err) {
      console.error(err);
      status.textContent = 'השליחה לא הצליחה, הפרטים לא נשמרו. נסו שוב בעוד רגע.';
    } finally {
      button.disabled = false;
    }
  });
})();
