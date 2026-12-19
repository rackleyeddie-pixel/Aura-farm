import { readFile, access } from 'node:fs/promises';
const root = new URL('../../', import.meta.url);
const live = await readFile(new URL('live.html',root),'utf8');
const links = [...new Set([...live.matchAll(/href="\.\/([^"\s]+\.html)"/g)].map(m=>m[1]))];
if (links.length < 5) throw new Error('Expected five legacy game links');
for (const link of links) { await access(new URL(link,root)); console.log('OK',link); }

const catalog = await readFile(new URL('arcade-progress.js',root),'utf8');
const games=[...new Set([...catalog.matchAll(/file:'([^']+\.html)'/g)].map(m=>m[1]))];
if(games.length!==7)throw new Error('Expected seven hub games');
for(const game of games){await access(new URL(game,root));console.log('HUB OK',game)}
