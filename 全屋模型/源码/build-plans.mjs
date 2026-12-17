import {execFileSync} from 'node:child_process'
for(const n of ['plan-a','plan-single','compare-single','entry-single','elevation-a','fridge-elevation','render-plans'])await import('./'+n+'.mjs')
for(const f of ['plan-child.py','plan-child-furniture.py'])execFileSync(process.env.PYTHON||'python3',[f],{stdio:'inherit'})
