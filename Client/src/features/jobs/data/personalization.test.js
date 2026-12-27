import test from 'node:test'
import assert from 'node:assert/strict'
import {unique,getSkillMatchPercent as score,rank,priorities,bestPath} from './skillMatch.js'
import {roadmaps} from '../../roadmap/roadmapData.js'
test('missing requirements do not claim a perfect match',()=>assert.equal(score([],[]),null))
test('aliases count once',()=>assert.equal(score([' JS ','javascript','SQL'],['JavaScript']),50))
test('React Native stays separate',()=>assert.deepEqual(unique(['ReactJS','React','React Native']),['ReactJS','React Native']))
test('skill gaps differ by student',()=>{
 const jobs=[{skills:['React','ReactJS','Git']},{skills:['Python','Git']},{skills:['Python'],isOpen:false}]
 const one=rank(jobs,['React']),two=rank(jobs,['Python'])
 assert.equal(one[0].skills[0],'React')
 assert.equal(two[0].skills[0],'Python')
 assert.deepEqual(priorities(one),[{skill:'Git',count:2},{skill:'Python',count:1}])
 assert.equal(priorities(two).length,2)
})
test('profile suggests a career track',()=>{
 assert.equal(bestPath(roadmaps,['ReactJS','JS','CSS']).name,'Frontend Developer')
 assert.equal(bestPath(roadmaps,['Docker','Linux']).name,'DevOps Engineer')
 assert.equal(bestPath(roadmaps,[]),null)
})
