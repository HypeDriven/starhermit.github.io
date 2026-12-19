import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright-core';
import { root, languages } from './localize.mjs';
import { games } from './game-library.mjs';
const playable=games.filter(game=>game.live);
const localeCodes=process.env.LOCALES?.split(',')||Object.keys(languages);
const widths=process.env.WIDTHS?.split(',').map(Number)||[1440,390];
const checkHomepage=process.env.PRIVACY_ONLY!=='1';
const locales=localeCodes.map(code=>{
 if(!languages[code])throw new Error(`Unknown test locale: ${code}`);
 return languages[code];
});
const switchLocale=localeCodes.find(code=>code!=='en'&&code!=='ar')||'fr';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp4':'video/mp4'};
const server=createServer(async(req,res)=>{
 try{
  let path=new URL(req.url,'http://localhost').pathname;if(path.endsWith('/'))path+='index.html';
  const file=resolve(root,'.'+path);if(!file.startsWith(root+'/')){res.writeHead(403).end();return;}
  res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[],failures=[];
async function checkCaptions(page,arm,language){
 await page.waitForFunction(()=>document.querySelector('video').currentTime>0);
 const {track,cues,lines,active}=await page.locator('video').evaluate((video,arm)=>{
  const t=video.textTracks[0];
  return {
   track:[video.textTracks.length,t.language,t.mode],
   cues:Array.from(t.cues,cue=>[cue.startTime,cue.endTime,cue.text]),
   lines:JSON.parse(document.getElementById('locale-data').textContent).trailers[arm],
   active:t.activeCues[0]?.text,
  };
 },arm);
 assert.deepEqual(track,[1,language,'showing']);
 assert.deepEqual(cues,[[0,3,lines[0]],[3,6,lines[1]],[6,9.5,lines[2]]]);
 assert.equal(active,lines[0]);
}
try{
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:950},reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push(r.url());});
  await page.route('https://www.googletagmanager.com/**',r=>r.fulfill({body:''}));
  for(const locale of locales){
   const prefix=locale.code==='en'?'':'/'+locale.code;
   if(checkHomepage){
    await page.goto(base+prefix+'/');
    assert.equal(await page.locator('html').getAttribute('lang'),locale.code);
    assert.equal(await page.locator('.language-option').count(),Object.keys(languages).length);
    assert.equal(await page.locator('.language-picker summary img').getAttribute('src'),locale.flag);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${locale.code} homepage ${width} overflow`);
    assert.equal(await page.locator('.hero-title').evaluate(heading=>heading.scrollWidth<=heading.clientWidth+2),true,`${locale.code} hero title ${width} overflow`);
    const observatoryArtwork = await page.locator('.observatory-art img').evaluate(img => ({
     loaded: img.complete && img.naturalWidth > 0,
     path: new URL(img.currentSrc).pathname,
    }));
    assert.deepEqual(observatoryArtwork, {
     loaded: true,
     path: width <= 680 ? '/img/observatory-mobile.webp' : '/img/observatory.webp',
    });
    assert.equal(await page.locator('.hero-visual img').evaluate(e=>e.complete&&e.naturalWidth>0),true);
    const heroURL=new URL(await page.locator('.hero-feature').getAttribute('href'));
    assert.equal(heroURL.origin,'https://dashboard.starhermit.com');
    assert.match(heroURL.pathname,/^\/play\/[a-f0-9-]{36}$/);
    assert.equal(heroURL.searchParams.get('lang'),locale.code);
    assert.equal(await page.locator('.featured-card a').count(),5);
    await page.locator('.more-games > summary').evaluate(summary=>summary.click());
    assert.equal(await page.locator('.ranked-game:visible').count(),games.length);
    assert.equal(await page.locator('.trailer-button:visible').count(),playable.length+1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${locale.code} library ${width} overflow`);
    assert.equal(await page.locator('video').getAttribute('src'),null);
    const card=page.locator('[data-feature-arm]').first();
    await card.locator('button').click();
    assert.equal(await page.locator('.screening a').getAttribute('href'),await card.locator('a').getAttribute('href'));
    await checkCaptions(page,await card.getAttribute('data-feature-arm'),locale.code);
    await page.keyboard.press('Escape');
    await page.waitForSelector('video[src]',{state:'detached'});
   }
   await page.goto(base+prefix+'/privacy.html');
   assert.equal(await page.locator('html').getAttribute('lang'),locale.code);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${locale.code} privacy ${width} overflow`);
   console.log(`${width}px: ${locale.code} ${checkHomepage?'homepage and ':''}privacy passed`);
  }
  if(checkHomepage){
   await page.evaluate(()=>localStorage.setItem('starhermit-language','en'));
   await page.goto(base+'/');
   const arms=await page.locator('[data-feature-arm]').evaluateAll(items=>items.map(item=>item.dataset.featureArm));
   assert.deepEqual(arms,playable.map(game=>game.arm));
   for(const arm of arms){
    await page.goto(base+'/?feature_preview='+arm);
    const feature=page.locator('.hero-feature');
    const source=page.locator('[data-feature-arm="'+arm+'"]');
    assert.equal(await feature.getAttribute('data-featured-game'),arm);
    assert.equal(await feature.getAttribute('href'),await source.evaluate(card=>(card.matches('a')?card:card.querySelector('a')).getAttribute('href')));
    assert.equal(await feature.locator('strong').textContent(),await source.locator('h3, .game-tile-name').textContent());
    assert.equal(await feature.locator('img').getAttribute('src'),await source.locator('img').getAttribute('src'));
    assert.equal(await page.locator('.showcase .game-description').textContent(),await source.locator('.game-description').textContent());
    const trigger=page.locator('.showcase .trailer-button');
    await trigger.click();
    await page.waitForSelector('.screening[open]');
    assert.equal(await page.locator('#trailer-title').textContent(),await feature.locator('strong').textContent());
    assert.equal(await page.locator('.screening a').getAttribute('href'),await feature.getAttribute('href'));
    assert.equal(await page.locator('video').getAttribute('src'),'/trailers/'+arm.replaceAll('_','-')+'.mp4');
    await checkCaptions(page,arm,'en');
    await page.keyboard.press('Escape');
    await page.waitForSelector('video[src]',{state:'detached'});
    assert.ok(await trigger.evaluate(button=>button===document.activeElement));
    assert.ok(!(await context.cookies()).some(cookie=>cookie.name==='sh_ab_feature_v2'));
   }
   await page.goto(base+'/ar/');
   await page.locator('.more-games > summary').click();
   const tile=page.locator('.game-wall [data-feature-arm]').last();
   await tile.locator('button').click();
   await checkCaptions(page,await tile.getAttribute('data-feature-arm'),'ar');
   assert.equal(await page.locator('#trailer-description').textContent(),await tile.locator('p').textContent());
   assert.equal(await page.locator('.screening a').getAttribute('href'),await tile.locator('a').getAttribute('href'));
   await page.locator('.dismiss').click();
   await page.waitForSelector('dialog[open]',{state:'detached'});
  }
  await page.goto(base+'/ar/?ref=test#play');
  await page.locator('.language-picker summary').focus();await page.keyboard.press('Enter');
  for(const flag of await page.locator('.language-option img').all())assert.equal(await flag.evaluate(e=>e.complete&&e.naturalWidth>0),true);
  await page.screenshot({path:`/tmp/starhermit-language-menu-${width}.png`});
  await page.keyboard.press('Escape');assert.equal(await page.locator('.language-picker').getAttribute('open'),null);
  await page.locator('.language-picker summary').click();
  await page.locator(`.language-option[data-language="${switchLocale}"]`).click();
  await page.waitForURL(`**/${switchLocale}/?ref=test#play`);
  assert.equal(await page.evaluate(()=>localStorage.getItem('starhermit-language')),switchLocale);
  await page.goto(base+'/');await page.waitForURL(`**/${switchLocale}/`);
  await page.locator('.english-original').click();await page.waitForURL(base+'/');
  assert.equal(await page.evaluate(()=>localStorage.getItem('starhermit-language')),'en');
  await context.close();
 }
 const noJS=await browser.newContext({javaScriptEnabled:false});const page=await noJS.newPage();
 await page.goto(base+'/es/');assert.ok((await page.locator('.hero-sub').textContent()).trim());
 await page.locator('.language-picker summary').click();await page.locator('.language-option[data-language="ar"]').click();await page.waitForURL('**/ar/');
 await noJS.close();assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 console.log(`Browser checks passed at ${widths.join('/')}px: ${locales.length} selected languages, homepage, privacy, image flags, preference, query/hash preservation, no-JS content and switching, no runtime errors or missing assets.`);
}finally{await browser.close();await new Promise(r=>server.close(r));}
