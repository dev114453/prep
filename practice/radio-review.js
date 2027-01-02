'use strict';
const form = document.querySelector('form');
const fields = [...form.querySelectorAll('fieldset')];
const summary = document.querySelector('#summary');
const check = document.querySelector('#check');
const retry = document.querySelector('#retry');
document.querySelector('#print').onclick = () => window.print();
function resetField(field) {
  field.disabled = false;
  field.querySelector('p').hidden = true;
  field.querySelectorAll('input').forEach(input => { input.checked = false; });
  delete field.dataset.result;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  let missed = 0;
  for (const field of fields) {
    const correct = field.querySelector('input:checked').value === field.dataset.answer;
    if (!correct) missed++;
    field.dataset.result = correct ? 'correct' : 'missed';
    field.querySelector('strong').textContent = correct ? 'Correct.' : 'Answer:';
    field.querySelector('p').hidden = false;
    field.disabled = true;
  }
  summary.textContent = (fields.length - missed) + ' / ' + fields.length + (missed ? ' correct. Review the answers below, then retry the ones you missed.' : ' correct. Ready for the full practice test?');
  summary.hidden = false;
  retry.hidden = !missed;
  check.hidden = true;
  summary.focus();
});
retry.onclick = () => {
  const missed = fields.filter(f => f.dataset.result === 'missed');
  missed.forEach(resetField);
  summary.hidden = retry.hidden = true;
  check.hidden = false;
  missed[0].querySelector('input').focus();
};
form.onreset = () => {
  fields.forEach(resetField);
  summary.hidden = retry.hidden = true;
  check.hidden = false;
  fields[0].querySelector('input').focus();
};
