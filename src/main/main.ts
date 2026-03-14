/* eslint global-require: off, no-console: off, promise/always-return: off */

/**
 * This module executes inside of electron's main process. You can start
 * electron renderer process from here and communicate with the other processes
 * through IPC.
 *
 * When running `npm run build` or `npm run build:main`, this file is compiled to
 * `./src/main.js` using webpack. This gives us some performance wins.
 */
import path from 'path';
import {
  app,
  BrowserWindow,
  shell,
  ipcMain,
  screen,
  Tray,
  nativeImage,
  Menu,
  dialog,
} from 'electron';
import { autoUpdater } from 'electron-updater';
import log from 'electron-log';
import { resolveHtmlPath } from './util';
import { registerGlobalShortcut } from './modules/shortcut';
import {
  captureScreenArea,
  ensureScreenCapturePermission,
} from './modules/screen';
import { Rect } from '../shared/types';

class AppUpdater {
  constructor() {
    log.transports.file.level = 'info';
    autoUpdater.logger = log;
    autoUpdater.checkForUpdatesAndNotify();
  }
}

let snipWindow: BrowserWindow | null = null;
let resultWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

ipcMain.on('ipc-example', async (event, arg) => {
  const msgTemplate = (pingPong: string) => `IPC test: ${pingPong}`;
  console.log(msgTemplate(arg));
  event.reply('ipc-example', msgTemplate('pong'));
});

// IPC listener to close snip window after selection
ipcMain.on('close-snip', () => {
  if (snipWindow) snipWindow.close();
});

// IPC listener to close result window after selection
ipcMain.on('close-result', () => {
  if (resultWindow) resultWindow.close();
});

ipcMain.on('capture-screen', async (event, rect) => {
  try {
    snipWindow?.hide(); // Hide first for speed, + avoid snip overlay in screen shot
    const { image, scaleFactor } = await captureScreenArea(rect);

    // Close the snip window immediately to feel snappy
    snipWindow?.close();

    // Send the data to the Result Window (which we will build next)
    // For now, let's create a temporary result window or send to Main
    console.log(rect, scaleFactor);
    createResultWindow(image, rect, scaleFactor);
  } catch (e) {
    console.error('Capture failed:', e);
  }
});

if (process.env.NODE_ENV === 'production') {
  const sourceMapSupport = require('source-map-support');
  sourceMapSupport.install();
}

const isDebug =
  process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true';

if (isDebug) {
  // require('electron-debug').default();
}

const installExtensions = async () => {
  const installer = require('electron-devtools-installer');
  const forceDownload = !!process.env.UPGRADE_EXTENSIONS;
  const extensions = ['REACT_DEVELOPER_TOOLS'];

  return installer
    .default(
      extensions.map((name) => installer[name]),
      forceDownload,
    )
    .catch(console.log);
};

const createSnipWindow = () => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  snipWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    // cursorVisible: true,
    alwaysOnTop: true,
    // Cross-platform specific tweaks
    hasShadow: false,
    // enableLargerThanScreen: true,
    webPreferences: {
      preload: app.isPackaged
        ? path.join(__dirname, 'preload.js')
        : path.join(__dirname, '../../.erb/dll/preload.js'),
    },
  });

  // On Mac, allow the window to appear over fullscreen apps
  if (process.platform === 'darwin') {
    snipWindow.setAlwaysOnTop(true, 'screen-saver');
    snipWindow.setVisibleOnAllWorkspaces(true);
  }

  snipWindow.loadURL(resolveHtmlPath('index.html/#snip'));

  snipWindow.on('closed', () => {
    snipWindow = null;
  });
};

const createResultWindow = (image: string, rect: Rect, scaleFactor: number) => {
  resultWindow = new BrowserWindow({
    width: 600,
    height: 400,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    // cursorVisible: true,
    alwaysOnTop: true,
    // Cross-platform specific tweaks
    // hasShadow: false,
    // enableLargerThanScreen: true,
    webPreferences: {
      preload: app.isPackaged
        ? path.join(__dirname, 'preload.js')
        : path.join(__dirname, '../../.erb/dll/preload.js'),
    },
  });
  resultWindow.setBackgroundColor('#00000000');

  // On Mac, allow the window to appear over fullscreen apps
  if (process.platform === 'darwin') {
    resultWindow.setAlwaysOnTop(true, 'screen-saver');
    resultWindow.setVisibleOnAllWorkspaces(true);
  }

  resultWindow.loadURL(resolveHtmlPath('index.html/#result'));

  resultWindow.on('closed', () => {
    resultWindow = null;
  });

  // Send the image data to the result window immediately after it loads
  resultWindow.webContents.on('did-finish-load', () => {
    const tesseractPath = isDebug
      ? '/tesseract'
      : path.join(__dirname, '../../tesseract');
    // In prod, __dirname is release/app/dist/main. We want release/app/tesseract
    console.log('tesseractPath:', tesseractPath);

    resultWindow?.webContents.send('process-image', {
      image,
      rect,
      scaleFactor,
      tesseractPath,
    });
  });
};

/**
 * Add event listeners...
 */

app.on('window-all-closed', () => {
  // Respect the OSX convention of having the application in memory even
  // after all windows have been closed
  // if (process.platform !== 'darwin') {
  //   app.quit();
  // }
  // having this listener active will prevent the app from quitting.
});

const createSystemTray = () => {
  const red = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAACTSURBVHgBpZKBCYAgEEV/TeAIjuIIbdQIuUGt0CS1gW1iZ2jIVaTnhw+Cvs8/OYDJA4Y8kR3ZR2/kmazxJbpUEfQ/Dm/UG7wVwHkjlQdMFfDdJMFaACebnjJGyDWgcnZu1/lrCrl6NCoEHJBrDwEr5NrT6ko/UV8xdLAC2N49mlc5CylpYh8wCwqrvbBGLoKGvz8Bfq0QPWEUo/EAAAAASUVORK5CYII=',
  );
  const green = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAACOSURBVHgBpZLRDYAgEEOrEzgCozCCGzkCbKArOIlugJvgoRAUNcLRpvGH19TkgFQWkqIohhK8UEaKwKcsOg/+WR1vX+AlA74u6q4FqgCOSzwsGHCwbKliAF89Cv89tWmOT4VaVMoVbOBrdQUz+FrD6XItzh4LzYB1HFJ9yrEkZ4l+wvcid9pTssh4UKbPd+4vED2Nd54iAAAAAElFTkSuQmCC',
  );

  tray = new Tray(green);
  tray.setToolTip('GhostWriter');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open App',
      click: () => {
        const wins = BrowserWindow.getAllWindows();
        if (wins.length === 0) {
          createSnipWindow();
        } else {
          wins[0].focus();
        }
      },
    },
    { role: 'quit' },
  ]);

  tray.setContextMenu(contextMenu);
};

app
  .whenReady()
  .then(() => {
    // 2. Register the Magic Shortcut
    registerGlobalShortcut('CommandOrControl+Shift+G', () => {
      if (!snipWindow) createSnipWindow();
    });

    ensureScreenCapturePermission().then((res) => {
      console.log(res);
      if (!res) {
        dialog
          .showMessageBox({
            message: 'Permission Needed: Screen Recording',
            type: 'warning',
            title: 'Permission Needed: Screen Recording',
            detail:
              '⚠️ Unable to capture screen. Please check your system privacy settings to allow [App Name] to record your display.',
          })
          .then((val) => {
            if (process.platform === 'darwin') {
              shell.openExternal(
                'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture',
              );
            }
          });
      }
    });

    createSystemTray();

    app.on('activate', () => {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      // if (mainWindow === null) createWindow();
    });
  })
  .catch(console.log);
