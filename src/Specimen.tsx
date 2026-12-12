import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import { DoubleSide, FrontSide, MathUtils, Mesh, ShaderMaterial } from 'three'
import { mineral } from './mineral'
import { vertexShader, fragmentShader } from './optics'
import type { View } from './view'

type Props = { view: View, mode: number, reduced: boolean, fail: () => void, ready: () => void }

function Model({view, mode, reduced, fail, ready}: Props) {
  const mesh=useRef<Mesh>(null!)
  const material=useRef<ShaderMaterial>(null!)
  const geometry=useMemo(mineral,[])
  const uniforms=useMemo(()=>({seconds:{value:0},mode:{value:0}}),[])
  const {gl,invalidate}=useThree()
  // Surface and energy use the same material flags. Demand rendering
  // therefore needs an explicit frame when only the uniform changes.
  useEffect(()=>{invalidate()},[mode,invalidate])
  useEffect(()=>{
    gl.domElement.addEventListener('webglcontextlost',fail)
    gl.debug.onShaderError=fail
    view.draw=invalidate
    invalidate()
    return ()=>{
      gl.domElement.removeEventListener('webglcontextlost',fail)
      view.draw=()=>{}
    }
  },[gl,fail,invalidate,view])
  const first=useRef(true)
  useFrame((_,dt)=>{
    const m=mesh.current
    const u=material.current.uniforms
    if(!reduced) u.seconds.value+=Math.min(.06,dt)
    u.mode.value=mode
    const t=u.seconds.value
    const k=reduced || first.current ? 1 : 1-Math.exp(-dt*12)
    const {x,y,px,py,zoom,chapter}=view
    const exam=Math.max(0,1-Math.abs(2-chapter))
    const turn=Math.min(chapter,2)*1.57 + Math.max(0,chapter-2)*1.8
    m.rotation.order='ZXY'
    m.rotation.x=MathUtils.lerp(m.rotation.x,x*exam+py*.095+.051*Math.sin(t*.38),k)
    m.rotation.y=MathUtils.lerp(m.rotation.y,turn+y*exam+px*.14+.135*Math.sin(t*.25),k)
    m.rotation.z=-.367+.6*Math.sin(Math.min(2,chapter)*Math.PI*.5)+.018*Math.sin(.51*t)
    m.position.y=Math.sin(.77*t)*view.size*.009
    m.scale.setScalar(view.size*.413*(1+exam*(zoom-1)))
    if(first.current){
      first.current=false
      requestAnimationFrame(ready)
    }
  })
  return <>
    <OrthographicCamera makeDefault position={[0,0,1800]} near={1} far={4000} />
    <mesh ref={mesh} geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader}
        fragmentShader={fragmentShader} transparent={mode===1} depthWrite={mode!==1}
        side={mode===1 ? DoubleSide : FrontSide} />
    </mesh>
  </>
}

export default function Specimen(props: Props){
  return <Canvas dpr={[1,1.7]} frameloop={props.reduced ? 'demand' : 'always'}
    gl={{alpha:true,antialias:true,powerPreference:'low-power'}}>
    <Model {...props}/>
  </Canvas>
}
