import base from '/home/claude/gh/apps/web/playwright.config'
export default { ...base, testDir:'/home/claude/gh/apps/web/tests/browser', outputDir:'/tmp/pwout', use:{...base.use, channel:undefined, launchOptions:{executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}} }
