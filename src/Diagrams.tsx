export function Survey(){
  return <svg viewBox="0 0 600 600" className="survey" fill="none" stroke="currentColor" aria-hidden="true">
    <g strokeWidth=".65">
      <circle cx="300" cy="300" r="220" strokeDasharray="1 5" opacity=".58"/>
      <circle cx="300" cy="300" r="219" strokeDasharray="50 295" strokeDashoffset="25" opacity=".52"/>
      <path d="M300 24V576 M50 300H550" strokeDasharray="3 5" opacity=".25"/>
      {Array.from({length:72},(_,i)=><path key={i} d={i%9?'M300 80v4':'M300 74v16'}
        transform={`rotate(${i*5} 300 300)`} opacity={i%9?.4:.9}/>)}
    </g>
    <path d="M46 300h12m-6 -6v12 M542 300h12m-6 -6v12 M300 21v12m-6 -6h12 M300 567v12m-6 -6h12"/>
  </svg>
}

export function Profile(){
  return <figure className="profile">
    <svg viewBox="0 0 440 115" fill="none" stroke="currentColor" aria-label="Borehole profile showing the void 312 metres below the basin floor" role="img">
      <defs><pattern id="rock" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" opacity=".26" strokeWidth=".7"/></pattern></defs>
      <path d="M0 22l23 -4 24 6 55 3 26 -6 33 4 24 -7 33 4 17 4 30 -3 32 6 30 -12 12 2 22 -6 15 3V99H0Z" fill="url(#rock)" strokeWidth="0"/>
      {[0,1,2,3].map(i=><path key={i} transform={`translate(0 ${i*18})`} opacity={1-.225*i}
        d="M0 22l23 -4 24 6 55 3 26 -6 33 4 24 -7 33 4 17 4 30 -3 32 6 30 -12 12 2 22 -6 15 3"/>)}
      <path d="M0 99H377M384 23v64m-4-64h8m-8 64h8" opacity=".48"/>
      <path d="M224 5V86M230 5V86" strokeWidth="1.5"/>
      <path d="M194 88l17-12 22-4 23 10 5 10-19 6h-37z" fill="#222421"/>
      <path d="M227 78l6 8-6 9-5-8z" fill="#ffbf13" stroke="none"/>
      <g fill="currentColor" stroke="none" fontSize="11"><text x="395" y="26">0 M</text><text x="395" y="91">−312 M</text></g>
    </svg>
    <figcaption className="flex justify-between"><span>Fig. 02 &nbsp; Borehole section</span><span>VB–07</span></figcaption>
  </figure>
}

export function Trace(){
  const path=Array.from({length:1001},(_,i)=>{
    const x=i-500
    const a=3+34*Math.exp(-((Math.abs(x)-173)**2)/970)+10*Math.exp(-((Math.abs(x)-231)**2)/500)
    return (i?'L':'M')+i+' '+(50+a*Math.sin(x*1.35)*(.61+Math.cos(x*.17)*.38)).toFixed(2)
  }).join('')
  return <svg className="trace" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="1"/>
  </svg>
}

export function Arrow({up=false}:{up?:boolean}){
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"
    strokeWidth="1.6" style={{transform:up?'rotate(180deg)':undefined}} aria-hidden="true">
    <path d="M10 2v15m-6-6 6 6 6-6"/>
  </svg>
}
