import { readFileSync, writeFileSync } from 'node:fs'
const read = file => readFileSync('dist/' + file, 'utf8')
const types = { svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' }
const data = path => 'data:' + types[path.split('.').pop()] + ';base64,' +
  readFileSync('dist' + path).toString('base64')

const page = read('index.html')
  .replace('</head>', () => '<script type="text/plain" id="font-licenses">\n' +
    ['Cormorant-Garamond', 'DM-Sans', 'changa', 'pinyon-script']
      .map(font => read('fonts/' + font + '-LICENSE.txt')).join('\n') +
    '\n</script>\n</head>')
  .replace(/\s*<meta property="og:[^>]*>/g,'')
  .replace(/\s*<link rel="preload"[^>]*>/g,'')
  .replace(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+)"[^>]*>/, (_, file) => '<style>' + read(file) + '</style>')
  .replace(/<script type="module"[^>]*src="\/(assets\/[^"]+)"[^>]*><\/script>/, (_, file) => '<script type="module">' + read(file) + '</script>')
  .replace(/\/(?:fonts\/)?[\w-]+\.(jpg|png|svg|woff2)/g, data)

if (page.includes('/assets/')) throw new Error('Assets were not inlined')
writeFileSync('Oasis-Delight-Preview.html',page)

