// LiveBook 活页课本 · Electron 主进程（本地静态服务 + 无外网运行）
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.join(__dirname, 'site');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.pdf': 'application/pdf', '.map': 'application/json'
};
const TITLE = '活页课本 · LiveBook';

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, 'http://127.0.0.1');
        let rel = decodeURIComponent(u.pathname);
        if (rel.includes('\0')) throw new Error('bad path');
        let fp = path.normalize(path.join(SITE, rel));
        if (!fp.startsWith(SITE)) { res.writeHead(403); res.end('Forbidden'); return; }
        if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
        else if (!fs.existsSync(fp) && !path.extname(rel)) fp = path.join(SITE, 'index.html');
        if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) { res.writeHead(404); res.end('Not Found'); return; }
        const ext = path.extname(fp).toLowerCase(), stat = fs.statSync(fp);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(fp).pipe(res);
      } catch (e) { res.writeHead(500); res.end('Server error'); }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

app.setAppUserModelId('com.yuansec.livebook');

function createWindow(url) {
  const win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 600, show: false,
    backgroundColor: '#f7f6f2', title: TITLE, icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, webSecurity: true, backgroundThrottling: false }
  });
  win.setMenuBarVisibility(false);
  const wc = win.webContents;
  const openUrl = (raw) => {
    let u; try { u = new URL(raw, wc.getURL()).href; } catch (_) { return; }
    if (u.startsWith(url)) { win.loadURL(u); return; }
    if (/^https?:/i.test(u)) shell.openExternal(u).catch(() => {});
  };
  wc.setWindowOpenHandler(({ url: u }) => { openUrl(u); return { action: 'deny' }; });
  wc.on('will-navigate', (e, u) => { if (!u.startsWith(url)) { e.preventDefault(); openUrl(u); } });
  wc.on('will-attach-webview', (e) => e.preventDefault());
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  wc.on('did-fail-load', (_e, code, desc, failed) => { if (code !== -3) dialog.showErrorBox('页面加载失败', desc + ' (' + code + ')\n' + failed); });
  win.once('ready-to-show', () => { if (process.env.LIVEBOOK_SMOKE !== '1') win.show(); });
  win.loadURL(url);
  return win;
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  let server;
  try { server = await startServer(); } catch (e) { dialog.showErrorBox('启动失败', String(e)); app.exit(2); return; }
  const base = `http://127.0.0.1:${server.address().port}/`;
  const win = createWindow(base);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(base); });
  if (process.env.LIVEBOOK_SMOKE === '1') {
    win.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 2200));
        const info = await win.webContents.executeJavaScript("({title:document.title,hasCanvas:!!document.querySelector('canvas'),root:!!document.querySelector('#app')})").catch(() => ({title:document.title}));
        const ok = !!info.title && (info.hasCanvas || info.root || /LiveBook|活页/.test(info.title));
        console.log('LIVEBOOK_SMOKE ' + JSON.stringify(info) + ' OK=' + ok);
        app.exit(ok ? 0 : 3);
      } catch (e) { console.log('LIVEBOOK_SMOKE_ERR ' + (e && e.message)); app.exit(4); }
    });
  }
});
app.on('window-all-closed', () => app.quit());