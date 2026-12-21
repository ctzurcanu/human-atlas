import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {build} from 'vite';
import {publicModelCounts} from './read-catalogue.mjs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/postcss';
import {build as buildScript} from 'esbuild';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {unpackRenderer} from './packed-ui.mjs';
export const UI_FILE = new URL('../cloudflare/generated/mcp-view.html', import.meta.url);
export const IFRAME_FILE = new URL('../cloudflare/generated/mcp-iframe-view.html', import.meta.url);
export const APP_FILE = new URL('../cloudflare/generated/mcp-app.html', import.meta.url);
export const ASSETS_FILE = new URL('../cloudflare/generated/mcp-app-assets.mjs', import.meta.url);
let building;
let buildingIframe;
export function buildIframeUi() {
 return buildingIframe ??= (async () => {
  const bundle = await buildScript({entryPoints: [fileURLToPath(new URL('./iframe-main.mjs', import.meta.url))],bundle: true,platform: 'browser',format: 'iife',minify: true,write: false});
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = (await readFile(new URL('./iframe-view.html', import.meta.url),'utf8')).replace('<!-- ATLAS_SCRIPT -->', () => `<script>${script}</script>`);
  await mkdir(new URL('./', IFRAME_FILE), {recursive: true});
  await writeFile(IFRAME_FILE, html);
  return html;
 })();
}
function repositoryAssets() {
 if (process.env.VITE_FEMALE_TA98_ASSETS !== undefined) return process.env.VITE_FEMALE_TA98_ASSETS;
 // Match the revision used by Pages. An exported source archive has no checkout.
 let revision = 'main';
 try {
  revision = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
   cwd: new URL('../', import.meta.url), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000,
  }).trim();
 } catch {}
 return `https://raw.githubusercontent.com/ctzurcanu/human-atlas/${revision}/public/`;
}
export function buildMcpUi() {
 return building ??= (async () => {
  const path = value => fileURLToPath(new URL(value, import.meta.url));
  const femaleAssets=repositoryAssets();
  const bundle = await build({
   configFile: false, logLevel: 'silent', root: path('../'), publicDir: false,
   base: 'https://ctzurcanu.github.io/human-atlas/',
   define: {
    'import.meta.env.VITE_MODEL_ITEM_COUNTS':JSON.stringify(publicModelCounts()),
    'import.meta.env.VITE_FEMALE_TA98_ASSETS':JSON.stringify(femaleAssets),
    'process.env.NODE_ENV':JSON.stringify('production'),
   },
   plugins: [react()], resolve: {alias: {'@': path('../')}},
   css: {postcss: {plugins: [tailwindcss()]}},
   build: {write: false, emptyOutDir: false, outDir: path('../cloudflare/generated/ui-build'), target: 'es2022', cssCodeSplit: false,
    lib: {entry: path('./main.tsx'), name: 'AtlasMcpApp', formats: ['iife'], fileName: 'atlas-app'},
   },
  });
  const output = (Array.isArray(bundle) ? bundle : [bundle]).flatMap(item => item.output);
  const script = output.find(item => item.type === 'chunk' && item.isEntry)?.code;
  const styles = output.filter(item => item.type === 'asset' && item.fileName.endsWith('.css')).map(item => item.source).join('\n');
  if (!script || !styles) throw new Error('MCP app build is missing its renderer or styles.');
  if (output.some(item => item.type === 'chunk' && !item.isEntry)) throw new Error('MCP app must be a single self-contained bundle.');
  const html = (await readFile(new URL('./view.html', import.meta.url), 'utf8'))
   .replace('<!-- ATLAS_STYLE -->', () => `<style>${styles.replace(/<\/style/gi, '<\\/style')}</style>`)
   .replace('<!-- ATLAS_SCRIPT -->', () => `<script>${script.replace(/<\/script/gi, '<\\/script')}</script>`);
  await mkdir(new URL('./', UI_FILE), {recursive: true});
  await writeFile(UI_FILE, html);
  // Installed hosts can retain an older CSP which does not permit Worker scripts.
  // Deliver code/styles inside the resource, compressed, with no external code load.
  const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,16);
  const scriptPath=`/mcp-app/viewer-${hash(script)}.js`,stylePath=`/mcp-app/viewer-${hash(styles)}.css`;
  const packed=gzipSync(JSON.stringify({script,styles}),{level:9}).toString('base64');
  const bootstrap=`(${async function () {
   try {
    const payload=await unpackRenderer(document.getElementById('atlas-renderer').textContent);
    const style=document.createElement('style');style.textContent=payload.styles;document.head.append(style);
    const script=document.createElement('script');script.textContent=payload.script;document.body.append(script);
   } catch (error) {
    const status=document.getElementById('status');status.hidden=false;
    status.textContent='Unable to start the anatomy viewer. Reload this view to retry.';
    console.error('Atlas renderer could not start:',error);
   }
  }.toString()})();`;
  const app=(await readFile(new URL('./view.html',import.meta.url),'utf8'))
   .replace('<!-- ATLAS_STYLE -->','')
   .replace('<!-- ATLAS_SCRIPT -->',()=>`<script id="atlas-renderer" type="application/gzip">${packed}</script><script>${unpackRenderer.toString()}\n${bootstrap}</script>`);
  await writeFile(APP_FILE,app);
  // Existing thin resources may still request these assets. Share the packed
  // payload rather than storing a second copy of the full renderer in the Worker.
  await writeFile(ASSETS_FILE,`export default ${JSON.stringify({[scriptPath]:{type:'application/javascript; charset=utf-8',field:'script'},[stylePath]:{type:'text/css; charset=utf-8',field:'styles'}})};\n`);
  return app;
 })();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 const html = await buildMcpUi();
 console.log(`MCP atlas app: ${(Buffer.byteLength(html)/1024/1024).toFixed(2)} MiB, no nested frames`);
}
