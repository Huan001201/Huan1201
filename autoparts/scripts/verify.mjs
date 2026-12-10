import {readFileSync} from 'node:fs';import {Script} from 'node:vm';
for(const file of ['index.html','login.html','setup.html']){const html=readFileSync('public/'+file,'utf8');for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(script[1],{filename:file});if(html.includes('oai-authenticated')||html.includes('signin-with-chatgpt'))throw Error('Unexpected old authentication in '+file)}
await import('../src/handler.mjs');await import('../netlify/functions/parts.mjs');await import('../netlify/functions/weekly-fx.mjs');
console.log('Build verified: static app, independent login, server API, Netlify function.');
