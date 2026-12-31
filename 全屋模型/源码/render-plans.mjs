import {plans} from './drawing-paths.mjs'
import {execFileSync} from 'node:child_process'
const base=plans+'A4原始户型'
execFileSync('inkscape',[base+'.svg','-w','3720','-o',base+'.png'])
