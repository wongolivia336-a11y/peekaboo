import type { Texture } from "pixi.js";

// Build stepped in-betweens from the same shoulder, elbow and palm drawings.
// Everything is in cel 3's coordinates. The right sandal stays at (251,446).
export function shadeEyes(rest: HTMLImageElement, salute: HTMLImageElement) {
  const poses = [
    [-1.91,2.09],[-1.68,1.76],[-1.32,1.29],[-.83,.77],[-.40,.38],[-.15,.13],
  ].map(([upper,lower]) => {
    const c=document.createElement("canvas");
    c.width=c.height=448;
    const g=c.getContext("2d")!;
    const part=(image:HTMLImageElement,edge:string)=>{
      g.save();
      g.clip(new Path2D(edge));
      g.drawImage(image,0,0);
      g.restore();
    };
    part(rest,"M0 0H448V448H0V318H183L185 255L188 203L189 164L170 141H0Z");
    g.translate(194,157);
    g.rotate(upper!);
    g.translate(-119,-153);
    part(salute,"M65 111L77 103L96 119L117 127L130 151L125 172L109 178L82 159L79 134L65 116Z");
    g.translate(73,112);
    g.rotate(lower!-upper!);
    g.translate(-73,-112);
    part(salute,"M65 115L65 110L94 67Q97 56 113 56L129 57L150 62L145 69L128 73L111 73L105 77L84 118L77 122Z");
    return window.PIXI.Texture.from(c) as Texture;
  });
  return (frame:number)=>{
    const k=frame>=141 && frame<153 ? Math.floor((frame-141)/2)
      : frame>=241 && frame<253 ? Math.floor((252-frame)/2) : -1;
    return poses[k];
  };
}
