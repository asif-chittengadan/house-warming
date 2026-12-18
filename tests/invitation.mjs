import { chromium, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { build } from 'vite'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const site = 'https://invitation.example/'
const maps = 'https://www.google.com/maps/dir/?api=1&destination=10.892861%2C75.918816'
const directory = resolve('tmp/test-build')
mkdirSync('tmp', { recursive: true })
process.env.VERCEL_ENV = 'production'
process.env.VERCEL_PROJECT_PRODUCTION_URL = new URL(site).host
delete process.env.SITE_URL
await build({build:{outDir:directory}, logLevel:'warn'})

const sizes = [[320,568],[360,640],[360,740],[375,667],[390,844],[393,852],[412,915],[430,932],
  [568,320],[667,375],[844,390],[600,800],[768,1024],[820,1180],[1024,768],[1280,720],[1440,900],[1920,1080]]
const errors = []
const browsers = [chromium]
if (existsSync(webkit.executablePath())) browsers.push(webkit)

for (const engine of browsers) {
  const name = engine.name()
  const browser = await engine.launch(engine === chromium && !existsSync(engine.executablePath()) ? {channel:'chrome'} : {})
  try {
    const context = await browser.newContext({
      timezoneId: 'America/Los_Angeles', reducedMotion:'reduce', viewport:{width:390,height:844},
      isMobile:true, hasTouch:true
    })
    // Keep external services offline while checking real navigation requests.
    const requests = []
    await context.route('**/*', async route => {
      const url = route.request().url()
      if (!url.startsWith(site)) {
        requests.push(url)
        return route.fulfill({contentType:'text/html',body:'Outbound link test'})
      }
      const path = resolve(directory,url.slice(site.length) || 'index.html')
      assert.ok(!relative(directory,path).startsWith('..'))
      if (!existsSync(path)) errors.push('Missing asset ' + url)
      await route.fulfill({path})
    })
    const p = await context.newPage()
    p.on('pageerror',error=>errors.push(error.message))
    p.on('console',m=>{if(m.type()==='error') console.log(m.text())})
    await p.clock.install({ time: new Date('2026-12-29T10:28:55Z') })
    await p.clock.pauseAt(new Date('2026-12-29T10:28:59Z'))
    await p.goto(site)
    await p.evaluate(()=>document.fonts.ready)
    if (errors.length) console.log(errors)
    const all = (selector) => p.locator(selector).allTextContents()
    const text = (selector) => p.locator(selector).textContent()
    assert.equal(await p.locator('.basmala').getAttribute('alt'),'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ')
    assert.deepEqual(await p.locator('.arabic[lang="ar"][dir="rtl"]').evaluateAll(elements=>elements.map(el=>el.alt)),[
      'الحمد لله','مَا شَاءَ اللَّهُ','إِنْ شَاءَ اللَّهُ'
    ])
    assert.ok(await p.evaluate(()=>[...document.fonts].some(f=>f.family==='Pinyon' && f.status==='loaded')))
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('img[lang="ar"]')].every(img=>img.naturalWidth>0)))
    assert.equal(await text('.masthead .label'),'YOU’RE INVITED TO OUR')
    assert.equal(await text('.occasion'),'House Warming')
    assert.equal(await text('h1'),'OASIS DELIGHT')
    assert.equal(await p.locator('.house-name, img[src="/grace.svg"]').count(),0)
    assert.equal(await p.locator('.grace .sketch').getAttribute('src'),'/elevation.svg')
    assert.equal(await p.locator('.meaning').count(),0)
    assert.equal(await p.locator('.gratitude[data-reveal] img').getAttribute('src'),'/alhamdulillah.png')
    assert.equal(await p.locator('figcaption .arabic').getAttribute('src'),'/masha-allah.png')
    assert.doesNotMatch(await text('body'),/All praise is due to Allah|As Allah has willed/)
    assert.doesNotMatch(await text('#invitation'),/This is by the grace of my Lord\./)
    assert.equal(await text('.honor'),'In honor of')
    assert.equal(await text('.hosts h3'),'Mishal & Lubna')
    const copy = await p.locator('body').innerText()
    assert.equal(copy.match(/Mishal|Lubna/gi)?.length,2)
    assert.deepEqual(await all('.hosts h3 ~ p'),['S/o Jamaludheen & Aysha Beevi','D/o Moideenkutty VEA & Kadeeja'])
    assert.equal(await text('#blessing'),'A new home, a new beginning, and countless blessings.')
    assert.equal(await text('.message'),'With grateful hearts, we warmly invite you and your family to celebrate the housewarming of our new home.')
    assert.equal(await p.locator('footer, .share, #whatsapp, img[src="/blessing.svg"]').count(),0)
    assert.doesNotMatch(copy,/Your presence and prayers|Share on WhatsApp/)
    assert.equal(await p.locator('meta[property="og:url"]').getAttribute('content'),site)
    assert.equal(await p.locator('meta[property="og:title"]').getAttribute('content'),'Oasis Delight | Housewarming Ceremony')
    assert.match(await p.locator('meta[property="og:description"]').getAttribute('content'),/Mishal & Lubna/)
    assert.equal(await text('#event span'),'Wednesday')
    assert.equal(new Date('2026-12-30T11:30:00Z').getUTCDay(),3)
    assert.equal(await p.locator('.details .prayer').getAttribute('alt'),'إِنْ شَاءَ اللَّهُ')
    assert.doesNotMatch(await text('.details'),/insha\s*allah/i)
    assert.equal(await text('.time'),'5:00 PM – 9:00 PM IST')
    assert.equal(await p.locator('meta[property="og:image"]').getAttribute('content'),site+'facade.jpg')
    assert.match(await p.locator('meta[name="robots"]').getAttribute('content'),/noindex/)
    assert.deepEqual(await all('#countdown b'),['01','01','01','01'])
    await p.clock.fastForward(90060000)
    assert.deepEqual(await all('#countdown b'),['00','00','00','01'])
    await p.clock.fastForward(1000)
    assert.equal(await text('#countdown'),'The reception is underway')
    await p.clock.fastForward(14400000)
    assert.equal(await text('#countdown'),'Thank you for your prayers')
    await p.clock.resume()
    console.log(name, 'copy, metadata and countdown including 11:30 and 15:30 UTC passed')
    for (const [width,height] of sizes) {
      await p.setViewportSize({width,height})
      const issues = await p.evaluate(()=>{
        const rect = s=>document.querySelector(s).getBoundingClientRect()
        const issues = []

        const script = rect('figcaption img'), photo = rect('figure')
        if (Math.abs(script.left+script.right-photo.left-photo.right)>2 || Math.abs(script.width/script.height-493/303)>.01 || script.top<photo.top || script.bottom>photo.bottom) issues.push('photo caption layout')
        if (rect('.back').top < rect('.details .directions').bottom || rect('.back').bottom > rect('#reception').bottom) issues.push('back arrow placement')
        const praise = rect('.gratitude img')
        if (Math.abs(praise.left + praise.width/2 - innerWidth/2) > 1 || Math.abs(praise.width/praise.height - 339/86) > .02) issues.push('calligraphy alignment or proportions')
        if (getComputedStyle(document.querySelector('#invitation')).backgroundColor !== 'rgb(250, 247, 240)') issues.push('invitation background')
        if (Math.abs(rect('#reception').bottom + scrollY - document.documentElement.scrollHeight) > 1) issues.push('space after reception')
        if (document.documentElement.scrollWidth > innerWidth) issues.push('overflow')
        if (rect('.date-link').right >= rect('.down').left || rect('.down').right >= rect('.base .directions').left) issues.push('base overlap')
        if (rect('.masthead').bottom > rect('.landscape').top + .17*rect('.landscape').height) issues.push('heading over roof')
        if (rect('.masthead').top < 0 || (rect('.basmala').top < rect('.mark').bottom && rect('.basmala').left < rect('.mark').right)) issues.push('header overlap')
        for(const element of document.querySelectorAll('.arabic,.occasion')) {
          const style = getComputedStyle(element)
          if(element.scrollWidth > element.clientWidth+1 || (element.tagName==='P' && element.offsetHeight > parseFloat(style.lineHeight)+1)) issues.push('line overflow: '+element.textContent)
          if(element.lang==='ar' && (style.direction!=='rtl' || style.letterSpacing!=='normal')) issues.push('Arabic shaping')
        }
        if (rect('.base').bottom > innerHeight+1) issues.push('cut-off buttons')
        if (document.getAnimations().length) issues.push('motion in reduced mode')
        return issues
      })
      if(issues.length) errors.push([name,width,height,issues])
    }
    console.log(name, sizes.length, 'responsive layouts checked',errors)
    await p.setViewportSize({width:390,height:844})
    await p.locator('.down').click()
    assert.ok(p.url().endsWith('#invitation'))
    await p.locator('.date-link').click()
    assert.ok(p.url().endsWith('#reception'))
    await p.getByRole('link',{name:'Back to top'}).tap()
    assert.ok(p.url().endsWith('#home'))
    assert.equal(await p.evaluate(()=>scrollY),0)
    console.log(name,'anchor navigation passed')
    if (engine === chromium) {
      const {violations} = await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
      for(const v of violations) errors.push([v.id,v.nodes.map(n=>[n.target,n.failureSummary])])
      console.log('Accessibility violations',violations.length)
    }
    for (const motion of ['reduce','no-preference']) {
      for (const selector of ['.base .directions','.details .directions']) {
        const phone = await context.newPage()
        await phone.emulateMedia({reducedMotion:motion})
        await phone.goto(site)
        const anchor = phone.locator(selector)
        assert.equal(await anchor.evaluate(a=>a.tagName),'A')
        assert.equal(await anchor.getAttribute('href'),maps)
        assert.equal(await anchor.getAttribute('target'),null)
        await anchor.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}))
        if(motion==='no-preference') {
          await phone.waitForFunction(s=>{
            const parent = document.querySelector(s).parentElement
            const opacity = Number(getComputedStyle(parent).opacity)
            return opacity > .25 && opacity < 1
          }, selector, {timeout:5000})
        }
        // Tap screen coordinates directly so the test cannot wait out an overlay.
        const {x,y} = await anchor.evaluate(a=>{
          const r = a.getBoundingClientRect()
          const y = r.top + r.height/2
          for (const f of [.1,.5,.9]) {
            if (!a.contains(document.elementFromPoint(r.left+r.width*f,y))) throw Error('Tap blocked')
          }
          return {x:r.left+r.width/2,y}
        })
        await Promise.all([phone.waitForURL(maps,{timeout:5000}), phone.touchscreen.tap(x,y)])
        assert.equal(requests.at(-1),maps)
        await phone.close()
      }
    }
    console.log(name,'both directions links passed same-tab touch tests during animation and with reduced motion')
    await context.close()
    const a = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'})
    a.on('pageerror',error=>errors.push(error.message))
    await a.goto(pathToFileURL(resolve('Oasis-Delight-Preview.html')).href)
    await a.waitForSelector('#countdown',{timeout:5000})
    const opening = await a.evaluate(()=>['.basmala','.occasion','h1 span','.zoom'].map(selector=>{
      const animation = document.querySelector(selector).getAnimations()[0]
      return [animation.animationName, animation.effect.getTiming().delay]
    }))
    assert.deepEqual(opening,[['appear',0],['rise',290],['title',400],['arrival',0]])
    await a.evaluate(()=>Promise.all(document.getAnimations().map(anim=>anim.finished)))
    await a.screenshot({path:'tmp/'+name+'-phone.png'})
    await a.locator('.down').click()
    await a.waitForSelector('.hosts.visible',{timeout:5000})
    assert.ok(await a.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)))
    await a.setViewportSize({width:1440,height:900})
    await a.goto(pathToFileURL(resolve('Oasis-Delight-Preview.html')).href)
    await a.reload()
    await a.mouse.move(0,0)
    await a.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    await a.evaluate(()=>document.getAnimations().forEach(animation=>animation.finish()))
    await a.waitForTimeout(200)
    await a.screenshot({path:'tmp/'+name+'-desktop.png'})
    console.log(name,'standalone preview and motion passed')
  } finally { await browser.close() }
}
assert.deepEqual(errors,[])



