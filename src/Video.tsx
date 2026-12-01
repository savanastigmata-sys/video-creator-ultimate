import React from 'react';
import captionsData from './captions.json';
import {
  AbsoluteFill, Audio, interpolate, staticFile,
  useCurrentFrame, useVideoConfig, spring
} from 'remotion';

type Scene = {
  start:number; end:number; eyebrow:string; headline:string; body:string;
  subtitle:string; stat:string; accent:string; visual:string;
};
type Caption = {start:number; end:number; text:string};
type VideoData = {fps:number; durationInFrames:number; title:string; scenes:Scene[]};

const ink='#26312D', hoodie='#667B50', hoodieDark='#40543A', skin='#F1F0E9';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};

const Room:React.FC<{frame:number}> = ({frame}) => {
  const sun=interpolate(frame,[0,900],[0.2,0.8],{...clamp});
  const dust=Array.from({length:18},(_,i)=>({
    x:((i*173)%1000)+40,y:((i*239)%1450)+120,
    r:2+(i%3),delay:i*13
  }));
  return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:'absolute',inset:0}}>
    <defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stopColor="#D8C9A9"/><stop offset="1" stopColor="#A99678"/></linearGradient>
      <linearGradient id="sunlight"><stop stopColor="#FFE7A8" stopOpacity=".65"/><stop offset="1" stopColor="#FFE7A8" stopOpacity="0"/></linearGradient>
      <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#806B51"/><stop offset="1" stopColor="#493F34"/></linearGradient>
      <linearGradient id="blanket" x2="0" y2="1"><stop stopColor="#87936D"/><stop offset="1" stopColor="#596B4D"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="22"/></filter>
    </defs>
    <rect width="1080" height="1920" fill="url(#wall)"/>
    <path d="M0 0H1080V220H0Z" fill="#665847" opacity=".16"/>
    <path d="M0 0L1080 0 1080 1920 0 1920Z" fill="#E9DCC0" opacity=".08"/>
    <rect x="0" y="1450" width="1080" height="470" fill="url(#floor)"/>
    <path d="M0 1460H1080" stroke="#4D453A" strokeWidth="18" opacity=".35"/>
    <rect x="48" y="230" width="300" height="570" rx="8" fill="#765D43" stroke="#4A4034" strokeWidth="22"/>
    <rect x="75" y="258" width="246" height="515" fill="#9AC3C7"/>
    <path d="M80 670L310 300V770H80Z" fill="#E7F0D9" opacity=".45"/>
    <path d="M200 260V775M78 520H320" stroke="#6D5840" strokeWidth="18"/>
    <path d="M340 300L720 1200 340 1430Z" fill="url(#sunlight)" opacity={sun}/>
    <ellipse cx="490" cy="1350" rx="370" ry="90" fill="#F7DFA4" opacity=".18" filter="url(#soft)"/>
    <rect x="700" y="250" width="300" height="16" rx="8" fill="#6C5844"/>
    <path d="M740 260V350H960V260" fill="#806C50"/>
    <rect x="790" y="320" width="90" height="90" fill="#A7A18A" stroke="#665B4B" strokeWidth="10"/>
    <path d="M804 390L866 338" stroke="#E8D9B8" strokeWidth="8"/>
    <rect x="665" y="1120" width="415" height="360" rx="20" fill="#6A5744"/>
    <rect x="690" y="1080" width="390" height="350" rx="26" fill="url(#blanket)"/>
    <path d="M700 1190Q860 1100 1070 1195V1440H700Z" fill="#73845F"/>
    <path d="M710 1160Q860 1100 1040 1170" stroke="#AAB18A" strokeWidth="15" fill="none" opacity=".6"/>
    <rect x="760" y="1060" width="230" height="115" rx="35" fill="#E7DDC6"/>
    <ellipse cx="900" cy="1170" rx="110" ry="35" fill="#4C5942" opacity=".25"/>
    <g transform="translate(880 710)">
      <rect x="-24" y="210" width="48" height="270" rx="20" fill="#77766A"/>
      <ellipse cy="205" rx="120" ry="22" fill="#8A8776"/>
      <circle cy="95" r="90" fill="#77796E" stroke="#4D514A" strokeWidth="12"/>
      <path d="M0 95Q-92 20 -38 2Q20 25 0 95Q90 35 66 100Q25 145 0 95Q20 190 -40 170Q-80 125 0 95" fill="#C4C2B1" opacity=".85"/>
      <circle cy="95" r="14" fill="#4C514B"/>
      <path d="M-55 210L-95 240M55 210L95 240" stroke="#5A5C53" strokeWidth="12" strokeLinecap="round"/>
      <ellipse cy="475" rx="120" ry="24" fill="#4C463C" opacity=".5"/>
    </g>
    {dust.map((d,i)=><circle key={i} cx={d.x+Math.sin((frame+d.delay)/35)*14} cy={d.y+Math.cos((frame+d.delay)/43)*18} r={d.r} fill="#FFF3C9" opacity=".25"/>)}
    <rect width="1080" height="1920" fill="#2C261D" opacity=".12"/>
  </svg>;
};

const Character:React.FC<{frame:number;visual:string}> = ({frame,visual}) => {
  const breathe=Math.sin(frame/18)*5;
  const lean=visual==='wake'?-8:visual==='surprised'?7:visual==='relief'?-3:0;
  const phone=['phone','shock','scroll','spend','compare','plan','save','relief','final'].includes(visual);
  const eyes=visual==='wake'?'closed':visual==='shock'||visual==='surprised'?'wide':visual==='relief'||visual==='final'?'happy':'soft';
  const arms=phone?'phone':'rest';
  return <svg viewBox="0 0 760 1050" width="100%" height="100%" style={{position:'absolute',left:'50%',bottom:'8%',transform:'translateX(-50%)',overflow:'visible'}}>
    <defs>
      <linearGradient id="hood" x2="1" y2="1"><stop stopColor="#82956A"/><stop offset="1" stopColor={hoodieDark}/></linearGradient>
      <linearGradient id="face" x2="0" y2="1"><stop stopColor="#FFFFFF"/><stop offset="1" stopColor="#D9DCD6"/></linearGradient>
      <filter id="shadow"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <ellipse cx="380" cy="980" rx="220" ry="35" fill="#302B24" opacity=".3" filter="url(#shadow)"/>
    <g transform={`translate(0 ${breathe}) rotate(${lean} 380 520)`}>
      <path d="M245 650Q205 720 215 920L300 940 340 760 420 760 460 940 545 920Q555 720 515 650Z" fill="#17232A" stroke="#222A2B" strokeWidth="16"/>
      <path d="M220 430Q165 470 165 680L235 755 300 650 460 650 525 755 595 680Q595 470 540 430Q470 390 380 390Q290 390 220 430Z" fill="url(#hood)" stroke={ink} strokeWidth="18"/>
      <path d="M290 420Q380 530 470 420" fill="none" stroke="#A1AC83" strokeWidth="15"/>
      <path d="M352 455L380 510 408 455" fill="none" stroke="#D0D0B6" strokeWidth="8"/>
      <path d="M380 500V610" stroke="#C5C5A9" strokeWidth="7"/>
      <path d="M200 490Q125 550 135 700Q145 750 205 720L280 620" fill="url(#hood)" stroke={ink} strokeWidth="18" strokeLinecap="round"/>
      <path d="M560 490Q635 550 625 700Q615 750 555 720L480 620" fill="url(#hood)" stroke={ink} strokeWidth="18" strokeLinecap="round"/>
      {arms==='phone'?<g>
        <path d="M220 650Q275 720 345 665L380 610" fill="none" stroke={ink} strokeWidth="60" strokeLinecap="round"/>
        <path d="M540 650Q485 720 415 665L380 610" fill="none" stroke={ink} strokeWidth="60" strokeLinecap="round"/>
        <rect x="342" y="535" width="76" height="130" rx="14" fill="#D6A34E" stroke="#343B38" strokeWidth="12"/>
        <rect x="351" y="550" width="58" height="95" rx="8" fill="#25343A"/>
        <circle cx="380" cy="653" r="5" fill="#EBD6A3"/>
        <path d="M210 640Q235 610 260 638L290 670Q292 700 265 705Q225 700 210 670Z" fill={skin} stroke={ink} strokeWidth="12"/>
        <path d="M550 640Q525 610 500 638L470 670Q468 700 495 705Q535 700 550 670Z" fill={skin} stroke={ink} strokeWidth="12"/>
      </g>:<g>
        <path d="M205 500Q150 600 165 700" fill="none" stroke={ink} strokeWidth="60" strokeLinecap="round"/>
        <path d="M555 500Q610 600 595 700" fill="none" stroke={ink} strokeWidth="60" strokeLinecap="round"/>
        <path d="M145 690Q160 735 205 710L222 680" fill={skin} stroke={ink} strokeWidth="12"/>
        <path d="M635 690Q620 735 575 710L558 680" fill={skin} stroke={ink} strokeWidth="12"/>
      </g>}
      <ellipse cx="380" cy="325" rx="172" ry="190" fill="url(#face)" stroke={ink} strokeWidth="18"/>
      <path d="M210 270Q200 95 380 90Q560 95 550 270Q505 205 380 205Q255 205 210 270Z" fill="#252C2E" stroke={ink} strokeWidth="18"/>
      <path d="M230 175Q380 110 530 175" fill="none" stroke="#59615E" strokeWidth="12"/>
      <path d="M245 205Q380 155 515 205" fill="none" stroke="#59615E" strokeWidth="8"/>
      {eyes==='closed'?<g stroke="#303A39" strokeWidth="12" fill="none" strokeLinecap="round"><path d="M290 315Q325 340 350 315"/><path d="M410 315Q435 340 470 315"/></g>:eyes==='wide'?<g><ellipse cx="320" cy="315" rx="24" ry="35" fill="#fff" stroke="#303A39" strokeWidth="8"/><ellipse cx="440" cy="315" rx="24" ry="35" fill="#fff" stroke="#303A39" strokeWidth="8"/><circle cx="325" cy="322" r="11" fill="#303A39"/><circle cx="445" cy="322" r="11" fill="#303A39"/></g>:<g><path d="M290 320Q320 295 350 320" stroke="#303A39" strokeWidth="12" fill="none" strokeLinecap="round"/><path d="M410 320Q440 295 470 320" stroke="#303A39" strokeWidth="12" fill="none" strokeLinecap="round"/></g>}
      {eyes==='happy'?<path d="M330 380Q380 440 430 380" fill="none" stroke="#303A39" strokeWidth="13" strokeLinecap="round"/>:<ellipse cx="380" cy="385" rx={eyes==='wide'?18:13} ry={eyes==='wide'?22:9} fill="#303A39"/>}
      <ellipse cx="265" cy="370" rx="28" ry="13" fill="#E9A69A" opacity=".4"/><ellipse cx="495" cy="370" rx="28" ry="13" fill="#E9A69A" opacity=".4"/>
      <path d="M245 460Q380 505 515 460" stroke="#3E4B43" strokeWidth="7" fill="none" opacity=".25"/>
    </g>
  </svg>;
};

const Floating:React.FC<{frame:number;visual:string;accent:string}> = ({frame,visual,accent}) => {
 const show=['shock','spend','leak','compare','plan','save','relief','final'].includes(visual);
 const pulse=1+Math.sin(frame/10)*.06;
 if(!show) return null;
 const symbols:Record<string,string>={shock:'!',spend:'−$',leak:'↓',compare:'×',plan:'✓',save:'+$',relief:'✦',final:'✦'};
 return <div style={{position:'absolute',top:'23%',right:'9%',fontSize:116,fontWeight:900,color:accent,transform:`scale(${pulse}) rotate(${Math.sin(frame/15)*7}deg)`,textShadow:'0 10px 30px #30251D55'}}>{symbols[visual]||'✦'}</div>;
};

export const Video:React.FC<{data:VideoData}> = ({data}) => {
 const frame=useCurrentFrame();
 const {fps}=useVideoConfig();
 const scene=data.scenes.find(s=>frame>=s.start&&frame<s.end)||data.scenes[data.scenes.length-1];
 const local=Math.max(0,frame-scene.start);
 const entrance=spring({frame:local,fps,config:{damping:18,stiffness:80}});
 const fadeIn=interpolate(local,[0,18],[0,1],clamp);
 const fadeOut=interpolate(frame,[scene.end-12,scene.end],[1,0],clamp);
 const caption=(captionsData as Caption[]).find(c=>frame>=c.start&&frame<c.end);
 const camera=1+interpolate(local,[0,scene.end-scene.start],[0,.045],clamp);
 const captionY=interpolate(local,[0,12],[35,0],{...clamp});
 return <AbsoluteFill style={{backgroundColor:'#9E927C',fontFamily:'Trebuchet MS, Arial, sans-serif',overflow:'hidden'}}>
   <Audio src={staticFile('voice.mp3')}/>
   <Room frame={frame}/>
   <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(38,34,27,.04) 0%,rgba(35,31,26,.02) 58%,rgba(20,22,20,.48) 100%)'}}/>
   <div style={{position:'absolute',inset:0,transform:`scale(${camera}) translateY(${Math.sin(frame/70)*9}px)`,transformOrigin:'50% 55%'}}>
     <Character frame={frame} visual={scene.visual}/>
   </div>
   <Floating frame={frame} visual={scene.visual} accent={scene.accent}/>
   <div style={{position:'absolute',top:95,left:64,right:64,display:'flex',justifyContent:'space-between',alignItems:'center',opacity:.8}}>
     <div style={{fontSize:24,fontWeight:900,letterSpacing:5,color:'#F7EBD1'}}>NYX STORIES</div>
     <div style={{width:86,height:5,borderRadius:9,background:'#F7EBD1AA'}}/>
   </div>
   <div style={{position:'absolute',top:220,left:70,right:70,opacity:fadeIn*fadeOut,transform:`translateY(${(1-entrance)*25}px)`}}>
     <div style={{fontSize:23,fontWeight:900,letterSpacing:4,color:scene.accent,textShadow:'0 2px 10px #33291F55'}}>{scene.eyebrow}</div>
     <div style={{marginTop:16,fontSize:48,lineHeight:1.08,fontWeight:900,color:'#FFF8E9',maxWidth:900,textShadow:'0 4px 16px #2B251D88'}}>{scene.headline}</div>
   </div>
   {scene.stat&&<div style={{position:'absolute',top:'48%',left:65,right:65,display:'flex',justifyContent:'center',opacity:fadeIn*fadeOut,transform:`scale(${.85+entrance*.15})`}}>
     <div style={{padding:'18px 30px',borderRadius:22,background:'rgba(38,48,38,.76)',border:'2px solid rgba(255,245,215,.45)',color:'#FFF4D7',fontSize:34,fontWeight:900,letterSpacing:1,boxShadow:'0 12px 32px #30271D44'}}>{scene.stat}</div>
   </div>}
   {caption&&<div style={{position:'absolute',bottom:190,left:58,right:58,display:'flex',justifyContent:'center',opacity:fadeIn*fadeOut,transform:`translateY(${captionY}px)`}}>
     <div style={{maxWidth:950,padding:'20px 27px',borderRadius:20,background:'rgba(22,28,25,.82)',border:'1px solid rgba(255,255,255,.22)',color:'#FFFDF5',fontSize:34,lineHeight:1.3,fontWeight:800,textAlign:'center',textShadow:'0 2px 4px #000'}}>{caption.text}</div>
   </div>}
   <div style={{position:'absolute',bottom:95,left:65,right:65,height:5,background:'#F8EAD055',borderRadius:8}}>
     <div style={{height:'100%',width:`${(frame/data.durationInFrames)*100}%`,background:'#F8EAD0',borderRadius:8}}/>
   </div>
 </AbsoluteFill>;
};
