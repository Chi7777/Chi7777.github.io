'use strict';
(() => {
  // Destination URLs are added only after the owner supplies them.
  const destinations = {
    stickers: { url: 'https://4tobooth.web.app/sticker/', title: '貼紙貓貓｜客製化貼紙', message: '把喜歡的，變成一張小小的收藏。' },
    wedding: { url: 'https://4tobooth.web.app/?event=OQfzo9EavRdW5oqZvghQ', title: '婚禮拍貼機', message: '把今天的幸福，拍成永遠。' },
    line: { url: 'https://line.me/R/ti/p/@083wgoaz', title: '我的 LINE@', message: '想聊聊你的點子？來 LINE 找我吧。', action: '加入 LINE 好友 ↗' }
  };
  const trigger = document.querySelector('#menu-trigger');
  const panel = document.querySelector('#quest-panel');
  const cards = [...document.querySelectorAll('.quest-card')];
  const dialogue = document.querySelector('#npc-line');
  const toast = document.querySelector('#menu-toast');
  let toastTimer;
  function openMenu(open, restoreFocus = false) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (restoreFocus) trigger.focus();
  }
  function select(card) {
    cards.forEach(item => item.classList.toggle('selected', item === card));
    dialogue.textContent = destinations[card.dataset.destination].message;
  }
  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }
  cards.forEach(card => {
    const destination = destinations[card.dataset.destination];
    if (destination.url) {
      const url = new URL(destination.url);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        card.href = url.href;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.removeAttribute('aria-disabled');
        card.dataset.ready = 'true';
        card.querySelector('.item-state').textContent = destination.action || '前往探索 ↗';
        card.setAttribute('aria-label', `${destination.title}（另開分頁）`);
      }
    }
    card.addEventListener('pointerenter', () => select(card));
    card.addEventListener('focus', () => select(card));
    card.addEventListener('click', event => {
      select(card);
      if (!card.hasAttribute('href')) {
        event.preventDefault();
        notify(`${destination.title}，敬請期待。`);
      }
    });
    card.addEventListener('keydown', event => {
      const index = cards.indexOf(card);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        cards[(index + (event.key === 'ArrowDown' ? 1 : -1) + cards.length) % cards.length].focus();
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        cards[event.key === 'Home' ? 0 : cards.length - 1].focus();
      } else if (event.key === 'Enter' && !card.hasAttribute('href')) {
        event.preventDefault();
        card.click();
      }
    });
  });
  trigger.addEventListener('click', () => openMenu(panel.hidden));
  document.querySelector('#quest-menu').addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      openMenu(false, true);
    }
  });
  openMenu(!matchMedia('(max-width: 650px)').matches);
})();
