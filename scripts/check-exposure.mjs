import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "vite";

const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[]},appType:"custom"});
try {
  const { SHOTS,TOTAL_FRAMES,WIDTH,HEIGHT,FPS,locateFrame,frameAtTime }=await server.ssrLoadModule("/src/film/timeline.ts");
  const { climb, look, lookThrough, expose }=await server.ssrLoadModule("/src/film/exposure.ts");
  assert.deepEqual([WIDTH,HEIGHT,FPS,TOTAL_FRAMES,SHOTS.length],[1448,1086,24,2160,7]);
  const sha=createHash("sha256").update(readFileSync(SHOTS[2].keyframe)).digest("hex");
  assert.equal(sha,"5bdda3d0d314a20af09df6ef1480ccc888a002ee5a3054228e88857c2c9730f4");
  let i=0;
  for(const shot of SHOTS) {
    assert.equal(shot.start_frame,i);
    for(let n=0;n<shot.duration_frames;n++,i++){
      const addr=locateFrame(i);
      assert.equal(addr.shot.id,shot.id);
      assert.equal(addr.localFrame,n);
      assert.equal(frameAtTime(i/FPS),i);
    }
    assert.equal(i,shot.end_frame_exclusive);
  }
  assert.equal(i,TOTAL_FRAMES);
  assert.equal(locateFrame(2160).frame,2159);
  assert.equal(locateFrame(NaN).frame,0);
  for(const [sheet,index,scale] of [[climb,1,1.20],[look,3,1.08],[lookThrough,4,.575]]){
    assert.equal(sheet[0][0],0);
    let previous=-1;
    for(const [at,cel,pin,target] of sheet) {
      assert(at>previous && at<SHOTS[index].duration_frames);
      previous=at;
      const pos=expose(sheet,at,scale);
      assert.equal(pos.cel,cel);
      assert(Math.abs(pos.x+scale*pin[0]-target[0])<.001);
      assert(Math.abs(pos.y+scale*pin[1]-target[1])<.001);
    }
  }
  assert.equal(expose(look,335,1.08).cel,expose(lookThrough,0,.575).cel);
  console.log("IMG-001 verified. All 2160 frame addresses, cel registrations and look cut passed.");
} finally {
  await server.close();
}
