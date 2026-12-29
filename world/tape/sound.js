// Each contact is [delay ms, decay ms, noise cutoff Hz, shell resonance Hz, force].
const contacts={
 key:    [[0,4,6200,870,.52],[9,6,3200,480,.34]],
 eject:  [[0,5,5800,950,.64],[14,13,2500,285,.86],[28,32,4500,0,.19],[87,8,3700,610,.37]],
 insert: [[0,26,2600,0,.27],[39,6,4400,680,.43],[56,15,1600,205,.85]],
 latch:  [[0,5,7100,1060,.76],[7,10,2800,335,.8],[26,4,4500,830,.26]],
 play:   [[0,4,5400,800,.53],[18,13,2300,240,.91],[31,6,4900,690,.49]],
 stop:   [[0,10,2900,320,.76],[16,5,6000,950,.59],[40,7,3600,510,.38]]
}

function strike(samples,rate,[delay,decay,cutoff,hz,force]){
 const start=Math.round(delay*rate/1000)
 const duration=decay*rate/1000
 const pitch=2*Math.PI*hz*(.98+.04*Math.random())/rate
 const fast=1-Math.exp(-2*Math.PI*cutoff/rate)
 const slow=1-Math.exp(-2*Math.PI*cutoff*.18/rate)
 const attack=rate*(hz ? .0004 : .007)
 let high=0,low=0
 for(let i=0;i<duration*5;i++){
  const noise=Math.random()*2-1
  high+=fast*(noise-high)
  low+=slow*(noise-low)
  const phase=i*pitch
  const shell=.22*Math.sin(phase)+.11*Math.sin(phase*2.63)
  const envelope=Math.min(1,i/attack)*Math.exp(-i/duration)
  samples[start+i]+=force*envelope*(.48*(high-low)+shell)
 }
}

export function createSound(){
 let context
 function enable(on){
  try{
   if(!on){
    const old=context
    context=undefined
    old?.close().catch(()=>{})
    return
   }
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
   if(!Audio)return
   context??=new Audio()
   if(context.state!=='running')context.resume().catch(()=>{})
  }catch{ context=undefined }
 }
 function hit(name){
  const layers=contacts[name]
  if(!context||!Array.isArray(layers))return
  try{
   const rate=context.sampleRate
   const ms=Math.max(...layers.map(([delay,decay])=>delay+5*decay))
   const buffer=context.createBuffer(1,Math.ceil(rate*ms/1000)+1,rate)
   const samples=buffer.getChannelData(0)
   for(const layer of layers)strike(samples,rate,layer)
   const source=context.createBufferSource()
   source.buffer=buffer
   source.connect(context.destination)
   source.start()
  }catch{ enable(false) }
 }
 return {enable,hit}
}
