const opener = document.querySelector('.menu-btn');
const menu = document.querySelector('#menu');
if (opener && menu && typeof menu.showModal === 'function') {
  opener.hidden = false;
  opener.addEventListener('click', () => menu.showModal());
  menu.addEventListener('close', () => opener.focus());
}

// Keep the current section when switching between matching pages.
const languageLink = document.querySelector('.lang-switch');
if (languageLink) {
  const syncSection = () => {
    languageLink.hash = location.hash;
  };
  syncSection();
  window.addEventListener('hashchange', syncSection);
}
