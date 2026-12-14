// Stellt dem Spiel eine kleine, sichere Schnittstelle zum Desktop bereit.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  quit: () => ipcRenderer.send('app:quit'),
  toggleFullscreen: () => ipcRenderer.send('app:fullscreen'),
  isFullscreen: () => ipcRenderer.invoke('app:isFullscreen')
});
