import { Component, lazy, Suspense, useCallback, useRef, useState } from 'react'
import type { ReactNode, PointerEvent, KeyboardEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { AudioToggle } from './Audio'
import { Arrow, Profile, Survey, Trace } from './Diagrams'
import { newView, useJourney, useReduced, type View } from './view'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import 'lenis/dist/lenis.css'
import './style.css'

const Specimen=lazy(()=>import('./Specimen'))
const chapters=['Arrival','Discovery','Examination','Unresolved']
const modes=[
  {name:'Surface', title:'A suspended shell', datum:'14 mm', label:'Separation',
    body:'Loose facets keep a constant distance from the parent crystal, even when the sample is inverted.'},
  {name:'Internal structure', title:'A hollow axis', datum:'6.2 mm', label:'Core diameter',
    body:'Successive layers fold around an empty channel. It runs from tip to tip without breaking the surface.'},
  {name:'Energy signature', title:'A second pulse', datum:'8.00 s', label:'Pulse interval',
    body:'The pulse begins inside the channel. A matching signal still reaches the receiver in the empty borehole.'}
]
const link=(i:number)=>'#'+chapters[i].toLowerCase()

class SafeCanvas extends Component<{children:ReactNode,fail:()=>void},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.fail()}
  render(){return this.state.failed ? null : this.props.children}
}

function Header(){
  const dialog=useRef<HTMLDialogElement>(null)
  return <>
    <header className="flex items-center justify-between">
      <a href="#arrival" className="brand inline-flex items-center" aria-label="Strata, return to arrival">
        <img src="/mark.svg" width="46" height="34" alt=""/>STRATA
      </a>
      <div className="flex items-center tools">
        <AudioToggle/>
        <button className="index flex items-center gap-4" aria-haspopup="dialog"
          onClick={()=>dialog.current?.showModal()}>Index<span/></button>
      </div>
    </header>
    <dialog ref={dialog} aria-label="Study index" data-lenis-prevent
      onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
      <div className="menu">
        <div className="flex items-center justify-between">
          <div className="label">Field study 01</div>
          <button onClick={()=>dialog.current?.close()}>Close &nbsp; ×</button>
        </div>
        <nav>{chapters.map((c,i)=><a key={c} href={link(i)} onClick={()=>dialog.current?.close()}>
          <small>0{i+1}</small>{c}<span>↘</span>
        </a>)}</nav>
      </div>
    </dialog>
  </>
}

function Examination({mode,select,view,fallback}:{mode:number,select:(i:number)=>void,view:View,fallback:boolean}){
  const [zoom,setZoom]=useState(false)
  const drag=useRef<{x:number,y:number,id:number}|null>(null)
  const finding=modes[mode]
  function reset(){
    view.x=view.y=0
    view.zoom=1
    setZoom(false)
    view.draw()
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const p=drag.current
    if(!p||p.id!==e.pointerId)return
    view.y+=(e.clientX-p.x)*.012
    view.x+=(e.clientY-p.y)*.012
    drag.current={x:e.clientX,y:e.clientY,id:e.pointerId}
    view.draw()
  }
  function rotate(e:KeyboardEvent){
    switch(e.key){
      case 'ArrowLeft':view.y-=.22;break
      case 'ArrowRight':view.y+=.22;break
      case 'ArrowUp':view.x-=.22;break
      case 'ArrowDown':view.x+=.22;break
      case 'Home':reset();break
      default:return
    }
    e.preventDefault()
    view.draw()
  }
  return <section id="examination" aria-label="Examination">
    <div className="modes">
      <div className="label">Specimen K–01</div>
      <h2>Examination</h2>
      <div role="group" aria-label="Observation mode" className="options">
        {modes.map((item,i)=><button key={i} aria-pressed={i===mode} onClick={()=>select(i)}>
          <small>0{i+1}</small>{item.name}<span/>
        </button>)}
      </div>
    </div>
    <div className="viewer">
      {!fallback && <div role="group" aria-label="Rotate crystal with arrow keys. Home resets the view."
        tabIndex={0} className="rotate"
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0)return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current={x:e.clientX,y:e.clientY,id:e.pointerId}
        }}
        onLostPointerCapture={()=>drag.current=null}
        onPointerMove={move} onKeyDown={rotate}/>}
      <div className="view-tools flex items-center justify-center">
        <span>{fallback?'Static plate':'Drag to rotate'}</span>
        <button aria-pressed={zoom} aria-label="Magnify specimen" onClick={()=>{
          view.zoom=zoom ? 1 : 1.24
          setZoom(!zoom)
          view.draw()
        }}>{zoom?'−':'+'}</button>
        <button aria-label="Reset view" onClick={reset}>↺</button>
      </div>
    </div>
    <div className="finding" aria-live="polite">
      <div className="measurement"><b>{finding.datum}</b><span>{finding.label}</span></div>
      <h3>{finding.title}</h3>
      <p>{finding.body}</p>
    </div>
  </section>
}

function App(){
  const [chapter,setChapter]=useState(0)
  const [mode,setMode]=useState(0)
  const [fallback,setFallback]=useState(()=>{
    const gl=document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !gl
  })
  const [ready,setReady]=useState(false)
  const fail=useCallback(()=>setFallback(true),[])
  const show=useCallback(()=>setReady(true),[])
  const [view]=useState(newView)
  const reduced=useReduced()
  useJourney(view,reduced,setChapter)
  const currentMode=chapter===2 ? mode : 0
  const dark=chapter===3||currentMode===2
  return <div className={'archive'+(dark?' dark':'')+(currentMode===2?' energy':'')}>
    <div id="art" aria-hidden="true">
      <div className="land"/><div className="shade"/><div className="night"/>
      <div className="shadow"/>
      <div className="stage">
        {chapter!==3 && <Survey/>}
        {(!ready||fallback) && <img className="plate" src={`/plate-${currentMode}.webp`} alt=""/>}
        <div className="object">
          {!fallback && <SafeCanvas fail={fail}><Suspense fallback={null}>
            <Specimen mode={currentMode} reduced={reduced} view={view} fail={fail} ready={show}/>
          </Suspense></SafeCanvas>}
        </div>
        <div className="leader">
          <svg width="100%" height="100%" viewBox="0 0 120 64" preserveAspectRatio="none">
            <path d="M5 59L60 4H120" stroke="currentColor" fill="none" strokeWidth=".8"/>
            <circle cx="5" cy="59" r="4" fill="#ffbe13" stroke="currentColor"/>
          </svg>
          <div><b>Fig. 01</b><span><span className="prefix">Specimen </span>K–01</span></div>
        </div>
      </div>
    </div>
    <Header/>
    <main>
      <section id="arrival" aria-label="Arrival">
        <div className="intro">
          <div className="label">Field study 01</div>
          <h1>A signal<br/>beneath the<br/>surface.</h1>
        </div>
      </section>
      <section id="discovery" aria-label="Discovery">
        <article>
          <div className="label">Discovery &nbsp; / &nbsp; Log 07</div>
          <h2>Below the <br/>basin floor.</h2>
          <p>Every eight seconds, a pulse cut through the silence at Vesper Basin. On the seventh bore, the drill broke into open air.</p>
          <p>At 312 metres, the survey camera found a crystal hanging in the dark. Nothing held it in place.</p>
          <Profile/>
        </article>
      </section>
      <Examination mode={mode} select={setMode} view={view} fallback={fallback}/>
      <section id="unresolved" aria-label="Unresolved">
        <div className="ending">
          <div className="label">Signal active &nbsp; / &nbsp; 00:00:08</div>
          <h2>What is still<br/>answering below?</h2>
          <Trace/>
        </div>
      </section>
    </main>
    <nav className="rail" aria-label="Study chapters">
      {chapters.map((c,i)=><a href={link(i)} key={c} aria-label={c}
        aria-current={chapter===i?'step':undefined}><span>0{i+1}</span><i/></a>)}
    </nav>
    <footer className="flex items-center justify-between">
      <a className="next flex items-center" href={link((chapter+1)%4)}>
        <span><Arrow up={chapter===3}/></span>
        {['Scroll to explore','Examine specimen','Continue','Back to surface'][chapter]}
      </a>
      <div className="location flex items-center">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
          <path d="M12 0v7m0 10v7M0 12h7m10 0h7"/>
        </svg>
        <div>Vesper Basin<br/><span>78°14′ N &nbsp; 16°32′ E</span></div>
      </div>
    </footer>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
