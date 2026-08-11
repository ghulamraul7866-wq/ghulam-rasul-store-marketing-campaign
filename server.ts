import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr/node';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');
const app = express();
const commonEngine = new CommonEngine();

app.set('view engine', 'html');
app.set('views', browserDistFolder);
app.use(express.static(browserDistFolder, { maxAge: '1y', index: false }));

app.get('/*splat', (req, res, next) => {
  const { protocol, originalUrl, baseUrl, headers } = req;
  commonEngine.render({
    bootstrap,
    documentFilePath: indexHtml,
    url: `${protocol}://${headers.host}${originalUrl}`,
    publicPath: browserDistFolder,
    providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
  }).then((html) => res.send(html)).catch(next);
});

if (process.env['PORT']) {
  app.listen(Number(process.env['PORT']), () => console.log(`Node server listening on http://localhost:${process.env['PORT']}`));
}

export default app;
