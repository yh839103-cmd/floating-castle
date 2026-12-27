/* 用法：npm install 後，npm start 直接試玩；npm run win 產生 Windows 版（dist/） */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),R=path.join(D,'..'),G=path.join(D,'game'),mode=process.argv[2]||'game';
fs.rmSync(G,{recursive:true,force:true});fs.mkdirSync(G);
for(const f of ['index.html','css','js','assets','icon-192.png','icon-512.png','manifest.json'])fs.cpSync(path.join(R,f),path.join(G,f),{recursive:true});
/* 字型改成隨遊戲附上，離線也能顯示 */
const need=[['noto-sans-tc',['400','700','900']],['noto-serif-tc',['700','900']]];let css='';fs.mkdirSync(path.join(G,'fonts'));
for(const [n,ws] of need){const src=path.join(D,'node_modules/@fontsource',n);for(const w of ws)css+=fs.readFileSync(path.join(src,w+'.css'),'utf8').replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g,'').replace(/url\(\.\/files\/([^)]+\.woff2)\)/g,(m,f)=>{fs.copyFileSync(path.join(src,'files',f),path.join(G,'fonts',f));return `url(${f})`});fs.copyFileSync(path.join(src,'LICENSE'),path.join(G,'fonts',n+'-LICENSE.txt'))}
fs.writeFileSync(path.join(G,'fonts/fonts.css'),css);
let h=fs.readFileSync(path.join(G,'index.html'),'utf8');h=h.replace(/<link rel="preconnect"[^>]*>\s*/g,'').replace(/<link href="https:\/\/fonts\.googleapis[^>]*>/,'<link href="fonts/fonts.css" rel="stylesheet">');if(/fonts\.g/.test(h))throw Error('字型連結沒有換掉');fs.writeFileSync(path.join(G,'index.html'),h);
if(mode==='win'){const {packager}=await import('@electron/packager'),ico=(await import('png-to-ico')).default,I=path.join(D,'icon.ico');fs.writeFileSync(I,await ico(path.join(R,'icon-512.png')));
 const out=await packager({...(process.env.ELECTRON_ZIPS?{electronZipDir:process.env.ELECTRON_ZIPS}:{}),dir:D,out:path.join(D,'dist'),overwrite:true,platform:'win32',arch:'x64',name:'FloatingCastle',icon:I,asar:true,prune:true,electronVersion:JSON.parse(fs.readFileSync(path.join(D,'package.json'))).devDependencies.electron,ignore:[/^\/dist/,/^\/node_modules/,/^\/build\.mjs/,/^\/icon\.ico/,/^\/package-lock/],win32metadata:{ProductName:'百層浮城',FileDescription:'百層浮城'}});
 const L=path.join(out[0],'locales');for(const f of fs.readdirSync(L))if(!/^(zh-TW|en-US)\.pak$/.test(f))fs.rmSync(path.join(L,f));
 fs.writeFileSync(path.join(out[0],'玩法說明.txt'),'\ufeff百層浮城 試玩版\r\n\r\n執行 FloatingCastle.exe 開始遊戲，不需要安裝，也不需要網路。\r\nF11 切換全螢幕，Esc 開啟設定（音量、畫質、按鍵）。\r\n\r\n這個程式還沒有做數位簽章，Windows 第一次可能會顯示保護提示。\r\n存檔放在 %APPDATA%\\百層浮城。\r\n');console.log(out[0])}
