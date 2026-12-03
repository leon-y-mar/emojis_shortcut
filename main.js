const {app,BrowserWindow,Tray,Menu,globalShortcut,ipcMain,clipboard,screen,nativeImage}=require('electron');
const path=require('path');

const SHORTCUT='CommandOrControl+Shift+Space';
const W=330,H=420;
let win,tray;

// Es una UI estática: sin GPU se ahorra memoria y CPU en reposo.
app.disableHardwareAcceleration();
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>show());

function create(){
  win=new BrowserWindow({
    width:W,height:H,show:false,frame:false,resizable:false,maximizable:false,
    minimizable:false,fullscreenable:false,skipTaskbar:true,alwaysOnTop:true,
    transparent:false,backgroundColor:'#0f1c2e',
    webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true,
      spellcheck:false,backgroundThrottling:true}
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname,'src','index.html'));
  win.on('blur',()=>win.hide());           // bolsillo: se esconde al perder foco
  win.on('close',e=>{if(!app.isQuitting){e.preventDefault();win.hide()}});
}

function show(){
  if(!win)return;
  const p=screen.getCursorScreenPoint();
  const wa=screen.getDisplayNearestPoint(p).workArea;
  const x=Math.min(Math.max(p.x-W/2,wa.x),wa.x+wa.width-W);
  const y=Math.min(Math.max(p.y-H/2,wa.y),wa.y+wa.height-H);
  win.setPosition(Math.round(x),Math.round(y),false);
  win.show();win.focus();
  win.webContents.send('shown');
}
const toggle=()=>win.isVisible()?win.hide():show();

ipcMain.handle('copy',(_,t)=>{if(typeof t==='string'&&t.length<32)clipboard.writeText(t)});
ipcMain.on('hide',()=>win.hide());

app.whenReady().then(()=>{
  create();
  tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'assets','tray.png')));
  tray.setToolTip('Emojis');
  tray.on('click',toggle);
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Abrir',click:show},
    {label:'Iniciar con el sistema',type:'checkbox',checked:app.getLoginItemSettings().openAtLogin,
     click:m=>app.setLoginItemSettings({openAtLogin:m.checked})},
    {type:'separator'},
    {label:'Salir',click:()=>{app.isQuitting=true;app.quit()}}
  ]));
  globalShortcut.register(SHORTCUT,toggle);
});

app.on('window-all-closed',e=>e.preventDefault()); // sigue vivo en segundo plano
app.on('will-quit',()=>globalShortcut.unregisterAll());
