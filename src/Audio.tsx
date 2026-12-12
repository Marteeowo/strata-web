import { useEffect, useRef, useState } from 'react'

// Near-unison tones beat against one another at the interval in the log.
export function AudioToggle(){
  const audio=useRef<AudioContext|null>(null)
  const [on,setOn]=useState(false)
  useEffect(()=>()=>{ void audio.current?.close() },[])
  if(!window.AudioContext)return null
  async function toggle(){
    if(!audio.current){
      const ctx=audio.current=new AudioContext()
      const gain=ctx.createGain()
      gain.gain.value=0
      gain.gain.linearRampToValueAtTime(.034,ctx.currentTime+1)
      gain.connect(ctx.destination)
      for(const frequency of [82,82.125,123,164.125,246]){
        const osc=ctx.createOscillator()
        osc.frequency.value=frequency
        osc.connect(gain)
        osc.start()
      }
    }
    const ctx=audio.current
    if(on)await ctx.suspend()
    else await ctx.resume()
    setOn(ctx.state==='running')
  }
  return <button className="audio flex items-center gap-3" aria-pressed={on}
    onClick={toggle} aria-label="Ambient sound">
    <span className="wave flex items-center" aria-hidden="true">
      {[4,10,16,7,13,5,9].map((h,i)=><i key={i} style={{height:h,animationDelay:-i*.18+'s'}}/>)}
    </span>
    <span>Sound {on?'on':'off'}</span>
  </button>
}
