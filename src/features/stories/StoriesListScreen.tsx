import { TactileButton as TouchableOpacity } from '../../components/TactileButton';
import { useResponsive } from '../../theme/responsive';
import { BRAND } from "../../theme/tokens";
import React,{useEffect,useState} from 'react';
import {FlatList,Image,View,StyleSheet,ScrollView} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Text} from '../../components/RTLText';
import {BookOpen,Shapes,Headphones,ArrowLeft,Check,Lock,Sparkles,WholeWord} from 'lucide-react-native';
import {useAppearance,useThemeStyles} from '../../theme/useAppearance';
import {storiesRepo} from '../../services/repositories';
import {soundService} from '../../services/soundService';
import {StoryItem} from '../../services/types';
import {useAppStore} from '../../store/useAppStore';
import {PERSONAL_STORY_TEMPLATES,templateWords,personalStories} from '../../services/learningEngine';
import {readingPracticeStories} from '../../services/foundationalLearning';
import {lessonPath} from '../../services/lessonPath';
import {WordBuilder} from '../learning/WordBuilder';
import {getLetterStories} from '../../data/letterStories';
import {alfubeNweStories} from '../../data/alfubeNweStories';
import {mockLetters} from '../../data/mockLetters';
import {STORY_THEMES,storyTheme,StoryThemeId} from '../../data/storyThemes';

type ShelfItem={id:string;story?:StoryItem;template?:typeof PERSONAL_STORY_TEMPLATES[number];heading?:string;subtitle?:string;hero?:StoryItem;chips?:boolean;mini?:boolean};
export const StoriesListScreen:React.FC=()=>{
 const s=useThemeStyles(baseStyles),{colors:c}=useAppearance();
 const {currentProfile,parentSettings,setSelectedStory,setRoute,setPaywallOpen}=useAppStore();
 const {tablet,wide,pageMax}=useResponsive();
 const columns=wide?3:tablet?2:1;
 const [category,setCategory]=useState<'letters'|'words'>('letters');
 const [letterId,setLetterId]=useState<string|null>(()=>lessonPath(currentProfile).find(item=>item.status==='current')?.letter.id||mockLetters[0].id);
 const [stories,setStories]=useState<StoryItem[]>([]);
 const [wordLesson,setWordLesson]=useState<string|null>(null);
 const [loadError,setLoadError]=useState(false);
 const [theme,setTheme]=useState<StoryThemeId|null>(null);
 useEffect(()=>{let active=true;void storiesRepo.getAllStories().then(items=>{if(active)setStories(items);}).catch(()=>{if(active)setLoadError(true);});return()=>{active=false;void soundService.stopSpeaking();};},[]);
 const open=(story:StoryItem)=>{void soundService.stopSpeaking();if(story.isPremium&&!parentSettings.isSubscribed){setPaywallOpen(true);return;}setSelectedStory(story);setRoute('story-reader');};
 const ready=personalStories(currentProfile),reading=readingPracticeStories(currentProfile);
const letterStories=letterId?getLetterStories(letterId):alfubeNweStories;
 // «Today for you»: the first educational story the child has not read yet (the first one when all are read); the shelf below can be filtered by value.
 const listening=stories.filter(story=>!story.targetLetterId&&!story.sourceBook);
 const today=listening.find(story=>!currentProfile.readStoryIds.includes(story.id))||listening[0];
 const shown=theme?listening.filter(story=>storyTheme(story.id)===theme):listening;
 const data:ShelfItem[]=category==='letters'?letterStories.map(story=>({id:story.id,story})):[
  ...PERSONAL_STORY_TEMPLATES.map(template=>({id:template.id,template})),
  {id:'reading-heading',heading:'خۆم دەخوێنمەوە',subtitle:reading.length?'ڕستەی کورت بە پیت و وشە ناسراوەکانت.':'بە فێربوونی پیت و وشە، چیرۆکی گونجاو لێرە بۆت دەکرێتەوە.'},
  ...reading.map(story=>({id:story.id,story})),
  {id:'listening-heading',heading:'با گوێ لە چیرۆک بگرین',subtitle:'چیرۆکی هەمەڕەنگ بۆ کاتی گوێگرتن.'},
  ...(listening.length?[{id:'edu-hero',hero:today},{id:'edu-chips',chips:true},...shown.map(story=>({id:story.id,story,mini:true}))]:[]),
 ];
 if(wordLesson)return <WordBuilder key={wordLesson} initialWords={templateWords(wordLesson)} onExit={()=>setWordLesson(null)} onComplete={()=>setWordLesson(null)}/>;
 const header=<View style={s.intro}>
  <View accessibilityRole="tablist" style={s.categoryTabs}>{([{id:'letters',label:'چیرۆکی پیتەکان',Icon:Shapes},{id:'words',label:'چیرۆکی وشەکان',Icon:WholeWord}] as const).map(({id,label,Icon})=><TouchableOpacity key={id} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{selected:category===id}} aria-selected={category===id} onPress={()=>setCategory(id)} style={[s.categoryTab,category===id&&s.categoryActive]}><Icon size={24} color={category===id?c.mint:c.muted} strokeWidth={1.8}/><Text style={[s.categoryLabel,category===id&&s.categoryLabelActive]}>{label}</Text></TouchableOpacity>)}</View>
  {category==='letters'?<>
   <ScrollView testID="story-letter-rail" horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.letterRail} style={s.railFrame}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="هەموو چیرۆکی پیتەکان" accessibilityState={{selected:letterId===null}} onPress={()=>setLetterId(null)} style={[s.letterChip,s.allChip,letterId===null&&s.letterActive]}><Shapes size={18} color={letterId===null?'#fff':c.mint}/><Text style={[s.allText,letterId===null&&s.chipActiveText]}>هەمووی</Text></TouchableOpacity>
    {mockLetters.map(letter=><TouchableOpacity key={letter.id} accessibilityRole="button" accessibilityLabel={`چیرۆکی پیتی ${letter.glyph}`} accessibilityState={{selected:letterId===letter.id}} onPress={()=>setLetterId(letter.id)} style={[s.letterChip,letterId===letter.id&&s.letterActive]}><Text style={[s.letterGlyph,letterId===letter.id&&s.chipActiveText]}>{letter.glyph}</Text></TouchableOpacity>)}
   </ScrollView>
  </>:null}
 </View>;
const renderItem=({item}:{item:ShelfItem})=>{
  if(item.hero){const hero=item.hero,done=currentProfile.readStoryIds.includes(hero.id);
   return <TouchableOpacity accessibilityRole="button" accessibilityLabel={`ئەمڕۆ بۆ تۆ: ${hero.titleKu}`} onPress={()=>open(hero)} activeOpacity={.9} style={s.hero}>
    {hero.coverImage!==undefined?<Image source={hero.coverImage} accessible={false} resizeMode="cover" style={s.heroImage}/>:<View style={s.heroEmojiBox}><Text style={s.coverEmoji}>{hero.coverEmoji}</Text></View>}
    <LinearGradient pointerEvents="none" colors={['rgba(32,26,80,0)','rgba(32,26,80,0.88)']} style={s.heroShade}/>
    <View style={s.heroBody}><Text style={s.heroKicker}>{done?'جارێکی تر بیخوێنەوە':'ئەمڕۆ بۆ تۆ'}</Text><Text style={s.heroTitle}>{hero.titleKu}</Text>
     <View style={s.heroButton}><BookOpen size={18} color="#3b1d00"/><Text style={s.heroButtonText}>بیخوێنەوە</Text></View></View>
   </TouchableOpacity>;}
  if(item.chips)return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.themeRail} accessibilityRole="tablist">
   {([{id:null,ku:'هەموو'},...STORY_THEMES] as {id:StoryThemeId|null;ku:string}[]).map(entry=><TouchableOpacity key={entry.id||'all'} accessibilityRole="tab" accessibilityLabel={entry.ku} accessibilityState={{selected:theme===entry.id}} onPress={()=>setTheme(entry.id)} style={[s.themeChip,theme===entry.id&&s.themeChipOn]}><Text style={[s.themeText,theme===entry.id&&s.themeTextOn]}>{entry.ku}</Text></TouchableOpacity>)}
  </ScrollView>;
  if(item.mini&&item.story){const story=item.story,done=currentProfile.readStoryIds.includes(story.id);
   return <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${story.titleKu}${done?'، خوێندراوە':''}`} onPress={()=>open(story)} activeOpacity={.88} style={s.mini}>
    <View style={s.miniCover}>{story.coverImage!==undefined?<Image source={story.coverImage} accessible={false} resizeMode="cover" style={s.coverImage}/>:<View style={s.heroEmojiBox}><Text style={s.coverEmoji}>{story.coverEmoji}</Text></View>}
     {done&&<View style={s.miniDone}><Check size={15} color="#ffffff"/></View>}</View>
    <Text numberOfLines={2} style={s.miniTitle}>{story.titleKu}</Text>
    <View style={s.miniMeta}><BookOpen size={13} color={c.mint}/><Text style={s.miniMetaText}>{`${story.durationMinutes} خولەک`}</Text></View>
   </TouchableOpacity>;}
  if(item.heading)return <View style={s.groupHeading}><Text style={s.sectionTitle}>{item.heading}</Text><Text style={s.hint}>{item.subtitle}</Text>{loadError&&item.id==='listening-heading'&&<Text style={s.hint}>چیرۆکەکان بار نەکران؛ تکایە دووبارە بەشەکە بکەرەوە.</Text>}</View>;
  const template=item.template,words=template?templateWords(template.id):[];
  const story=template?ready.find(entry=>entry.id===template.id):item.story;
  const title=template?.title||story!.titleKu;
  const completed=!!story&&currentProfile.readStoryIds.includes(story.id),premium=!!story?.isPremium&&!parentSettings.isSubscribed;
  const learned=words.filter(word=>currentProfile.learnedWordIds?.includes(word.id)).length;
  const action=()=>template&&!story?setWordLesson(template.id):open(story!);
  return <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${title}، ${template&&!story?'فێربوونی وشەکان':premium?'چیرۆکی تایبەت':'خوێندنەوەی چیرۆک'}`} onPress={action} activeOpacity={.88} style={s.bookCard}>
   <View style={[s.cover,template&&s.wordCover]}>
    {story?.coverImage!==undefined?<Image source={story.coverImage} accessible={false} resizeMode="contain" style={s.coverImage}/>:<View style={s.coverScene}><View style={s.coverHalo}><Text style={s.coverEmoji}>{template?.emoji||story?.coverEmoji||''}</Text></View><View style={s.coverStar}><Sparkles size={26} color={c.coralDark}/></View><View style={s.coverBook}><BookOpen size={25} color={c.mint}/></View></View>}
    <View style={s.coverBadge}>{completed?<Check size={15} color={c.mint}/>:premium?<Lock size={15} color={c.muted}/>:category==='letters'?<Shapes size={15} color={c.mint}/>:<Headphones size={15} color={c.mint}/>}</View>
   </View>
   <View style={s.bookBody}><Text style={s.bookTitle}>{title}</Text>
    {template?<><View style={s.wordChips}>{words.map(word=><View key={word.id} style={[s.wordChip,currentProfile.learnedWordIds?.includes(word.id)&&s.wordKnown]}>{currentProfile.learnedWordIds?.includes(word.id)&&<Check size={13} color={c.mint}/>}<Text style={s.wordText}>{word.word}</Text></View>)}</View><View style={s.wordProgress} accessibilityRole="progressbar" accessibilityLabel="وشە فێربووەکان" accessibilityValue={{min:0,max:words.length,now:learned}}>{words.map((word,index)=><View key={word.id} style={[s.wordProgressPart,index<learned&&s.wordProgressDone]}/>)}</View></>:null}
    <View style={s.bookFooter}><View style={s.readButton}>{template&&!story?<WholeWord size={19} color="#fff"/>:<BookOpen size={19} color="#fff"/>}<ArrowLeft size={17} color="#fff"/></View></View>
   </View>
  </TouchableOpacity>;
 };
 // Books sit in rows of `columns`; headings always take a full row of their own.
 type Row={id:string;items:ShelfItem[]};
 const rows:Row[]=[];
 const perRow=(item:ShelfItem)=>item.mini?(wide?3:2):columns;
 const full=(item:ShelfItem)=>!!(item.heading||item.hero||item.chips);
 for(const item of data){
  const last=rows[rows.length-1];
  if(full(item)||!last||full(last.items[0])||!!last.items[0].mini!==!!item.mini||last.items.length>=perRow(item))rows.push({id:item.id,items:[item]});else last.items.push(item);
 }
 const renderRow=({item:row}:{item:Row})=>full(row.items[0])||(columns===1&&!row.items[0].mini)?renderItem({item:row.items[0]}):<View style={s.bookRow}>
  {row.items.map(entry=><View key={entry.id} style={s.bookCell}>{renderItem({item:entry})}</View>)}
  {Array.from({length:perRow(row.items[0])-row.items.length}).map((_,i)=><View key={'pad'+i} style={s.bookCell}/>)}
 </View>;
 return <FlatList key={category+columns+(theme||'')} data={rows} keyExtractor={row=>row.id} renderItem={renderRow} ListHeaderComponent={header} contentContainerStyle={[s.container,{maxWidth:pageMax}]} initialNumToRender={3} maxToRenderPerBatch={3} windowSize={5} showsVerticalScrollIndicator={false}/>;
};
const baseStyles=StyleSheet.create({
 hero:{height:240,borderRadius:30,overflow:'hidden',backgroundColor:'#eeebff',shadowColor:'#2a2563',shadowOpacity:.2,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:6},
 heroImage:{position:'absolute',top:0,left:0,width:'100%',height:'100%'},heroEmojiBox:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#eeebff'},
 heroShade:{position:'absolute',left:0,right:0,bottom:0,height:'70%'},heroBody:{position:'absolute',left:0,right:0,bottom:0,padding:18,gap:6},
 heroKicker:{fontSize:13,lineHeight:20,color:'#ffffff',opacity:.92,fontFamily:'IBMPlexSansArabic_600SemiBold'},heroTitle:{fontSize:25,lineHeight:34,color:'#ffffff',fontFamily:'IBMPlexSansArabic_700Bold'},
 heroButton:{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:8,backgroundColor:'#ffcf4d',borderBottomWidth:3,borderBottomColor:'#d9a21c',paddingHorizontal:18,paddingVertical:8,borderRadius:20,minHeight:44},heroButtonText:{fontSize:16,color:'#3b1d00',fontFamily:'IBMPlexSansArabic_700Bold'},
 themeRail:{flexDirection:'row',gap:8,paddingVertical:2,paddingHorizontal:2},themeChip:{minHeight:42,paddingHorizontal:16,borderRadius:18,backgroundColor:'#ffffff',borderWidth:2,borderColor:'#e3dcf7',alignItems:'center',justifyContent:'center'},themeChipOn:{backgroundColor:'#6d4ae8',borderColor:'#6d4ae8'},
 themeText:{fontSize:14,color:'#4b4263',fontFamily:'IBMPlexSansArabic_600SemiBold'},themeTextOn:{color:'#ffffff'},
 mini:{backgroundColor:'#ffffff',borderRadius:22,overflow:'hidden',borderWidth:2,borderColor:'#efe9ff',shadowColor:'#2a2563',shadowOpacity:.1,shadowRadius:10,shadowOffset:{width:0,height:5},elevation:3,paddingBottom:10},
 miniCover:{width:'100%',aspectRatio:1.2,backgroundColor:'#eeebff',position:'relative',overflow:'hidden'},miniDone:{position:'absolute',top:8,right:8,width:26,height:26,borderRadius:13,backgroundColor:'#23875f',alignItems:'center',justifyContent:'center'},
 miniTitle:{fontSize:14,lineHeight:22,minHeight:44,paddingHorizontal:10,paddingTop:8,color:'#2a2563',fontFamily:'IBMPlexSansArabic_700Bold'},miniMeta:{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:10},miniMetaText:{fontSize:12,color:'#657d79'},
 bookRow:{flexDirection:'row',gap:16,alignItems:'stretch'},bookCell:{flex:1,minWidth:0},
 container:{padding:16,paddingBottom:28,gap:16},intro:{gap:16},welcome:{flexDirection:'row',alignItems:'center',gap:10,padding:12,borderRadius:24,backgroundColor:BRAND.main,borderBottomWidth:5,borderBottomColor:BRAND.deep},welcomeHint:{fontSize:13,fontFamily:'IBMPlexSansArabic_400Regular',color:'#ffffff'},welcomeIcon:{width:44,height:48,borderRadius:20,backgroundColor:'#ffffff',alignItems:'center',justifyContent:'center'},copy:{flex:1,minWidth:0,gap:4},welcomeTitle:{fontSize:20,lineHeight:30,fontFamily:'IBMPlexSansArabic_700Bold',color:'#ffffff'},hint:{fontSize:13,lineHeight:24,color:'#657d79'},categoryTabs:{flexDirection:'row',backgroundColor:'#eaf0ed',borderRadius:24,padding:5,gap:6},categoryTab:{flex:1,minWidth:0,minHeight:86,padding:10,borderRadius:20,alignItems:'center',justifyContent:'center',gap:8},categoryActive:{backgroundColor:'#ffffff'},categoryLabel:{fontSize:15,lineHeight:24,textAlign:'center',fontFamily:'IBMPlexSansArabic_600SemiBold',color:'#657d79'},categoryLabelActive:{color:'#176445'},sectionHeading:{flexDirection:'row',gap:10,alignItems:'center',justifyContent:'space-between'},sectionTitle:{fontSize:19,fontFamily:'IBMPlexSansArabic_700Bold',color:'#243b3a',flexShrink:1},sectionCount:{fontSize:11,color:'#657d79'},railFrame:{width:'100%'},letterRail:{flexDirection:'row',gap:8,paddingVertical:4},letterChip:{width:50,height:54,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:'#ffffff',borderWidth:1,borderColor:'#dce9e1'},allChip:{width:94,flexDirection:'row',gap:6},letterActive:{backgroundColor:'#23875f',borderColor:'#23875f'},letterGlyph:{fontSize:27,lineHeight:43,fontFamily:'IBMPlexSansArabic_700Bold',color:'#243b3a'},allText:{fontSize:13,color:'#176445'},chipActiveText:{color:'#ffffff'},shelfHeading:{flexDirection:'row',alignItems:'center',gap:10},smallIcon:{width:40,height:40,borderRadius:16,backgroundColor:'#e3f5ec',alignItems:'center',justifyContent:'center'},shelfTitle:{fontSize:17,fontFamily:'IBMPlexSansArabic_600SemiBold',color:'#243b3a'},groupHeading:{gap:5,paddingTop:12,paddingBottom:4},bookCard:{flexGrow:1,backgroundColor:'#ffffff',borderWidth:1,borderColor:'#dce9e1',borderRadius:28,overflow:'hidden'},cover:{width:'100%',aspectRatio:1.55,backgroundColor:'#fff0df',position:'relative'},wordCover:{backgroundColor:'#eeebff',aspectRatio:1.85},coverImage:{position:'absolute',top:0,left:0,width:'100%',height:'100%'},coverScene:{flex:1,alignItems:'center',justifyContent:'center'},coverHalo:{width:108,height:108,borderRadius:54,backgroundColor:'#ffffff',alignItems:'center',justifyContent:'center'},coverEmoji:{fontSize:66},coverStar:{position:'absolute',top:'20%',right:'16%'},coverBook:{position:'absolute',bottom:'18%',left:'17%'},coverBadge:{position:'absolute',top:12,right:12,flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:9,paddingVertical:5,borderRadius:11,backgroundColor:'#ffffff'},badgeText:{fontSize:11,color:'#176445'},bookBody:{padding:18,gap:12},bookTitle:{fontSize:25,lineHeight:37,fontFamily:'IBMPlexSansArabic_700Bold',color:'#243b3a'},summary:{fontSize:15,lineHeight:28,color:'#657d79'},bookFooter:{flexDirection:'row',alignItems:'center',gap:12},readButton:{minHeight:54,flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,backgroundColor:'#23875f',borderBottomWidth:3,borderBottomColor:'#176445',padding:10,borderRadius:20},readText:{fontSize:15,fontFamily:'IBMPlexSansArabic_700Bold',color:'#ffffff',flexShrink:1},pageCount:{fontSize:11,color:'#657d79'},wordChips:{flexDirection:'row',flexWrap:'wrap',gap:8},wordChip:{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:10,paddingVertical:6,borderRadius:12,backgroundColor:'#f4f9f6',borderWidth:1,borderColor:'#dce9e1'},wordKnown:{backgroundColor:'#e3f5ec'},wordText:{fontSize:15,color:'#243b3a'},wordProgress:{flexDirection:'row',gap:5},wordProgressPart:{flex:1,height:5,borderRadius:3,backgroundColor:'#eaf0ed'},wordProgressDone:{backgroundColor:'#23875f'},
});
