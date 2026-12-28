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
   s.incoming=still.forecast
   try{
   while(!s.step()){
    if(s.sounded||s.tick%60===0||s.decks.some(d=>d.landed===s.tick||d.fail===s.tick-1))draw(s)
   }
   draw(s)
   count++
   }finally{s.world.free()}
  }
  return {plans:count,frames}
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
