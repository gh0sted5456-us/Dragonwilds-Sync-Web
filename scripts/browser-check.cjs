// Run against an assembled site served at http://127.0.0.1:8765.
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL || 'chrome'});
 try {
 const page=await browser.newPage();
 const path = require('node:path');
 // Exercise the assembled pages directly in CI or on a developer machine
 // without a separate server or any third-party requests.
 if (process.env.SITE_OFFLINE) {
  const root = path.resolve('_site');
  await page.route('**/*', route => {
   const url = new URL(route.request().url());
   const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
   if (url.origin !== 'http://127.0.0.1:8765' || !file.startsWith(root + path.sep)
       || !fs.existsSync(file) || !fs.statSync(file).isFile()) return route.abort();
   return route.fulfill({path:file});
  });
 }
 page.setDefaultTimeout(6000);
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync('qa',{recursive:true});
 for(const [width,height] of [[1920,1080],[1366,768],[768,1024],[360,800]]){
  await page.setViewportSize({width,height});
  for(const route of ['index','downloads','runeschema','changelog','docs']){
   await page.goto(`http://127.0.0.1:8765/${route}.html`);
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${route} overflow at ${width}`);
   if(width<=820){
    const toggle=page.locator('[data-nav-toggle]');
    await toggle.focus(); await page.keyboard.press('Enter');
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('[data-nav]').isVisible(),true);
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    assert.equal(await toggle.evaluate(e=>e===document.activeElement),true);
   }
   if(route==='changelog'){
    for(const summary of await page.locator('summary').all()){await summary.focus();await page.keyboard.press('Enter');}
    assert.equal(await page.locator('details:not([open])').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   }
   await page.screenshot({path:`qa/${route}-${width}.png`,fullPage:true});
  }
 }
 for(const route of ['setup','mod-packaging','runeschema-authoring','servers','world-builder']){
  await page.goto(`http://127.0.0.1:8765/${route}.html`);
  await page.screenshot({path:`qa/${route}-360.png`,fullPage:true});
 }
 for (const width of [1366, 360]) {
  await page.setViewportSize({width,height:820});
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.getByRole('button',{name:'Next screenshot'}).click();
  await page.getByText('Saves & Worlds',{exact:false}).first().waitFor();
  await page.keyboard.press('ArrowLeft');
  await page.locator('figure:visible .enlarge').click();
  assert(await page.locator('dialog').isVisible());
  await page.keyboard.press('Escape');
  await page.goto('http://127.0.0.1:8765/docs.html#crashes');
  await page.locator('#crashes').waitFor();
  const finder = page.getByRole('searchbox');
  await finder.fill("WGS");
  assert.equal(await page.locator('.topics a:visible').count(),1);
  await finder.press('Enter');
  await page.locator('#saves').waitFor();
  await page.goBack();
  await page.locator('#crashes').waitFor();
  await finder.fill('nonexistentTopic');
  assert.match(await page.locator('#matches').innerText(),/No guide/);
  await finder.press('Escape');
  const links=await page.locator('.topics a').all();
  assert.equal(links.length,14);
  for(const link of links) {
   const id=await link.getAttribute('href');
   await link.click();
   await page.locator(id).waitFor();
   assert.equal(await page.locator('.steps article:visible').count(),1);
   assert(await page.locator(id+' img').evaluate(async el=>{await el.decode();return el.naturalWidth>0;}));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,id+' overflow');
  }
  await page.locator('#openai .enlarge').click();
  await page.getByRole('button',{name:'Close screenshot'}).click();
  assert.equal(await page.locator('dialog').isVisible(),false);
 }
 console.log('All 14 guide links, screenshots, search, history, gallery and zoom passed on desktop and mobile.');
 assert.deepEqual(errors,[]);
 } finally { await browser.close(); }
 console.log('20 public-page viewport checks passed; mobile keyboard menus, all changelog accordions, and reference-page runtime smoke checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
