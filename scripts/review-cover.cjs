const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const out = process.env.REVIEW_DIR ?? 'edits/evidence/paper';
  fs.mkdirSync(out, {recursive:true});
  const browser = await chromium.launch({
    headless: true, executablePath: process.env.CHROME_PATH,
    args: ['--disable-background-networking', '--disable-extensions', '--disable-sync', '--disable-crash-reporter', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({viewport:{width:1440, height:900}, hasTouch:true, reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  page.setDefaultTimeout(10000);
  const shot = name => page.screenshot({path:path.join(out, name+'.png'),fullPage:true});
  const cover = async url => {
    await page.goto(url);
    await page.evaluate(async () => { await document.fonts.ready; await document.querySelector('#art').decode(); });
    assert(await page.evaluate(() => document.fonts.check('20px Notebook')));
    console.log('Cover', page.url());
  };
  const play = async () => {
    await page.waitForFunction(() => document.querySelector('video').currentTime > .1 && document.querySelector('video').readyState >= 2 && !document.querySelector('video').paused);
    const duration = await page.evaluate(() => document.querySelector('video').duration);
    console.log('duration',duration);
    assert(Math.abs(duration-120)<.1);
    await page.waitForFunction(() => document.querySelector('video').readyState >= 2 && !document.querySelector('video').seeking);
  };
  let server;
  try {
    await cover(pathToFileURL(path.resolve('index.html')).href);
    for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['narrow',320,568],['tablet',768,1024],['laptop',1280,720]]) {
      await page.setViewportSize({width,height});
      console.log(name, await page.evaluate(() => [document.body.scrollHeight,document.body.scrollWidth]));
      assert(await page.evaluate(() => document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight));
      await shot(name);
    }
    console.log('H264',await page.evaluate(() => document.querySelector('video').canPlayType('video/mp4; codecs="avc1.64001f"')));
    await page.click('.story');
    await shot('story');
    await page.keyboard.press('Escape');
    await page.click('.book');
    await page.waitForSelector('#still');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('#still').naturalWidth===896);
    await shot('book');
    await page.click('#jump');
    await play();
    await shot('screen');
    const position = () => page.evaluate(() => document.querySelector('video').currentTime);
    const leave = async () => {
      await page.evaluate(() => {
        window.screenClosed = new Promise(resolve => {
          document.querySelector('#screen').addEventListener('close', () => resolve(true), {once:true});
        });
      });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#screen').open);
      await page.evaluate(() => window.screenClosed);
      assert(await page.evaluate(() => document.querySelector('video').paused));
    };
    assert(Math.abs(await position() - 297/24) < 1.5);
    await leave();
    assert.equal(await page.textContent('#play-label'), '继续播放');
    const stopped = await position();
    await page.click('#start');
    await play();
    assert((await position()) >= stopped);
    await leave();
    await page.setViewportSize({width:390,height:844});
    await page.tap('.crew');
    assert.equal(await page.textContent('#page-title'),'主创');
    await shot('crew');
    await page.tap('#page .close');
    await page.tap('.notes');
    await shot('notes');
    await page.tap('#compare');
    for (const num of [1830,1979]) {
      await page.waitForFunction(n => {
        const still = document.querySelector('#still');
        return still.src.endsWith(n+'.png') && still.complete && still.naturalWidth === 896;
      }, num);
      await shot('leaf-'+num);
      if (num === 1830) await page.tap('#next');
    }
    await page.tap('#jump');
    await play();
    assert(Math.abs(await position()-1978/24)<1.5);
    await page.evaluate(() => { document.querySelector('video').currentTime = 119.7; });
    await page.waitForFunction(() => document.querySelector('video').ended);
    await leave();
    assert.equal(await page.textContent('#play-label'),'再看一遍');
    await page.tap('#start');
    await play();
    assert(await position()<1.5);
    await leave();
    console.log('MP4 duration, seek, pause, resume and replay passed.');

    const vite = await import('vite');
    for (const mode of ['preview','dev']) {
      server = mode === 'preview' ? await vite.preview({preview:{port:0,host:'127.0.0.1'}}) :
        await vite.createServer({server:{port:0,host:'127.0.0.1'}});
      if (mode === 'dev') await server.listen();
      const url = 'http://127.0.0.1:'+server.httpServer.address().port+'/';
      await page.setViewportSize({width:1366,height:820});
      await cover(url);
      await page.click('.story');
      await page.click('#story [data-begin]');
      await play();
      await leave();
      await page.click('.notes');
      assert.equal(await page.textContent('#studio'), '早期分层实验 ↗');
      await page.goto(url + '?frame=480&capture=1');
      await page.waitForFunction(() => window.__PEEKABOO__, undefined, {timeout:40000});
      assert.equal(await page.evaluate(() => window.__PEEKABOO__.totalFrames),2160);
      assert.equal(await page.locator('#stage-host canvas').isVisible(),true);
      assert.equal(await page.locator('.editor').isVisible(),false);
      console.log('Frame redirect and capture OK in', mode);
      if (mode === 'preview') {
        await page.goto(url + 'studio.html?frame=480');
        await page.waitForFunction(() => window.__PEEKABOO__, undefined, {timeout:30000});
        await page.click('#next-frame');
        assert.match(await page.textContent('#frame-readout'),/481/);
        await page.click('#show-masks');
        await page.click('#show-masks');
        await page.evaluate(() => document.fonts.ready);
        await shot('studio');
        await page.click('.screen-top a');
        await page.waitForSelector('#art');
      }
      await page.goto('about:blank');
      if (mode === 'dev') await server.close();
      else await new Promise(resolve => server.httpServer.close(resolve));
      server = null;
    }
    assert.deepEqual(errors, []);
    console.log('No page errors or failed HTTP responses.');
  } finally {
    if (errors.length) console.error(errors);
    await browser.close();
    if (server?.close) await server.close();
    else server?.httpServer.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
