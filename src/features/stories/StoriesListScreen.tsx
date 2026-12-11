import { TactileButton as TouchableOpacity } from '../../components/TactileButton';
import { useResponsive } from '../../theme/responsive';
import React,{useEffect,useState} from 'react';
import {FlatList,Image,View,StyleSheet,ScrollView} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Text} from '../../components/RTLText';
import {BookOpen,Check,Lock} from 'lucide-react-native';
import {useAppearance,useThemeStyles} from '../../theme/useAppearance';
import {soundService} from '../../services/soundService';
import {StoryItem} from '../../services/types';
import {mockStories} from '../../data/mockStories';
import {useAppStore} from '../../store/useAppStore';
import {storyClosed} from '../../services/storyQuota';
import {STORY_THEMES,storyTheme,StoryThemeId} from '../../data/storyThemes';

type ShelfItem={id:string;story?:StoryItem;hero?:StoryItem;chips?:boolean};
export const StoriesListScreen:React.FC=()=>{
 const s=useThemeStyles(baseStyles),{colors:c}=useAppearance();
 const {currentProfile,parentSettings,setSelectedStory,setRoute,setPaywallOpen,startStory}=useAppStore();
 const {wide,pageMax}=useResponsive();
 const columns=wide?3:2;
 const [theme,setTheme]=useState<StoryThemeId|null>(null);
 useEffect(()=>()=>{void soundService.stopSpeaking();},[]);
 const closed=(story:StoryItem)=>storyClosed(currentProfile,story.id);
 const open=(story:StoryItem)=>{void soundService.stopSpeaking();if(closed(story))return;startStory?.(story.id);if(story.isPremium&&!parentSettings.isSubscribed){setPaywallOpen(true);return;}setSelectedStory(story);setRoute('story-reader');};
 const listening=mockStories;
 const today=listening.find(story=>!currentProfile.readStoryIds.includes(story.id)&&!closed(story))||listening.find(story=>!closed(story))||listening[0];
 const shown=theme?listening.filter(story=>storyTheme(story.id)===theme):listening;
 const data:ShelfItem[]=[{id:'edu-hero',hero:today},{id:'edu-chips',chips:true},...shown.map(story=>({id:story.id,story}))];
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
  if(item.story){const story=item.story,done=currentProfile.readStoryIds.includes(story.id),shut=closed(story);
   return <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${story.titleKu}${done?'، خوێندراوە':''}${shut?'، سبەی دەکرێتەوە':''}`} accessibilityState={{disabled:shut}} onPress={()=>open(story)} activeOpacity={.88} style={[s.mini,shut&&{opacity:.55}]}>
    <View style={s.miniCover}>{story.coverImage!==undefined?<Image source={story.coverImage} accessible={false} resizeMode="cover" style={s.heroImage}/>:<View style={s.heroEmojiBox}><Text style={s.coverEmoji}>{story.coverEmoji}</Text></View>}
     {done&&<View style={s.miniDone}><Check size={15} color="#ffffff"/></View>}{shut&&<View style={s.miniDone}><Lock size={15} color="#ffffff"/></View>}</View>
    <Text numberOfLines={2} style={s.miniTitle}>{story.titleKu}</Text>
    <View style={s.miniMeta}><BookOpen size={13} color={c.mint}/><Text style={s.miniMetaText}>{`${story.durationMinutes} خولەک`}</Text></View>
   </TouchableOpacity>;}
  return null;
 };
 type Row={id:string;items:ShelfItem[]};
 const rows:Row[]=[];
 const full=(item:ShelfItem)=>!!(item.hero||item.chips);
 for(const item of data){
  const last=rows[rows.length-1];
  if(full(item)||!last||full(last.items[0])||last.items.length>=columns)rows.push({id:item.id,items:[item]});else last.items.push(item);
 }
 const renderRow=({item:row}:{item:Row})=>full(row.items[0])?renderItem({item:row.items[0]}):<View style={s.bookRow}>
  {row.items.map(entry=><View key={entry.id} style={s.bookCell}>{renderItem({item:entry})}</View>)}
  {Array.from({length:columns-row.items.length}).map((_,i)=><View key={'pad'+i} style={s.bookCell}/>)}
 </View>;
 return <FlatList key={columns+(theme||'')} data={rows} keyExtractor={row=>row.id} renderItem={renderRow} contentContainerStyle={[s.container,{maxWidth:pageMax}]} initialNumToRender={3} maxToRenderPerBatch={3} windowSize={5} showsVerticalScrollIndicator={false}/>;
};
const baseStyles=StyleSheet.create({
 coverEmoji:{fontSize:66},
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
 container:{padding:16,paddingBottom:28,gap:16,width:"100%",alignSelf:"center"},
});
