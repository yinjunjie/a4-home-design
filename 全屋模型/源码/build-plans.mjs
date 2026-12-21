import {execFileSync} from 'node:child_process'
for(const n of ['plan','plan-b','elevation-b','laundry-sheet','fridge-elevation','render-plans','wardrobe-sheet'])await import('./'+n+'.mjs')
for(const f of ['plan-child.py','plan-child-furniture.py','plan_bath_doors.py'])execFileSync(process.env.PYTHON||'python3',[f],{stdio:'inherit'})
