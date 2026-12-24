import {readFileSync,writeFileSync} from 'node:fs'
const test=process.argv[2] === '--test'
const hour=test?Number(process.argv[3]):(new Date().getUTCHours()+8)%24
const phase=hour<6||hour>=22?'night':hour>=17?'dusk':'day'
const label={day:'写代码',dusk:'读一会儿书',night:'打个盹'}[phase]
const old=readFileSync('README.md','utf8')
let next=old.replace(/art\/(day|dusk|night)\.svg/,'art/'+phase+'.svg')
try{
 const data=test?{stargazers_count:7,forks_count:2}:await fetch('https://api.github.com/repos/fengjinquarter/mdnotes',{headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN},signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})
 const {stargazers_count:s,forks_count:f}=data
 if(![s,f].every(Number.isSafeInteger))throw Error('missing counts')
 next=next.replace(/<!-- stats -->[\s\S]*?<!-- endstats -->/,'<!-- stats -->\n<sub>长春　·　'+label+'　　 /　　 mdnotes　 ☆ '+s+' stars　 ·　 '+f+' forks</sub>\n<!-- endstats -->')
}catch(e){console.warn('Keeping previous stats:',e.message);next=next.replace(/长春　·　[^　<]+　/,'长春　·　'+label+'　')}
if(test){if(!next.includes('art/'+phase+'.svg')||!next.includes('☆ 7 stars'))throw Error('test failed');console.log(hour,phase)}
else if(old!==next)writeFileSync('README.md',next)

