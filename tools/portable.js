// Vite produces one module and one stylesheet for this app. Embed their
// assets as well, so the walkthrough can open directly from a local file.
import {readFileSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync('dist'+path,'utf8')
const data=(path,mime)=>'data:'+mime+';base64,'+readFileSync('dist'+path).toString('base64')
let page=read('/index.html')
  .replaceAll('/logo.svg',data('/logo.svg','image/svg+xml'))
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
    const css=read(path).replace(/url\(["']?(\/assets\/[^)"']+\.woff2)["']?\)/g,(_,font)=>'url('+data(font,'font/woff2')+')')
    return '<style>'+css+'</style>'
  })
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,path)=>
    '<script type="module">'+read(path).replace(/<\/script/gi,'<\\/script')+'</script>')
if(page.includes('/assets/')||!page.includes('data:font/woff2'))throw Error('External assets remain')
writeFileSync('dist/Manaira.html',page)
