const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  onReminderData: (callback) => {
    ipcRenderer.on('reminder-data', (event, data) => callback(data));
  },
  closeWindow: () => {
    ipcRenderer.send('close-window');
  }
});
