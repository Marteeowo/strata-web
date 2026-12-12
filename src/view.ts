import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'

gsap.registerPlugin(ScrollTrigger)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const subscribe=(fn:()=>void)=>{
  motion.addEventListener('change',fn)
  return ()=>motion.removeEventListener('change',fn)
}
export const useReduced=()=>useSyncExternalStore(subscribe,()=>motion.matches)
export const newView=()=>({chapter:0,size:0,x:0,y:0,zoom:1,px:0,py:0,draw:()=>{}})
export type View=ReturnType<typeof newView>

export function useJourney(view: View, reduced: boolean, setChapter:(i:number)=>void){
  const initial=useRef(true)
  useLayoutEffect(()=>{
    const root=document.documentElement
    const plates=Array.from(document.querySelectorAll('section'))
    if(initial.current){
      initial.current=false
      plates.find(p=>'#'+p.id===location.hash)?.scrollIntoView()
    }
    const lenis=reduced ? null : new Lenis({lerp:.145, autoRaf:true})
    lenis?.on('scroll',ScrollTrigger.update)
    const follow=(e:MouseEvent)=>{
      if(!lenis || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return
      const link=e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if(!link)return
      const target=plates.find(p=>'#'+p.id===link.hash)
      if(!target)return
      e.preventDefault()
      if(location.hash!==link.hash)history.pushState(null,'',link.hash)
      lenis.scrollTo(target)
    }
    window.addEventListener('click',follow)
    const art=document.getElementById('art')!
    const pointer=(e:PointerEvent)=>{
      if(reduced || e.pointerType!=='mouse')return
      view.px=e.clientX/window.innerWidth-.5
      view.py=e.clientY/window.innerHeight-.5
    }
    function render() {
      const w=root.clientWidth, h=art.clientHeight
      const mobile=matchMedia('(max-aspect-ratio: 1/1), (max-width: 760px) and (orientation:portrait)').matches
      const offset=window.scrollY
      let p=0
      for(let i=1;i<4;i++){
        const start=plates[i-1].offsetTop
        p+=gsap.utils.clamp(0,1,(offset-start)/(plates[i].offsetTop-start))
      }
      const active=Math.round(p)
      setChapter(active)
      const j=Math.min(2,Math.floor(p))
      const progress=gsap.utils.clamp(0,1,(p-j-.245)/.51)
      const mix=reduced ? active-j : gsap.parseEase('power1.inOut')(progress)
      const at=(a:number[])=>a[j]+(a[j+1]-a[j])*mix
      view.chapter=j+mix
      const xs=mobile ? [.5,.5,.5,.5] : [.657,.265,.5,.5]
      const ys=mobile ? [.593,.268,.419,.233] : [.454,.496,.468,.226]
      const sizes=mobile ? [Math.min(.538*h,1.08*w),.405*h,Math.min(.432*h,w),.18*h] :
        [Math.min(.755*h,.543*w),Math.min(.886*h,.605*w),Math.min(.77*h,.515*w),.214*h]
      view.size=at(sizes)
      root.style.setProperty('--x',at(xs)*w+'px')
      root.style.setProperty('--y',at(ys)*h+'px')
      root.style.setProperty('--s',view.size+'px')
      root.style.setProperty('--land',String(at([1,.15,0,1])))
      root.style.setProperty('--sink',at([0,5,12,0])+'%')
      root.style.setProperty('--night',String(gsap.utils.clamp(0,1,(view.chapter-2.25)*2)))
      root.style.setProperty('--hero',String(Math.max(0,1-p*3)))
      // Keep native anchor positions in the document. Only the annotations
      // track the viewport, fading out before the crystal crosses their path.
      plates.forEach((plate,i)=>{
        const d=Math.abs(i-p)
        const opacity=reduced ? +(active===i) : gsap.utils.clamp(0,1,(.375-d)*6.5)
        const drift=reduced ? 0 : (i-p)*h*(mobile ? .023 : .069)
        plate.style.setProperty('--shift',opacity ? (offset-plate.offsetTop+drift)+'px' : '0px')
        plate.style.opacity=String(opacity)
        plate.inert=opacity===0
      })
      view.draw()
    }
    const trigger=ScrollTrigger.create({start:0,end:'max',onUpdate:render,onRefresh:render})
    window.addEventListener('pointermove',pointer)
    window.addEventListener('resize',render)
    render()
    return ()=>{
      trigger.kill()
      window.removeEventListener('click',follow)
      lenis?.destroy()
      window.removeEventListener('resize',render)
      window.removeEventListener('pointermove',pointer)
    }
  },[view,reduced,setChapter])
}
