"""Serve a built cut on loopback. Use one Chromium session for all frames."""
import argparse
import base64
import functools
import hashlib
import json
import re
import shutil
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
BOARD = json.loads((ROOT / "production/shotlist-v1.json").read_text(encoding="utf-8-sig"))
COUNT, FPS = BOARD["duration_frames"], BOARD["fps"]
SIZE = BOARD["canvas"]
EVIDENCE = ROOT / "edits/evidence/exposure-v5"


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def grab(page, frame, png=False):
    encoded = page.evaluate("""([f,png])=>{
      window.__PEEKABOO__.seekFrame(f);
      const c=document.querySelector('#stage-host canvas');
      return c.toDataURL(png?'image/png':'image/jpeg',.977).split(',')[1];
    }""", [frame, png])
    return base64.b64decode(encoded)


def sheet(page, name, rows, cols, width, height):
    # Draw only from the live WebGL surface. Labels stay outside the picture.
    data = page.evaluate("""([rows,cols,w,h])=>{
      const surface=document.querySelector('#stage-host canvas');
      const board=document.createElement('canvas');
      board.width=cols*w; board.height=Math.ceil(rows.length/cols)*(h+22);
      const g=board.getContext('2d');
      g.fillStyle='#25251f'; g.fillRect(0,0,board.width,board.height);
      g.fillStyle='#e0d5ba'; g.font='13px monospace';
      g.imageSmoothingQuality='high';
      rows.forEach(([n,x,y,sw,sh],i)=>{
        window.__PEEKABOO__.seekFrame(n);
        const dx=(i%cols)*w,dy=Math.floor(i/cols)*(h+22);
        g.drawImage(surface,x,y,sw,sh,dx,dy,w,h);
        g.fillText('f '+String(n).padStart(4,'0'),dx+6,dy+h+15);
      });
      return board.toDataURL('image/jpeg',.95).split(',')[1]
    }""", [rows, cols, width, height])
    (EVIDENCE / (name+".jpg")).write_bytes(base64.b64decode(data))


def review(page, fast):
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    rows = []
    for shot in BOARD["shots"]:
        s, n = shot["start_frame"], shot["duration_frames"]
        for f in (s, s+n//2, s+n-1):
            rows.append([f, 0, 0, SIZE["width"], SIZE["height"]])
    sheet(page, "seven-shots", rows, 3, 320, 240)
    hand = [0,43,51,55,60,67,82,101,104,108,113,118,124,138,142,149,157,163,170,194,201,208,215,219,225,235]
    sheet(page, "climb", [[240+f,735,238,530,750] for f in hand], 6, 175, 248)
    sheet(page, "run", [[240+f,385+int(8*f),640,200,235] for f in range(0,16,2)]+
          [[240+f,730,590,230,270] for f in [36,44,52,60]], 4, 170, 200)
    sheet(page, "eyes", [[768+f,748,318,302,548] for f in [0,72,90,153,165,246]]+
          [[1104+f,1068,392,156,283] for f in [0,268,294]], 3, 198,360)
    sheet(page, "courtyard", [[f,880,745,390,90] for f in [60,111,135,173]], 2, 468,108)
    sheet(page, "shade", [[768+f,765,370,220,328] for f in range(139,155,2)], 4,220,328)
    if fast:
        return
    for f in [row[0] for row in rows]+[858,933,1104+268,1488+92,1488+256,2153]:
        page.evaluate("n=>window.__PEEKABOO__.seekFrame(n)",f)
        page.screenshot(path=str(EVIDENCE / ("frame-%04d.jpg" % f)),type="jpeg",quality=93)
    def fingerprint(n):
        return hashlib.sha256(grab(page, n, True)).hexdigest()
    test = [0, 111, 248, 397, 480, 590, 933, 1330, 1714, 2147, 2159]
    hashes = {n:fingerprint(n) for n in test}
    assert all(hashes[n]==fingerprint(n) for n in reversed(test)), "Non-deterministic seek"
    assert fingerprint(2035)==fingerprint(2153), "Last hold moved"
    assert fingerprint(480)!=fingerprint(590), "SH03 motion missing"
    page.evaluate("window.__PEEKABOO__.renderAtTime(20)")
    page.select_option("#source-mode","original",force=True)
    original = fingerprint(480)
    page.evaluate("""() => {
      const c=document.querySelector('#stage-host canvas'), b=document.createElement('canvas');
      b.width=c.width; b.height=c.height;
      const g=b.getContext('2d',{willReadFrequently:true});
      window.samplePixels=()=>{g.drawImage(c,0,0);return g.getImageData(0,0,c.width,c.height).data};
      window.origPixels=window.samplePixels()
    }""")
    page.select_option("#source-mode","separated",force=True)
    assert fingerprint(480)==hashes[480]
    diff=page.evaluate("""()=>{
      const a=window.origPixels,b=window.samplePixels();
      let count=0,sum=0,max=0;
      for(let i=0;i<a.length;i+=4){
        const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
        count+=Number(d>0);sum+=d;max=Math.max(max,d)
      }
      return {pixels_changed:count,peak_channel_difference:max,mean_peak:sum/(a.length/4)}
    }""")
    print("Neutral composite",diff,flush=True)
    report={"browser":page.context.browser.version,"repeat_seek_png_sha256":hashes,
            "neutral_diff":diff,
            "sh03_neutral_equals_original":original==hashes[480]}
    (EVIDENCE/"review.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
    print("Seek checks passed. SH03 byte-identical to original mode:",original==hashes[480],flush=True)


def movie(page, start, stop):
    encoder=shutil.which("ffmpeg")
    if encoder is None:
        import imageio_ffmpeg
        encoder=imageio_ffmpeg.get_ffmpeg_exe()
    title="PEEKABOO-exposure-v5-animatic"
    if (start,stop)!=(0,COUNT):
        title+="-f%d-%d"%(start,stop-1)
    dest=ROOT/"exports"/(title+".mp4")
    dest.parent.mkdir(parents=True,exist_ok=True)
    tmp=dest.with_suffix(".partial.mp4")
    cmd=[encoder,"-hide_banner","-loglevel","error","-y","-f","image2pipe","-framerate",str(FPS),
         "-vcodec","mjpeg","-i","pipe:0","-an","-c:v","libx264","-threads","4",
         "-pix_fmt","yuv420p","-preset","veryfast","-crf","16","-movflags","+faststart",str(tmp)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        with proc.stdin:
            for n in range(start,stop):
                proc.stdin.write(grab(page,n))
                if (n-start)%120==0:
                    print("frame",n,"of",stop,flush=True)
        if proc.wait():
            raise RuntimeError("Encoder failed, original output retained")
    log=subprocess.run([encoder,"-hide_banner","-i",str(tmp),"-f","null","-"],
                       stderr=subprocess.PIPE,check=True).stderr.decode("utf8","replace")
    counts=re.findall(r"frame=\s*(\d+)",log)
    if not counts or int(counts[-1])!=stop-start or "Audio:" in log or "Video: h264" not in log:
        raise RuntimeError(log[-1200:])
    tmp.replace(dest)
    print(dest, dest.stat().st_size,"bytes",counts[-1],"frames")
    print("\n".join(line for line in log.splitlines() if "Duration:" in line or "Video: h264" in line))


def run(opts, url):
    errors=[]
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel=opts.browser if opts.browser!="chromium" else None,headless=True)
        try:
            page=browser.new_page(viewport={"width":SIZE["width"],"height":SIZE["height"]},device_scale_factor=1)
            page.on("pageerror",lambda exc:errors.append(str(exc)))
            page.goto(url+"?capture=1&frame=0",wait_until="domcontentloaded")
            page.wait_for_function("!!window.__PEEKABOO__ || !!document.querySelector('.runtime-error')",timeout=55000)
            if page.locator(".runtime-error").count():
                raise RuntimeError(page.locator(".runtime-error").inner_text())
            assert page.evaluate("window.__PEEKABOO__.totalFrames")==COUNT
            print("Browser",browser.version,flush=True)
            if opts.movie:
                movie(page,opts.start,opts.stop)
            elif opts.png:
                path=ROOT/"edits/exports/exposure-frames"
                path.mkdir(parents=True,exist_ok=True)
                for n in range(opts.start,opts.stop):
                    (path/("frame-%04d.png"%n)).write_bytes(grab(page,n,True))
            else:
                review(page,opts.fast)
            if errors:
                raise RuntimeError(errors)
        finally:
            browser.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    mode=parser.add_mutually_exclusive_group()
    for flag in ("movie","png","fast"):
        mode.add_argument("--"+flag,action="store_true")
    parser.add_argument("--browser",choices=["msedge","chrome","chromium"],default="msedge")
    parser.add_argument("--start",type=int,default=0)
    parser.add_argument("--stop",type=int,default=COUNT,help="exclusive")
    options=parser.parse_args()
    if not 0<=options.start<options.stop<=COUNT:
        parser.error("Invalid frame range")
    if not (DIST/"index.html").is_file():
        parser.error("Run npm run build first")
    server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Static,directory=str(DIST)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        run(options,"http://127.0.0.1:%d/"%server.server_port)
    finally:
        server.shutdown()
        server.server_close()
