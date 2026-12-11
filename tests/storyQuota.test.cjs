const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const load=require('../scripts/story-narration-catalog.cjs').createLoader();
const {storyClosed,withStoryStarted,newStoriesToday,storiesPerDay}=load(path.resolve(__dirname,'../src/services/storyQuota.ts'));
const {plantGardenFlower,finishGardenStep,GARDEN_STEPS}=load(path.resolve(__dirname,'../src/services/gardenQuest.ts'));
const now=new Date('2026-12-11T10:00:00');
test('two stories a day, new or read before; a story opened today reopens freely',()=>{
  let p={id:'c',readStoryIds:['old'],stars:0,masteredLetterIds:[]};
  assert.equal(storiesPerDay(p),2);
  assert.equal(storyClosed(p,'a',now),false);
  p=withStoryStarted(p,'a',now);p=withStoryStarted(p,'b',now);
  assert.equal(newStoriesToday(p,now),2);
  assert.equal(storyClosed(p,'c',now),true,'a third story waits for tomorrow');
  assert.equal(storyClosed(p,'a',now),false,'stories opened today reopen freely');
  assert.equal(storyClosed(p,'old',now),true,'a story read before also counts toward the two');
  assert.equal(withStoryStarted(p,'a',now),p,'no duplicate record');
  assert.equal(storyClosed(p,'c',new Date('2026-12-12T08:00:00')),false,'a new day opens new stories');
  assert.equal(storiesPerDay({...p,learningPlan:{storiesPerDay:99}}),5);
});
test('a flower from a journey in progress cannot be planted before its story is finished',()=>{
  const p={id:'c',stars:0,masteredLetterIds:[],readStoryIds:[],gardenQuests:{dal:{steps:['listen','find','build','write']}}};
  assert.equal(plantGardenFlower(p,0,'dal'),p);
});
