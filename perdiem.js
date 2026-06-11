console.log('LF perdiem.js loaded from GitHub');

function getMonthValue() {
  var select = document.getElementById('Field402');
  var selected = select ? select.querySelector('.fl-dropdown-label') : null;
  return selected ? selected.innerText.trim() : '';
}

function setFieldValue(fieldId, value) {
  var el = document.getElementById(fieldId);
  if (!el) return;
  var nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  nativeInputValueSetter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function fetchPerDiem() {
  var zipEl = document.getElementById('Field395');
  if (!zipEl) return;
  var zip = zipEl.value.trim();
  var monthLabel = getMonthValue();
  if (!zip) return;

  var today = new Date();
  var calMonth = today.getMonth() + 1;
  var calYear = today.getFullYear();
  var fiscalYear = (calMonth >= 10) ? calYear + 1 : calYear;

  var monthMap = {
    'January':'Jan','February':'Feb','March':'Mar','April':'Apr',
    'May':'May','June':'Jun','July':'Jul','August':'Aug',
    'September':'Sep','October':'Oct','November':'Nov','December':'Dec'
  };
  var monthKey = monthMap[monthLabel] || 'Jan';

  setFieldValue('Field401', fiscalYear);

  fetch('https://api.gsa.gov/travel/perdiem/v2/rates/zip/' + zip + '/year/' + fiscalYear + '?api_key=5fa5a5e2-0bb2-4d3b-a25d-3be628da9b88')
    .then(function(r) { return r.json(); })
    .then(function(data) {
      var rate = data.rates[0].rate[0];
      var lodging = rate.months[monthKey] || 107;
      var meals = rate.meals;
      var breakfast = Math.round(meals * 0.20);
      var lunch     = Math.round(meals * 0.30);
      var dinner    = Math.round(meals * 0.50);
      setFieldValue('Field396', rate.city);
      setFieldValue('Field397', data.rates[0].state || '');
      setFieldValue('Field398', data.rates[0].county || '');
      setFieldValue('Field399', lodging);
      setFieldValue('Field403', breakfast);
      setFieldValue('Field404', lunch);
      setFieldValue('Field405', dinner);
    })
    .catch(function() {
      setFieldValue('Field396', 'Standard CONUS');
      setFieldValue('Field397', '');
      setFieldValue('Field398', '');
      setFieldValue('Field399', 107);
      setFieldValue('Field403', 12);
      setFieldValue('Field404', 18);
      setFieldValue('Field405', 29);
    });
}

function initPerDiem() {
  var zipEl = document.getElementById('Field395');
  var monthEl = document.getElementById('Field402');

  if (!zipEl || !monthEl) {
    setTimeout(initPerDiem, 500);
    return;
  }

  console.log('Per Diem fields found, attaching listeners');
  zipEl.addEventListener('change', fetchPerDiem);

  var observer = new MutationObserver(function() {
    fetchPerDiem();
  });
  observer.observe(monthEl, { childList: true, subtree: true });
}

setTimeout(initPerDiem, 1000);
