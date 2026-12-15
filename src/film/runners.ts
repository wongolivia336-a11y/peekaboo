import type { Container, Sprite, Texture } from "pixi.js";
import { smoothstep } from "./timeline";

const { Container: Group, Sprite: ImageSprite, Texture: Tex, Graphics } = window.PIXI;
type XY = [number,number];
type Piece = { pivot: XY; outline: string };

// Extract a small cel directly from the decoded painting, in source coordinates.
// The viewBox is constant per rig. The texture remains still between exposures.
function piece(parent: Container, source: HTMLImageElement, rect: number[], part: Piece): Sprite {
  const [x,y,w,h] = rect as [number,number,number,number];
  const canvas = document.createElement("canvas");
  canvas.width=w; canvas.height=h;
  const g=canvas.getContext("2d")!;
  g.translate(-x,-y);
  g.clip(new Path2D(part.outline));
  g.drawImage(source,0,0);
  const sprite = new ImageSprite(Tex.from(canvas));
  sprite.pivot.set(part.pivot[0]-x,part.pivot[1]-y);
  sprite.position.set(...part.pivot);
  parent.addChild(sprite);
  return sprite;
}

// 8 exposures. Upper leg and lower leg angles measured from vertical.
// One supporting foot travels backwards in set space while the other recovers.
const stride = [[-.53,.12],[.10,.57],[.48,.95],[.61,1.31],
                [.41,1.61],[-.24,1.48],[-.75,.88],[-.84,.14]] as const;

export function girl(parent: Container, source: HTMLImageElement) {
  const rig: Container = new Group({label:"SH02 • run to the passage"});
  parent.addChild(rig);
  const draw = (pivot: XY,outline: string) => piece(rig,source,[415,672,120,194],{pivot,outline});
  const arm = draw([477,724],"M480 718 L468 720 447 743 442 744 439 750 444 755 452 750 471 730 481 729Z");
  const legs = [0,1].map(() => ({
    thigh:draw([483,786],"M477 787 L495 789 490 808 480 811 476 805Z"),
    shin:draw([484,806],"M479 801 L492 799 Q490 812 478 836 L468 833 477 810Z"),
    shoe:draw([473,834],"M468 831 L479 834 474 847 Q480 852 486 856 L484 862 460 860 460 854 465 847Z"),
  }));
  const body=draw([475,770],"M473 721 Q477 715 488 715 L502 708 509 714 507 736 501 747 503 760 497 800 Q470 798 444 780 L463 758 474 746 480 733 475 733Z");
  const head=draw([498,715],"M473 703 L483 697 472 695 485 692 Q490 678 511 679 L522 683 519 692 522 699 518 710 510 713 504 717 494 714 492 710 486 713 488 709 479 713 483 708 473 711 479 704Z");
  const near=draw([505,731],"M503 721 Q511 716 515 736 L511 738 509 747 520 765 525 768 526 775 518 777 513 768 501 749 503 736 500 734Z");
  const portal = new Graphics().poly([0,0,911,0,911,817,760,817,760,1086,0,1086]).fill(0xffffff);
  parent.addChild(portal);
  rig.mask=portal;
  rig.pivot.set(475,857);
  return (frame: number) => {
    const f=2*Math.floor(frame/2), distance=Math.min(610, f*9.4);
    const z=Math.exp(-distance*.00084);
    const step=(f/2)%8;
    const lift=[0,1,5,9,0,1,5,9][step]!;
    rig.visible=f<62;
    rig.scale.set(z);
    rig.position.set(476+(1-z)/.00084,858-(1-z)*197-lift*z);
    legs.forEach(({thigh,shin,shoe},i)=>{
      const [swing,bend]=stride[(step+4*i)%8]!;
      const hipX=475+5*i;
      thigh.position.set(hipX,784);
      thigh.scale.y=1.38;
      thigh.rotation=swing;
      const kneeX=hipX-26*Math.sin(swing), kneeY=784+26*Math.cos(swing);
      shin.position.set(kneeX,kneeY); shin.rotation=bend-.37;
      shoe.position.set(kneeX-30*Math.sin(bend),kneeY+30*Math.cos(bend));
      shoe.rotation=.70*bend-.22;
    });
    const sweep=stride[step]![0];
    near.rotation=-sweep*.83-.30; arm.rotation=sweep*.79-.58;
    head.rotation=.02*sweep; body.rotation=.015*sweep;
  };
}

export function distant(parent: Container, source: HTMLImageElement) {
  const silhouettes = [
    [1045,1040,1025,1049], [1075,1067,1055,1075], [1113,1105,1086,1114],
    [1153,1146,1126,1155],
  ] as const;
  const groups=silhouettes.map(([head,hip,heel,toe],i)=>{
    const group: Container=new Group({label:"SH01 • runner "+i});
    parent.addChild(group);
    group.pivot.set(hip,805);
    const rect=[heel-4,776,42,50];
    const back=piece(group,source,rect,{pivot:[hip,805],
      outline:`M${hip-3} 800 L${hip+2} 805 ${heel+3} 815 ${heel-2} 814 ${heel+1} 809 ${hip-8} 807Z`});
    const front=piece(group,source,rect,{pivot:[hip,805],
      outline:`M${hip-2} 804 L${hip+3} 802 ${toe+1} 815 ${toe+3} 819 ${toe-3} 819Z`});
    piece(group,source,rect,{pivot:[hip,805],outline:`M${hip-6} 805 L${hip-5} 792 ${head-4} 787 Q${head-3} 778 ${head+4} 782 L${head+5} 789 ${head+1} 793 ${head+5} 799 ${head+2} 801 ${hip+4} 799 ${hip+3} 807Z`});
    return {group,back,front};
  });
  const cover = new Graphics().poly([0,0,1240,0,1240,780,1216,823,0,823]).fill(0xffffff);
  parent.addChild(cover);
  const pack = new Group();
  groups.forEach(({group})=>pack.addChild(group));
  parent.addChild(pack); pack.mask=cover;
  return (frame: number) => {
    groups.forEach(({group,back,front},i)=>{
      const f=2*Math.floor((frame-95+i*9)/2);
      const fade=smoothstep(0,6,f);
      const step=(f/2+800)%8;
      const swing=stride[step]![0];
      group.visible=f>=0 && f<90;
      group.position.set(958+f*(3.82+i*.08),804+((i*5)%4)-[0,1,2,1][step%4]!);
      group.alpha=fade;
      back.rotation=-.68+swing;
      front.rotation=.51-swing;
    });
  };
}
