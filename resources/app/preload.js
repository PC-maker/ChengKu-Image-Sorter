const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  selectImages: () => ipcRenderer.invoke('select-images'),
  exportImages: (data) => ipcRenderer.invoke('export-images', data),
  openFolder: (path) => ipcRenderer.invoke('open-folder', path),
  
  // 进度监听
  onExportProgress: (callback) => ipcRenderer.on('export-progress', callback),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});