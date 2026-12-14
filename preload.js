// Stellt dem Spiel eine kleine, sichere Schnittstelle zum Desktop bereit.
const { contextBridge, ipcRenderer } = require('electron');

let version = '';
try { version = ipcRenderer.sendSync('app:version'); } catch (e) {}

contextBridge.exposeInMainWorld('desktop', {
  version,
  quit: () => ipcRenderer.send('app:quit'),
  toggleFullscreen: () => ipcRenderer.send('app:fullscreen'),
  isFullscreen: () => ipcRenderer.invoke('app:isFullscreen')
});
