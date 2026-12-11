import { BackButton } from '../../components/BackButton';
import { HelpHint } from '../../components/HelpButton';
import { exerciseHelp } from '../../services/exerciseHelp';
import { TactileButton as TouchableOpacity } from '../../components/TactileButton';
import { useThemeStyles } from '../../theme/useAppearance';
import { useGameScroll } from './useGameScroll';
import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView} from 'react-native';
import { Text } from '../../components/RTLText';
import { mockLetters } from '../../data/mockLetters';
import { CONFUSABLE_GROUPS, reviewPlan, shuffled } from '../../services/learningEngine';
import { soundService } from '../../services/soundService';
import { useAppStore } from '../../store/useAppStore';
import { learningStyles as baseLearningStyles } from './learningStyles';
import { personalPractice } from '../../services/personalPractice';
import { completedLetterIds, wrongLetters } from '../../services/lessonPath';

export const LetterPractice: React.FC<{ mode:'sound'|'similar'|'review'; onExit:()=>void; onComplete?:()=>void }> = ({mode,onExit,onComplete}) => {
  const s = useThemeStyles(baseLearningStyles);
  const {currentProfile,recordPracticeResult,finishLearningGame}=useAppStore();
  const [rounds]=useState(()=>{
    const learned=new Set(completedLetterIds(currentProfile));
    const planned=(mode==='review' ? personalPractice(currentProfile).map(task => task.letter) : reviewPlan(currentProfile,mockLetters.length)).filter(letter=>mode!=='similar'||CONFUSABLE_GROUPS.some(group=>group.includes(letter.id)));
    // Only finished letters are asked about; a child with none yet keeps the old plan so the game is never empty.
    const candidates=planned.some(letter=>learned.has(letter.id))?planned.filter(letter=>learned.has(letter.id)):planned;
    return candidates.slice(0,mode==='review'?3:5).map((target,index)=>{
      const family=CONFUSABLE_GROUPS.find(group=>group.includes(target.id));
      const similar=mode==='similar' && family;
      const alternatives=similar?mockLetters.filter(letter=>family.includes(letter.id)&&letter.id!==target.id):mockLetters.filter(letter=>letter.id!==target.id);
      const optionCount=currentProfile.placement?.recommendedLevel===1||currentProfile.ageGroup==='3-4'?2:mode==='similar'?Math.min(3,alternatives.length+1):3;
      // Look-alike practice keeps the look-alikes; every other round uses finished letters as the wrong choices.
      const wrong=similar?alternatives.slice(index%Math.max(1,alternatives.length-optionCount+2),index%Math.max(1,alternatives.length-optionCount+2)+optionCount-1):wrongLetters(currentProfile,target,optionCount-1,family||[]);
      return {target,options:shuffled([target,...wrong])};
    });
  });
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<string|null>(null);
  const scroll=useGameScroll(index,selected!==null);
  const [finished,setFinished]=useState(false);
  const locked=useRef(false);
  const round=rounds[index];
  const correct=selected===round?.target.id;
  useEffect(()=>{
    if(!round||finished)return;
    void soundService.speakWord(`پیتی ${round.target.name}`);
  },[index,round,finished]);
  useEffect(()=>()=>{void soundService.stopSpeaking();},[]);
  const choose=(id:string)=>{
    if(!round||locked.current)return;
    locked.current=true;setSelected(id);
    recordPracticeResult([round.target.id],id===round.target.id,undefined,'recognition',mode==='similar');
    if(id===round.target.id)soundService.playCorrect();else soundService.playEncouragingTryAgain();
  };
  const advancedRound = useRef(-1);
  const next=()=>{
    if (!correct || advancedRound.current === index) return;
    advancedRound.current = index;
    void soundService.stopSpeaking();
    if(index+1===rounds.length){if(mode==='review')onComplete?.();else finishLearningGame(mode);setFinished(true);}
    else {setIndex(index+1);setSelected(null);locked.current=false;}
  };
  if(finished)return <View style={s.container}><View style={[s.card,{backgroundColor:'#ecfdf5',borderColor:'#34d399',borderBottomColor:'#059669',paddingVertical:24}]}><Text style={s.emoji}>🦋 🌟</Text><Text style={s.title}>ئافەرین! مەشقەکەت تەواو کرد</Text><Text style={s.text}>پیتەکانت بە دروستی ناسینەوە</Text></View><BackButton fullWidth onPress={onExit}>گەڕانەوە</BackButton></View>;
  if(!round)return <View style={s.container}><Text style={s.text}>مەشقێک ئامادە نییە</Text></View>;
  return <ScrollView ref={scroll} contentContainerStyle={s.container}><HelpHint text={exerciseHelp.letter} />
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:'#ffffff',borderRadius:24,borderWidth:3,borderBottomWidth:6,borderColor:'#a78bfa',borderBottomColor:'#6d28d9',paddingHorizontal:14,paddingVertical:10}}>
      <Text style={[s.title,{flex:1,textAlign:'right',fontSize:19}]}>{mode==='similar'?'پیتە هاوشێوەکان':mode==='review'?'مەشقی من':'یاریی دەنگ'}</Text>
      <View style={{backgroundColor:'#ede9fe',borderRadius:16,borderWidth:2,borderColor:'#a78bfa',paddingHorizontal:10,paddingVertical:4}}><Text style={[s.text,{color:'#4c1d95',fontFamily:'IBMPlexSansArabic_700Bold'}]}>{index+1} / {rounds.length}</Text></View>
    </View>
    <View style={[s.card,{backgroundColor:'#f5f3ff',borderColor:'#a78bfa',borderBottomColor:'#6d28d9'}]}>
      {mode==='similar' && <><View style={{backgroundColor:'#ffffff',borderRadius:28,borderWidth:4,borderColor:'#c4b5fd',paddingHorizontal:28,paddingTop:6,paddingBottom:18}}><Text style={[s.glyph,{fontSize:54,lineHeight:96}]}>{round.target.glyph}</Text></View><Text style={s.text}>شێوە و خاڵەکانی ئەم پیتە سەیر بکە</Text></>}
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="دەنگەکە ببیستە" style={s.button} onPress={()=>void soundService.speakWord(`پیتی ${round.target.name}`)}><Text style={s.buttonText}>🔊 دەنگەکە ببیستە</Text></TouchableOpacity>
      <Text style={s.text}>{mode==='similar'?'کامەیان هەمان پیتە؟':'کام پیتت بیست؟'}</Text>
      <View style={s.row}>{round.options.map(letter=><TouchableOpacity key={letter.id} accessibilityRole="button" accessibilityLabel={`پیتی ${letter.glyph}`}
        disabled={selected!==null} style={[s.tile,{minWidth:92,minHeight:104,paddingBottom:16},selected===letter.id&&(correct?s.correct:s.retry)]} onPress={()=>choose(letter.id)}><Text style={[s.glyph,{fontSize:44,lineHeight:78}]}>{letter.glyph}</Text></TouchableOpacity>)}</View>
      {selected && <Text accessibilityLiveRegion="polite" style={[s.text,{fontFamily:'IBMPlexSansArabic_700Bold',color:correct?'#047857':'#be123c'}]}>{correct?'ئافەرین! پیتی دروستت دۆزییەوە':'باشە، جارێکی تر گوێ بگرە و هەوڵ بدە'}</Text>}
    </View>
    {correct?<TouchableOpacity accessibilityRole="button" style={[s.button,{backgroundColor:'#34d399',borderColor:'#a7f3d0',borderBottomColor:'#047857'}]} onPress={next}><Text style={[s.buttonText,{color:'#064e3b'}]}>{index+1===rounds.length?'تەواو بکەم ✓':'پیتی دواتر ←'}</Text></TouchableOpacity>
      :selected?<TouchableOpacity accessibilityRole="button" style={s.secondary} onPress={()=>{setSelected(null);locked.current=false;}}><Text style={s.text}>جارێکی تر هەوڵ بدەم</Text></TouchableOpacity>:null}
    <BackButton fullWidth onPress={onExit}>گەڕانەوە</BackButton>
  </ScrollView>;
};
