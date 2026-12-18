// Original chalk number cels for the opening of Peekaboo. No system fonts.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const dest = path.resolve(process.argv[2] || 'digits');
fs.mkdirSync(dest, {recursive:true});

(async () => {
  const browser = await chromium.launch({
    headless: true, executablePath: process.env.CHROME_PATH,
    args: ['--disable-background-networking','--disable-extensions','--disable-sync']
  });
  try {
    const page = await browser.newPage();
    const pngs = await page.evaluate(() => {
      const shapes = [
        'M19 2 C4 -1 -2 40 12 42 C28 46 35 1 18 2',
        'M5 14 Q12 10 18 3 Q16 23 17 42',
        'M3 12 C9 -3 29 -2 25 13 Q23 22 3 41 Q16 38 29 40',
        'M4 6 Q15 3 25 4 L12 20 C32 14 30 34 17 40 Q10 43 3 38',
        'M20 3 Q11 14 2 27 L30 25 M22 13 L21 42',
        'M26 3 Q15 5 6 4 L5 20 C27 8 35 36 15 41 Q9 43 3 39',
        'M24 3 C6 9 -4 41 12 42 C29 44 33 9 5 26',
        'M2 5 Q15 4 29 3 Q18 21 11 42',
        'M17 20 C-2 9 12 -2 22 4 C42 17 -1 21 4 36 C8 50 44 39 15 19',
        'M25 15 C27 -5 1 0 4 17 C5 30 26 21 25 11 Q27 27 10 42',
      ];
      const sheet = document.createElement('canvas');
      sheet.width = 896;
      sheet.height = 672;
      const pencil = sheet.getContext('2d', {willReadFrequently:true});
      const result = [];
      for (let number=1; number<=10; number++) {
        pencil.clearRect(0, 0, sheet.width, sheet.height);
        let state = 13047 + number * 41;
        const rand = () => ((state = (Math.imul(state, 1664525)+1013904223) >>> 0) / 4294967296);
        const digits = String(number).split('');
        // On the reverse cut the last two numbers hang beside the cupped hands.
        const [cx, cy] = number >= 9 ? [149, 408] : [448, 588];
        for (const [column, digit] of digits.entries()) {
          const stroke = document.createElementNS('http://www.w3.org/2000/svg','path');
          stroke.setAttribute('d', shapes[Number(digit)]);
          pencil.save();
          pencil.translate(cx+(column-(digits.length-1)*.5)*31, cy);
          pencil.rotate([0,-.052,.032,-.022,-.025,.013,-.02,.045,-.03,.04,-.02][number]);
          pencil.translate(-15,-22);
          const len = stroke.getTotalLength();
          // A warm graphite underdrawing keeps the white legible on the courtyard.
          const trace = new Path2D(shapes[Number(digit)]);
          pencil.lineCap = pencil.lineJoin = 'round';
          pencil.strokeStyle = 'rgba(50,30,18,.56)';
          pencil.lineWidth = 6.8;
          pencil.shadowColor = '#221607';
          pencil.shadowBlur = 2.6;
          pencil.shadowOffsetY = 1.2;
          pencil.stroke(trace);
          pencil.shadowColor = 'transparent';
          pencil.fillStyle = '#fff1d4';
          const phase = rand()*6.28;
          for (let s=0; s<=len; s+=.50) {
            const pt = stroke.getPointAtLength(s);
            const x = pt.x+.24*Math.sin(.2*s+phase)+rand()*.15;
            const y = pt.y+.25*Math.cos(.26*s+phase);
            const r = 2.14+.18*Math.sin(phase+.18*s)+.22*rand();
            pencil.globalAlpha = .31+.16*rand();
            pencil.beginPath();
            pencil.ellipse(x,y,r,r*.96,.4,0,6.284);
            pencil.fill();
            for (let k=0; k<9; k++) {
              pencil.globalAlpha = .15+.55*rand();
              pencil.fillRect(x+(rand()-.5)*6.2,y+(rand()-.5)*6.1,.25+rand(),.25+rand()*.75);
            }
          }
          pencil.restore();
        }
        const patch = pencil.getImageData(cx-50,cy-38,100,80);
        for (let i=0; i<patch.data.length; i+=4) {
          if (patch.data[i]<132 || patch.data[i+3]<42) continue;
          const tooth = rand()<.12 ? .5+.42*rand() : .9+.1*rand();
          for(let c=0; c<3; c++) patch.data[i+c]*=tooth;
        }
        pencil.putImageData(patch,cx-50,cy-38);
        result.push(sheet.toDataURL().split(',')[1]);
      }
      return result;
    });
    pngs.forEach((data,i) => fs.writeFileSync(path.join(dest, (i+1)+'.png'),Buffer.from(data,'base64')));
    console.log('10 chalk cels', dest);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
