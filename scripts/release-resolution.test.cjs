const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const code = fs.readFileSync('website/site-overhaul.js','utf8');
const base = 'https://github.com/gh0sted5456-us/Dragonwilds-Sync/releases';
const defaultKinds = ['windows-installer','windows-portable','windows-checksums','linux','linux-checksums'];
async function resolve(assets, fail = false, kinds = defaultKinds) {
  const links = kinds.map(kind => ({dataset:{syncDownload:kind},href:base,textContent:''}));
  vm.runInNewContext(code, {URL, AbortSignal, document:{querySelector:()=>null,querySelectorAll:selector=>selector==='[data-sync-download]'?links:[]}, fetch:async()=>{if(fail)throw Error();return {ok:true,json:async()=>({tag_name:'v0.2.32',html_url:base+'/tag/v0.2.32',assets})};}});
  await new Promise(resolve=>setImmediate(resolve));
  return links;
}
test('resolves both Windows NSIS setup installer and Windows portable EXE, excludes headless, and resolves checksums',async()=>{
  const names=[
    'Dragonwilds-Sync-headless.exe',
    'Dragonwilds-Sync-headless.AppImage',
    'Dragonwilds-Sync_0.2.32_x64-setup.exe',
    'Dragonwilds-Sync_0.2.32_x64-portable.exe',
    'checksums-windows.sha256',
    'Dragonwilds-Sync_0.2.32_amd64.AppImage',
    'checksums-linux.sha256'
  ];
  const links=await resolve(names.map(name=>({name,browser_download_url:base+'/download/v0.2.32/'+name})));
  assert.deepEqual(links.map(l=>l.href),names.slice(2).map(n=>base+'/download/v0.2.32/'+n));
  assert.equal(links[0].textContent,'Download Windows Setup ↓');
  assert.equal(links[1].textContent,'Download Windows Portable ↓');
  assert.equal(links[3].textContent,'Download Linux AppImage ↓');
});
test('resolves *installer*.exe naming for Windows installer and keeps portable separate',async()=>{
  const names=['Dragonwilds-Sync-installer.exe','Dragonwilds-Sync.exe'];
  const links=await resolve(names.map(name=>({name,browser_download_url:base+'/download/v0.2.32/'+name})),false,['windows-installer','windows-portable']);
  assert.deepEqual(links.map(l=>l.href),names.map(n=>base+'/download/v0.2.32/'+n));
});
test('missing platform assets lead to release details',async()=>{
  const links=await resolve([]);assert.ok(links.every(l=>l.href===base+'/tag/v0.2.32'));
});
test('API failures retain release history',async()=>{
  const links=await resolve([],true);assert.ok(links.every(l=>l.href===base));
});
test('untrusted asset URLs cannot replace release links',async()=>{
  const links=await resolve([
    {name:'Dragonwilds-Sync_0.2.32_x64-setup.exe',browser_download_url:'javascript:alert(1)'},
    {name:'portable.exe',browser_download_url:'https://evil.example/portable.exe'}
  ],false,['windows-installer','windows-portable']);
  assert.deepEqual(links.map(l=>l.href),[base,base]);
});
