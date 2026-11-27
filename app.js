'use strict';

document.querySelectorAll('[data-video]').forEach((cover) => {
  cover.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.className = 'video-frame';
    frame.src = 'https://vk.com/video_ext.php?oid=-179857931&id=' + cover.dataset.video + '&autoplay=1';
    frame.title = cover.getAttribute('aria-label');
    frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    frame.allowFullscreen = true;
    cover.replaceWith(frame);
    frame.focus();
  });
});

const parentOrigin = new URLSearchParams(location.search).get('parentOrigin');

if (window.parent !== window && /^https?:\/\/[^/]+$/.test(parentOrigin || '')) {
  document.documentElement.classList.add('embedded');
  const send = (type, data = {}) => {
    window.parent.postMessage({ channel: 'sng-online', type, ...data }, parentOrigin);
  };

  const checkout = document.getElementById('course-pay');
  let connected = false;
  let paymentReady = false;

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== parentOrigin) return;
    if (event.data?.channel !== 'sng-online' || event.data.type !== 'configure') return;
    connected = true;
    paymentReady = event.data.paymentReady === true;
  });

  document.querySelectorAll('a[href^="https://"]').forEach((link) => {
    if (!link.hasAttribute('data-video')) link.target = '_top';
  });

  checkout.addEventListener('click', (event) => {
    if (!paymentReady || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    send('pay');
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1));
      if (!connected || !target || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      send('anchor', { top: target.getBoundingClientRect().top + window.scrollY });
    });
  });

  let lastHeight = 0;
  const reportHeight = () => {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (height > 0 && height !== lastHeight) {
      lastHeight = height;
      send('resize', { height });
    }
  };
  new ResizeObserver(reportHeight).observe(document.body);
  send('ready');
  reportHeight();
}
