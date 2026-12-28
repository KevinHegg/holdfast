// Exercise each rendering branch for every legal setting without bundling test code into Pages.
import { build } from "esbuild";
import { chromium } from "playwright";
const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
 import {paint,landscape} from "./art.js"
 import {levels,cases} from "./levels.js"
 import {ready,simulation,preview} from "./sim.js"
 export async function check(){
  await ready
  const bg=landscape(),canvas=document.createElement("canvas")
  canvas.width=400;canvas.height=480
  const ctx=canvas.getContext("2d",{willReadFrequently:true})
  let count=0,frames=0
  function draw(s){
   paint(ctx,bg,s,s.tick/120+.4)
   frames++
  }
  for(const level of levels) for(const plan of cases(level)){
   const still=preview(level,plan)
   draw(still)
   const s=simulation(level,plan)
   try{
   while(!s.step()){
    if(s.sounded||s.tick%60===0||s.decks.some(d=>d.landed===s.tick||d.fail===s.tick-1))draw(s)
   }
   draw(s)
   count++
   }finally{s.world.free()}
  }
  // Crossing a rating by a tiny amount must not change a badge, palette
  // or expression. Only subpixel differences from continuous flex are OK.
  let edges=0,worst=0
  function sample(board,x=0,y=49,w=400,h=400){
    paint(ctx,bg,board,1.7)
    return ctx.getImageData(x,y,w,h).data
  }
  for(const [i,plan] of [
    [1,["Pulley P 2"]],[2,["Pulley P 2","Lever L 2"]],
    [3,["Jack J"]],[4,["Ramp R 36","Cushion F"]],
    [5,["Pulley P 3","Wedge W Split"]]
  ]){
   const view=preview(levels[i],plan)
   for(const post of Object.values(view.posts)){
    if(!post.load)continue
    const original=post.load
    post.load=post.limit*(1-1e-8)
    const a=sample(view)
    post.load=post.limit*(1+1e-8)
    const b=sample(view)
    post.load=original
    let changes=0
    for(let j=0;j<a.length;j+=4)if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])>15)changes++
    if(changes>10)throw Error("Strain discontinuity "+i+" "+post.id+" "+changes)
    worst=Math.max(worst,changes)
    edges++
   }
  }
  const race=plan=>sample(preview(levels[3],plan),115,117,285,320)
  const late=race(["Jack J"]),early=race(["Jack J","Delay A"])
  if(!early.every((v,j)=>v===late[j]))throw Error("Jack changed outside timing labels")
  return {plans:count,frames,edges,worst,identicalJack:true}
 }`,
  },
  bundle: true,
  write: false,
  format: "iife",
  globalName: "renderSuite",
});
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const p = await browser.newPage();
  await p.addScriptTag({ content: outputFiles[0].text });
  console.log(await p.evaluate(() => renderSuite.check()));
} finally {
  await browser.close();
}
