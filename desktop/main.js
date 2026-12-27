/* 百層浮城桌面版：用自己的協定讀取打包好的檔案，不需要網路 */
const {app,BrowserWindow,protocol,net,shell,Menu}=require('electron'),path=require('path'),{pathToFileURL}=require('url');
const ROOT=path.join(__dirname,'game'),HOME='game://castle/index.html';
protocol.registerSchemesAsPrivileged([{scheme:'game',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,codeCache:true}}]);
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
if(!app.requestSingleInstanceLock())app.quit();
let win;
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(()=>{Menu.setApplicationMenu(null);
 protocol.handle('game',r=>{const f=path.normalize(path.join(ROOT,decodeURIComponent(new URL(r.url).pathname)));if(f!==ROOT&&!f.startsWith(ROOT+path.sep))return new Response('',{status:403});return net.fetch(pathToFileURL(f).toString()).catch(()=>new Response('',{status:404}))});
 win=new BrowserWindow({width:1600,height:900,minWidth:960,minHeight:540,show:false,backgroundColor:'#0c1220',title:'百層浮城',icon:path.join(ROOT,'icon-512.png'),webPreferences:{contextIsolation:true,sandbox:true,spellcheck:false,nodeIntegration:false,backgroundThrottling:false}});
 win.once('ready-to-show',()=>{win.maximize();win.show()});
 win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||i.key==='Enter'&&i.alt)){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
 win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:'deny'}});
 win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('game://castle/'))e.preventDefault()});
 win.webContents.session.setPermissionRequestHandler((w,p,cb)=>cb(p==='fullscreen'||p==='pointerLock'));
 win.loadURL(HOME)});
app.on('window-all-closed',()=>app.quit());
