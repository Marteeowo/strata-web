import { BufferGeometry, Float32BufferAttribute, Vector3, Euler, Matrix4 } from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'

// Build the separate growths and free fragments into a single draw call.
// Each crystal has an individual cleavage plane and an offset termination.
export function mineral() {
  let seed = 892
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const positions: number[] = [], normals: number[] = [], bary: number[] = [], data: number[] = []

  function grow(x: number, y: number, z: number, h: number, w: number, lean: number,
                satellite = 0, depth = 0) {
    const n = satellite ? 4 : 6
    const points = [new Vector3((rand()-.5)*w, h*.52, .12*w),
      new Vector3((rand()-.5)*w, -h*.49, -.21*w)]
    const phase = rand()*6.28
    for (let j=0; j<2; j++) {
      for (let i=0; i<n; i++) {
        const a = i*6.283/n + phase + rand()*.23
        const r = w*(.76+rand()*.32)
        points.push(new Vector3(r*Math.cos(a),
          h*((j ? 1 : -1)*(.18+rand()*.14)+.13*Math.cos(a+.6)), r*Math.sin(a)))
      }
    }
    const hull = new ConvexGeometry(points)
    hull.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(depth,0,lean)))
    hull.translate(x,y,z)
    const {position, normal} = hull.attributes
    const id = rand()
    for (let k=0; k<position.count; k++) {
      positions.push(position.getX(k),position.getY(k),position.getZ(k))
      normals.push(normal.getX(k),normal.getY(k),normal.getZ(k))
      bary.push(+(k%3===0),+(k%3===1),+(k%3===2))
      data.push(id,satellite)
    }
    hull.dispose()
  }

  grow(.01,.02,0,2,.295,-.055)
  grow(-.205,.04,-.09,1.35,.176,.085)
  grow(.19,-.09,.025,1.38,.198,-.09)
  grow(-.09,-.26,.14,1.44,.169,.065)
  grow(.015,.095,.236,1.16,.119,-.16)
  grow(-.27,-.11,.075,.85,.115,.22)
  grow(.31,.03,-.01,.92,.11,-.185)
  grow(.03,.16,-.21,1.55,.18,.13)
  for (let i=0; i<17; i++) {
    const a=rand()*6.28
    grow(.28*Math.cos(a),rand()*.63-.32,.28*Math.sin(a),.19+rand()*.66,.027+rand()*.058,
      -.23*Math.cos(a)+rand()*.22-.11,0,rand()*.45-.225)
  }

  // Larger isolated shards have deliberately uneven spacing.
  grow(-.53,.39,.01,.34,.066,.12,1)
  grow(.52,-.41,.03,.29,.068,-.24,1)
  grow(.39,.66,-.16,.185,.049,-.31,1)
  grow(-.32,-.78,.13,.18,.042,.32,1)
  grow(-.25,.84,-.09,.13,.038,-.32,1)
  for (let i=0;i<94;i++) {
    const t=rand()*Math.PI*2
    const r=.48+rand()*.42
    const size=.009+Math.pow(rand(),5)*.117
    grow(r*Math.sin(t),(.67+r*.51)*Math.cos(t),rand()*.92-.46,
      size,size*(.13+.25*rand()),rand()*1.7-.85,1,rand()*.8)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new Float32BufferAttribute(normals,3))
  geo.setAttribute('bary',new Float32BufferAttribute(bary,3))
  geo.setAttribute('piece',new Float32BufferAttribute(data,2))
  return geo
}
