const { app, BrowserWindow } = require('electron');
const path = require('path');

let reminderWindow = null;

// 从命令行参数获取提醒数据
const reminderData = process.argv[2] ? JSON.parse(process.argv[2]) : null;

function createWindow() {
  reminderWindow = new BrowserWindow({
    width: 450,
    height: 300,
    alwaysOnTop: true,
    frame: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  reminderWindow.loadFile(path.join(__dirname, 'reminder.html'));
  
  // 窗口加载完成后发送提醒数据
  reminderWindow.webContents.on('did-finish-load', () => {
    if (reminderData) {
      reminderWindow.webContents.send('reminder-data', reminderData);
    }
  });

  // 窗口居中显示
  reminderWindow.center();
  
  // 关闭时退出应用
  reminderWindow.on('closed', () => {
    reminderWindow = null;
    app.quit();
  });
}

// Electron准备就绪后创建窗口
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出
app.on('window-all-closed', () => {
  app.quit();
});
