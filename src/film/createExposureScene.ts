import type { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FilmScene } from "./createSevenShotScene";
import { frameAtTime, locateFrame, smoothstep, SHOTS, WIDTH, HEIGHT } from "./timeline";
import { climb, look, lookThrough, expose } from "./exposure";
import { field, oval, plane } from "./paintedPlane";
import { girl, distant } from "./runners";
import { shadeEyes } from "./shadeEyes";

const { Container: Group, Sprite: ImageSprite, Texture: Tex, Graphics: Pen } = window.PIXI;
const urls = import.meta.glob<string>([
  "../../assets/frames/SH*-v01.png", "../../assets/images/IMG-001-tree-hide-v01.png",
  "../../assets/concepts/characters/climb-frames-v3/frames/frame-*.png",
  "../../assets/concepts/characters/searcher-frames-v1/frames/frame-*.png",
  "../../assets/layers/film-v2/SH0[12]/plate-clean-v2.png",
  "../../assets/layers/film-v2/generated-plates/SH0[3456].png",
], { eager:true, query:"?url", import:"default" });

export const notes: Record<string, [string,string,string]> = {
  SH01:["分层预演","屋檐先静下来。四个孩子先后穿过墙边，最后一个慢半步。","远景剪纸 · 树冠"],
  SH02:["动作试拍","两步跑进门廊。男孩试踩，抓紧，在引体动作中切到树上。","女孩剪纸 · 抓握摄影表 · 树干"],
  SH03:["原画动画","树梢传来一阵风。他松了一口气，手指最后才垂下。","IMG-001 · 树叶 · 袖口 · 右手"],
  SH04:["表演试拍","在树下停住，再抬头。手抬到眉间，迟疑一下才放下。","庭院修补区 · 凉鞋定位 · 抬头"],
  SH05:["分层预演","他把手按紧，探出一点。树下的人等了很久，移开目光。","前景手和头 · 远景视线"],
  SH06:["机位试拍","视线越过近处的枝叶缓慢后退，身体还在原处。","近枝 · 远处的男孩 · 退镜"],
  SH07:["原画动画","树叶动过一次，余下的时间留给空地。最后硬切黑。","树冠 · 原画小人 · 静帧"],
};
type Zone = [x:number,y:number,rx:number,ry:number,dx:number,dy:number];
const zones: Record<string,Zone[]> = {
  SH01:[[417,127,128,124,4,1.5],[682,359,144,127,3,2],[942,554,130,111,2,1]],
  SH02:[[363,247,152,124,4,-2],[695,564,100,114,3,4],[1321,324,100,103,-2,2]],
  SH03:[[299,131,132,126,4,2],[467,420,133,112,3,2.4],[1273,315,126,123,-4,1.6],[625,980,320,92,2,.6]],
  SH04:[[239,286,166,138,4,2],[1131,349,97,129,-3,2]],
  SH05:[[1271,764,146,138,-3,3],[833,701,107,124,3,1]],
  SH06:[[240,254,351,428,-28,8],[494,557,136,132,-12,8],[793,993,451,159,-19,9]],
  SH07:[[564,244,181,217,3,1],[792,442,125,86,2,2]],
};
// These operate within retained areas of the original. Keep joints at the
// mask boundary pinned. Leave the seated child's silhouette out of the wind.
const acting: Record<string,Zone[]> = {
  SH03:[[1041,224,83,80,-1.1,-2.1],[1073,458,32,54,1.9,1.7]],
  SH05:[[504,211,243,206,7,4],[442,1014,124,68,-4,-1.6],[165,282,117,178,3,2]],
  SH06:[[1103,331,45,42,-.7,.65]],
};
const holdOut: Record<string,string> = {
  SH03:"M854 69H1207V525H854Z",
  SH04:"M810 351H965L990 635L960 869H811L795 538Z",
  SH05:"M1090 396H1190L1195 680H1080Z",
  SH06:"M1048 265H1184V450H1048Z",
  SH07:"M1097 252H1155V335H1097Z",
};
const observer="M0 0H807V1086H0Z";
const pass = (f:number,start:number,crest:number,end:number) =>
  smoothstep(start,crest,f)*(1-smoothstep(crest,end,f));

function raster() {
  const canvas=document.createElement("canvas");
  canvas.width=WIDTH; canvas.height=HEIGHT;
  return canvas.getContext("2d")!;
}

function masked(image:HTMLImageElement, path:string):Texture {
  const g=raster();
  g.clip(new Path2D(path));
  g.drawImage(image,0,0);
  return Tex.from(g.canvas);
}

// Only borrow pixels inside the old character. The feather must end before
// the boundary of a retained area, so its neutral composite is the painting.
function replaceArea(image:HTMLImageElement, fill:HTMLImageElement, path:string, inset=false):Texture {
  const patch=raster(), base=raster();
  patch.filter="blur(5px)";
  patch.fill(new Path2D(path));
  if(inset) {
    patch.filter="none";
    patch.globalCompositeOperation="destination-out";
    patch.lineWidth=36;
    patch.stroke(new Path2D(path));
  }
  patch.filter="none";
  patch.globalCompositeOperation="source-in";
  patch.drawImage(fill,0,0);
  base.drawImage(image,0,0);
  base.drawImage(patch.canvas,0,0);
  return Tex.from(base.canvas);
}

function moving(parent:Container, texture:Texture, areas:Zone[]) {
  const layer=plane(texture,areas.map(([x,y,w,h,dx,dy])=>field(oval(x,y,w,h),dx,dy)));
  parent.addChild(layer.mesh);
  return layer.deform;
}

export async function createExposureScene(): Promise<FilmScene> {
  const images=new Map<string,HTMLImageElement>();
  const frames=(name:string,n:number)=>"assets/concepts/characters/"+name+"/frames/frame-"+String(n).padStart(3,"0")+".png";
  const boy=(n:number)=>frames("climb-frames-v3",n);
  const seeker=(n:number)=>frames("searcher-frames-v1",n);
  const plate=(id:string)=>"assets/layers/film-v2/"+(id==="SH01"||id==="SH02" ? id+"/plate-clean-v2.png" : "generated-plates/"+id+".png");
  const required=new Set([
    ...SHOTS.map(s=>s.keyframe), ...SHOTS.filter(s=>s.id!=="SH07").map(s=>plate(s.id)),
    ...climb.map(c=>boy(c[1])), ...[...look,...lookThrough].map(c=>seeker(c[1])),
  ]);
  await Promise.all([...required].map(async name=>{
    const url=urls["../../"+name];
    if(!url) throw Error("Missing painting "+name);
    const img=new Image(); img.src=url; await img.decode();
    if(!name.includes("characters/") && (img.width!==WIDTH || img.height!==HEIGHT))
      throw Error("Unexpected artboard "+name+" ("+img.width+" × "+img.height+")");
    images.set(name,img);
  }));
  const texture=(path:string):Texture=>Tex.from(images.get(path)!);
  const root:Container=new Group({label:"PEEKABOO • exposure print"});
  const original:Sprite=new ImageSprite();
  const blackout:Graphics=new Pen().rect(0,0,WIDTH,HEIGHT).fill(0x000000);
  let showSource=false, guides=false;
  const visibility={background:true,characters:true};
  const gains:Record<string,number>={};
  let address=locateFrame(0);
  const stages=SHOTS.map(shot=>{
    const id=shot.id, src=images.get(shot.keyframe)!, raw=texture(shot.keyframe);
    const stage:Container=new Group({label:id});
    const background:Container=new Group({label:"ground"});
    const characters:Container=new Group({label:"performance"});
    const guide:Graphics=new Pen();
    root.addChild(stage);
    stage.addChild(background,characters,guide);
    const area=holdOut[id];
    let ground=raw;
    if(!area) ground=texture(plate(id));
    else if(id!=="SH07") ground=replaceArea(src,images.get(plate(id))!,area,id==="SH03"||id==="SH06");
    else {
      // No clean art behind the last boy. Leave a real hole in isolation mode.
      const g=raster();
      g.drawImage(src,0,0); g.globalCompositeOperation="destination-out"; g.fill(new Path2D(area));
      ground=Tex.from(g.canvas);
    }
    const move=moving(background,ground,zones[id]!);
    let act:ReturnType<typeof moving>|undefined;
    if(acting[id]) act=moving(characters,masked(src,id==="SH05"?observer:area!),acting[id]!);
    const wristLeaf=id==="SH03" ? moving(characters,
      masked(src,"M1041 379Q1045 352 1072 333L1097 310L1153 284L1164 385L1105 365L1088 374L1077 363L1060 386Z"),
      [[1087,347,60,58,-2.2,1.7]]) : undefined;
    if(id==="SH07") characters.addChild(new ImageSprite(masked(src,area!)));
    const runners=id==="SH01"?distant(characters,src):id==="SH02"?girl(characters,src):undefined;
    const sheet=id==="SH02"?climb:id==="SH04"?look:id==="SH05"?lookThrough:undefined;
    const lift=id==="SH04"?shadeEyes(images.get(seeker(3))!,images.get(seeker(4))!):undefined;
    const actor:Sprite=new ImageSprite();
    if(sheet) {
      actor.tint=id==="SH02"?0xf4f1df:0xe3dfdb;
      characters.addChild(actor);
    }
    const scale=id==="SH02"?1.20:id==="SH04"?1.08:.575;
    const pin:Graphics=new Pen().circle(0,0,8).stroke({color:0xffc371,width:3});
    guide.addChild(pin); pin.visible=!!sheet;
    for(const [x,y,w,h] of [...zones[id]!,...acting[id]??[]])
      guide.ellipse(x,y,w,h).stroke({color:0xb4e1ce,width:2,alpha:.8});
    if(area) guide.svg('<svg xmlns="http://www.w3.org/2000/svg"><path fill="#e6bb71" opacity="0.2" d="'+area+'"/></svg>');
    const animate=(f:number)=>{
      const gain=gains[id]??1;
      const wind=(...a:number[])=>move(a.map(v=>gain*v));
      const gesture=(...a:number[])=>act?.(a.map(v=>gain*v));
      if(sheet) {
        const arm=lift?.(f);
        const pos=expose(sheet,arm?90:f,scale);
        actor.texture=arm??texture((id==="SH02"?boy:seeker)(pos.cel));
        actor.position.set(pos.x,pos.y);
        actor.scale.set(pos.scale);
        pin.position.set(...pos.target);
      }
      runners?.(f);
      switch(id) {
        case "SH01":
          wind(pass(f,9,41,103),pass(f,35,62,120),pass(f,52,93,157)); break;
        case "SH02":
          wind(pass(f,0,48,96),pass(f,70,109,151),pass(f,158,192,222)); break;
        case "SH03":{
          const gust=(delay:number)=>pass(f,22+delay,64+delay,126+delay)-.31*pass(f,98+delay,137+delay,188+delay);
          wind(gust(0),gust(11),gust(29),gust(44));
          gesture(pass(f,63,108,160),smoothstep(124,157,f)-.32*smoothstep(159,184,f));
          const breeze=gain*gust(34);
          characters.children[1]!.visible=breeze!==0;
          wristLeaf!([breeze]); break;
        }
        case "SH04":
          wind(pass(f,16,65,121),pass(f,128,168,218)); break;
        case "SH05":
          wind(pass(f,177,208,259),pass(f,192,228,260));
          gesture(pass(f,67,153,330),pass(f,37,61,354),pass(f,89,176,347)); break;
        case "SH06":{
          const pull=smoothstep(29,312,f);
          const slip=smoothstep(52,272,f);
          stage.pivot.set(982,399); stage.position.set(982,399);
          stage.scale.set(1+.21*(1-pull));
          wind(slip-pull*.5,slip-pass(f,11,55,97)*.2,slip-.4*pull);
          gesture(pass(f,13,35,78)); break;
        }
        case "SH07":
          wind(pass(f,26,77,159),pass(f,39,96,185)); break;
      }
    };
    return {stage,background,characters,guide,raw,animate};
  });
  root.addChild(original,blackout);
  const renderAtFrame=(frame:number)=>{
    address=locateFrame(frame);
    const s=stages[address.shotIndex]!;
    for(const layer of stages) layer.stage.visible=!showSource && layer===s;
    original.visible=showSource; original.texture=s.raw;
    blackout.visible=!showSource && address.shot.id==="SH07" && address.localFrame>=address.shot.duration_frames-6;
    s.guide.visible=guides;
    s.background.visible=visibility.background; s.characters.visible=visibility.characters;
    s.animate(address.localFrame);
  };
  const refresh=()=>renderAtFrame(address.frame);
  refresh();
  return {root,renderAtFrame,renderAtTime:t=>renderAtFrame(frameAtTime(t)),
    setSourceMode(mode){showSource=mode==="original"; refresh();},
    setMotionIntensity(value){gains[address.shot.id]=value; refresh();},
    setMasksVisible(value){guides=value; refresh();},
    setLayerVisible(key,value){visibility[key]=value; refresh();},
    activeShot:()=>({id:address.shot.id,localTime:address.localTime,frame:address.frame}),
    destroy(){root.destroy({children:true, texture:true, textureSource:true}); images.clear();},
  };
}
