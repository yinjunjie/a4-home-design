import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'

// Keep the local Chrome/Edge workflow and use installed Chromium on cloud hosts.
function browserOptions(channel){
 if(channel && channel!=='auto')return {channel}
 if(process.env.CHROMIUM_PATH)return {executablePath:process.env.CHROMIUM_PATH}
 if(process.platform!=='linux')return {channel:'chrome'}
 const executablePath=[chromium.executablePath(),'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>existsSync(p))
 if(!executablePath)throw Error('未找到浏览器，请先运行 npm run browser:install 或设置 CHROMIUM_PATH')
 return {executablePath}
}
export function launchBrowser(channel){
 return chromium.launch({...browserOptions(channel),args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
}

// Hosted Chromium may forbid file: navigation. Playwright serves the single
// HTML response in memory, even for offline contexts. No port is opened.
export async function openModel(page,file='../打开全屋模型.html'){
 const path=resolve(file)
 if(process.platform!=='linux' && process.env.A4_HTTP!=='1')
  return page.goto(pathToFileURL(path).href)
 const url='http://127.0.0.1/a4-model.html'
 await page.route(url,route=>route.fulfill({path,contentType:'text/html; charset=utf-8'}))
 return page.goto(url)
}

// On Linux, software WebGL may block actionability checks between frames.
// Use a shared limit for Playwright actions and for animation completion.
export const renderTimeout=ms=>process.platform==='linux'||process.env.A4_HTTP==='1'?Math.max(120000,ms):ms
export async function waitForMotion(page){
 await page.waitForFunction(()=>a4.motion.actions.every(a=>a.progress===a.target))
}
