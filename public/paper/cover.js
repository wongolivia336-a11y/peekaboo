(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = $('page');
  const screen = $('screen');
  const film = $('film');
  const sections = [...page.querySelectorAll('section')];
  const assets = new URL('.', $('art').src);
  const two = number => String(number).padStart(2, '0');
  const clock = seconds => two(Math.floor(seconds / 60)) + ':' + two(Math.floor(seconds % 60));

  // A04 numbers the first rendered image 0001. Movie time starts at zero.
  const frames = [
    [16, '橘色的拖鞋，踩在粉笔线上。'],
    [298, '糖纸的声音，比我想的要响。'],
    [653, '他回过头来，等了我一下。'],
    [982, '再高一点。'],
    [1255, '树上刚好有一个人的位置。'],
    [1830, '从他站的地方，只能看见叶子。'],
    [1979, '现在呢？'],
    [2736, '粉笔线还在。'],
  ];
  let leaf = 0;
  function turn(index) {
    leaf = (index + frames.length) % frames.length;
    const [frame, caption] = frames[leaf];
    $('still').src = new URL('stills/A' + String(frame).padStart(4, '0') + '.png', assets);
    $('still').alt = '《寂寞的游戏》第 ' + frame + ' 帧';
    $('caption').textContent = caption;
    $('leaf-number').textContent = two(leaf + 1) + ' / ' + two(frames.length);
    $('timecode').textContent = clock((frame - 1) / 24);
  }
  function openPage(id) {
    const item = document.querySelector('[data-open="' + id + '"]');
    $('badge').className = item.querySelector('.picture').className;
    $('page-title').textContent = item.querySelector('.label').textContent;
    for (const section of sections) section.hidden = section.id !== id;
    if (id === 'book') turn(leaf);
    if (!page.open) page.showModal();
    page.scrollTop = 0;
  }
  document.querySelectorAll('[data-open]').forEach(item => {
    item.onclick = () => openPage(item.dataset.open);
  });
  $('back').onclick = () => turn(leaf - 1);
  $('next').onclick = () => turn(leaf + 1);
  $('compare').onclick = () => {
    leaf = frames.findIndex(([number]) => number === 1830);
    openPage('book');
    $('next').focus({preventScroll: true});
  };
  page.onkeydown = event => {
    if ($('book').hidden) return;
    if (event.key === 'ArrowLeft') turn(leaf - 1);
    if (event.key === 'ArrowRight') turn(leaf + 1);
  };
  let touch;
  $('still').ontouchstart = event => { touch = event.touches[0]; };
  $('still').ontouchend = event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) turn(leaf - Math.sign(dx));
    touch = null;
  };
  if (location.protocol === 'file:') {
    // The editor needs WebGL assets served over HTTP. Offer its source offline.
    $('studio').href = 'https://github.com/wongolivia336-a11y/peekaboo/blob/main/RUNNING.md';
    $('studio').textContent = '分层实验说明 ↗';
    $('studio').target = '_blank';
    $('studio').rel = 'noreferrer';
  }

  for (const dialog of [page, screen]) {
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
  }
  page.onclick = event => {
    if (event.target !== page) return;
    const box = page.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) page.close();
  };

  let timer;
  function wake() {
    clearTimeout(timer);
    screen.classList.remove('quiet');
    if (!film.paused) timer = setTimeout(() => screen.classList.add('quiet'), 2400);
  }
  screen.onpointermove = screen.onpointerdown = film.onplay = film.onpause = wake;
  screen.onkeydown = event => {
    wake();
    if (event.target === film) return; // Native controls own their keyboard shortcuts.
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      film.currentTime += event.key === 'ArrowLeft' ? -5 : 5;
    }
  };
  function project(seconds) {
    if (page.open) page.close();
    if (!screen.open) screen.showModal();
    film.focus({preventScroll: true});
    if (seconds !== undefined) film.currentTime = seconds;
    film.play().catch(error => {
      if (error.name === 'NotSupportedError') $('fallback').hidden = false;
    });
  }
  $('start').onclick = () => project(film.ended ? 0 : undefined);
  $('jump').onclick = () => project((frames[leaf][0] - 1) / 24);
  document.querySelectorAll('[data-begin]').forEach(button => {
    button.onclick = () => project(0);
  });
  film.onerror = () => { $('fallback').hidden = false; };
  function updateCover() {
    const resume = !film.ended && film.currentTime > 0 && !film.error;
    const label = resume ? '继续播放' : film.ended ? '再看一遍' : '播放短片';
    $('play-label').textContent = label;
    $('clock').textContent = resume ? clock(film.currentTime) : '02:00';
    $('start').setAttribute('aria-label', label + '，' + $('clock').textContent);
  }
  film.onended = updateCover;
  screen.onclose = () => {
    if (screen.open) return;
    film.pause();
    clearTimeout(timer);
    updateCover();
  };
})();
