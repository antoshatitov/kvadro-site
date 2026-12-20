// The stills share a physical anchor: the four corners of the door leaf.
// Source coordinates let us change the framing without moving the hinge.
const landscape = { w:1672, h:941, x:822, y:579, dw:78, dh:156 }
const portrait = { w:863, h:1823, x:435, y:1160, dw:55, dh:109 }
const closeup = { w:1672, h:941, x:704, y:30, dw:432, dh:852 }
const mix = (a,b,t) => a+(b-a)*t
const clamp = t => Math.max(0, Math.min(1,t))
function smooth(a,b,t) {
  const x = clamp((t-a)/(b-a))
  return x*x*(3-2*x)
}

export function createCamera(scene) {
  const find = name => scene.querySelector('.'+name)
  const front = find('front'), porch = find('porch'), room = find('beyond')
  const opening = find('opening'), leaf = find('leaf'), recess = find('recess')
  const marker = find('marker'), outside = find('outside')
  const inside = find('inside'), shade = find('shade')
  let w,h,src,start,cx,cy,finish
  function measure() {
    w=scene.clientWidth
    h=scene.clientHeight
    src = w/h <= .8 ? portrait : landscape
    start = Math.max(w/src.w, h/src.h)
    // Keep the roof and the end of the path in frame on wide displays.
    const crop = src===portrait ? .76 : .48
    cx=w/2+(src.x+src.dw/2-src.w/2)*start
    cy=(src.y+src.dh/2)*start-(src.h*start-h)*crop
    finish=Math.max(w*1.45,h*.95)
    front.style.width=src.w+'px'
    front.style.height=src.h+'px'
    marker.style.left=cx+'px'
    marker.style.top=cy+'px'
  }

  function paint(p) {
    // Smooth logarithmic approach, a pause for the hinge, then cross the threshold.
    const a=smooth(0,.61,p), b=smooth(.52,.96,p)
    const doorWidth = src.dw*start
    const approach = Math.min(h*.55,w*.56)
    const width=doorWidth*(approach/doorWidth)**a*(finish/approach)**b
    const height=width*mix(src.dh/src.dw,2,a)
    const x=mix(cx,w*.5,a)-width/2
    const y=mix(cy,h*.5,a)-height/2
    function position(el,plate) {
      const sx=width/plate.dw, sy=height/plate.dh
      el.style.transform='translate3d('+(x-plate.x*sx)+'px,'+(y-plate.y*sy)+'px,0) scale('+sx+','+sy+')'
    }
    const detail=smooth(.20,.39,p)
    front.style.visibility=p>.91?'hidden':'visible'
    if (p<=.91) position(front,src)
    porch.style.opacity=detail
    if(detail>0) position(porch,closeup)
    const swing = smooth(.415,.756,p)
    // Keep the interior in its own coordinate system, visible only through the aperture.
    opening.style.clipPath='inset('+(y+1)+'px '+(w-x-width+1)+'px '+(h-y-height+1)+'px '+(x+1)+'px)'
    opening.style.visibility=p>.4?'visible':'hidden'
    if (p>.4) {
      room.style.transform='scale('+mix(1,src===portrait?1.17:1.10,smooth(.45,1,p))+')'
      recess.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+width/432+','+height/852+')'
      recess.style.perspective=(Math.max(w,h)*.86*432/width)+'px'
      leaf.style.transform='rotateY('+swing*100+'deg)'
      leaf.style.setProperty('--shadow',swing*.52)
    }
    outside.style.opacity=1-smooth(0,.15,p)
    shade.style.opacity=1-smooth(0,.3,p)
    inside.style.opacity=smooth(.84,1,p)
    inside.style.transform='translateY('+24*(1-smooth(.83,1,p))+'px)'
  }
  measure()
  return {measure,paint}
}
