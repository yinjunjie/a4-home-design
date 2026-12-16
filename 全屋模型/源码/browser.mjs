import {existsSync} from 'node:fs'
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
