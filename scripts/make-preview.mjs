import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
let html=readFileSync('dist/index.html','utf8');
html=html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g,(_,path)=>'<script type="module">'+readFileSync(resolve('dist',path),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,(_,path)=>'<style>'+readFileSync(resolve('dist',path),'utf8')+'</style>');
if(/(?:src|href)="\.\/assets\//.test(html))throw Error('Preview still references local files');
const license=readFileSync('public/COOKIE-RUN-LICENSE.txt','utf8').replaceAll('--','—');
html=html.replace('</head>', `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'"><!-- CookieRun license
${license}
--></head>`);
writeFileSync('preview.html',html);
