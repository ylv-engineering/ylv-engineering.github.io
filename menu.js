const opener = document.querySelector('.menu-btn');
const menu = document.querySelector('#menu');
if (opener && menu && typeof menu.showModal === 'function') {
  opener.hidden = false;
  opener.addEventListener('click', () => menu.showModal());
  menu.addEventListener('close', () => opener.focus());
}
