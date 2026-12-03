const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('api',{
  copy:t=>ipcRenderer.invoke('copy',t),
  hide:()=>ipcRenderer.send('hide'),
  onShow:cb=>ipcRenderer.on('shown',()=>cb())
});
