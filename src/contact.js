const form = document.getElementById('contact-form');
const formWrap = document.getElementById('contact-form-wrap');
const success = document.getElementById('contact-success');
const resetBtn = document.getElementById('contact-reset');

if (form && formWrap && success) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formWrap.hidden = true;
    success.hidden = false;
  });
}

if (resetBtn && formWrap && success) {
  resetBtn.addEventListener('click', () => {
    form.reset();
    success.hidden = true;
    formWrap.hidden = false;
  });
}
