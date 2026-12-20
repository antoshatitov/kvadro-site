import React, { useEffect, useLayoutEffect, useRef } from 'react'
import { IconArrowDown,IconArrowDownRight,IconArrowNarrowUp,IconPlayerPlayFilled } from '@tabler/icons-react'
import { createCamera } from './camera'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Entrance({mode, setMode, play, navigate, modal}) {
  const stage=useRef(null)
  const camera=useRef(null)
  const progress=useRef(mode==='inside'?1:0)
  const enter=()=>setMode(reduced()?'inside':'entering')

  useLayoutEffect(()=>{
    const c=camera.current=createCamera(stage.current)
    const resize=()=>{ c.measure(); c.paint(progress.current) }
    const observer=new ResizeObserver(resize)
    observer.observe(stage.current)
    resize()
    return ()=>observer.disconnect()
  },[])

  useLayoutEffect(()=>{
    const draw=p=>{ progress.current=p; camera.current.paint(p) }
    if(mode!=='entering'){
      draw(mode==='inside'?1:0)
      return
    }
    let frame, start, cancelled=false
    const tick=now=>{
      start??=now
      const t=Math.min((now-start)/3100,1)
      draw(t)
      if(t<1) frame=requestAnimationFrame(tick)
      else {
        setMode('inside')
        stage.current.focus({preventScroll:true})
      }
    }
    const assets = [...stage.current.querySelectorAll('img')]
    Promise.allSettled(assets.map(img=>img.decode())).then(()=>{
      if(cancelled) return
      if(assets.some(img=>!img.naturalWidth)) setMode('inside')
      else frame=requestAnimationFrame(tick)
    })
    return ()=>{ cancelled=true; cancelAnimationFrame(frame) }
  },[mode,setMode])

  useEffect(()=>{
    if(mode==='inside'||modal) return
    let origin, distance=0
    const wheel=e=>{
      if(!e.ctrlKey && e.deltaY>0 && (distance+=e.deltaY)>12 && mode==='outside') enter()
    }
    const down=e=>{origin=e.touches[0].clientY}
    const swipe=e=>{
      if(mode==='outside' && e.touches.length===1 && origin-e.touches[0].clientY>34) enter()
    }
    const key=e=>{
      if(mode==='entering' && e.key==='Escape') setMode('inside')
      if(mode==='outside' && (['ArrowDown','PageDown'].includes(e.key) || (e.key===' ' && e.target===document.body))){
        e.preventDefault()
        enter()
      }
    }
    window.addEventListener('keydown',key)
    window.addEventListener('wheel',wheel,{passive:true})
    window.addEventListener('touchstart',down,{passive:true})
    window.addEventListener('touchmove',swipe,{passive:true})
    return ()=>{
      window.removeEventListener('keydown',key)
      window.removeEventListener('wheel',wheel)
      window.removeEventListener('touchstart',down)
      window.removeEventListener('touchmove',swipe)
    }
  },[mode,modal])

  return <section className={'scene is-'+mode} ref={stage} tabIndex={-1} aria-label="Студия архитектурной визуализации">
    <picture>
      <source media="(max-aspect-ratio:4/5)" srcSet="/media/mobile.webp"/>
      <img className="front" fetchPriority="high" src="/media/house.webp" alt="Двухэтажный загородный дом в осеннем саду в сумерках"/>
    </picture>
    <img className="porch" src="/media/porch.webp" alt=""/>
    <div className="opening">
      <picture>
        <source media="(max-aspect-ratio:4/5)" srcSet="/media/lounge.webp"/>
        <img className="beyond" src="/media/room.webp" alt="Гостиная с видом на сад"/>
      </picture>
      <div className="recess"><div className="leaf"/></div>
    </div>
    <div className="shade"/>
    <div className="outside" inert={mode!=='outside'}>
      <div className="intro">
        <h1>Ваш дом в 3D</h1>
        <p>Студия архитектурной визуализации</p>
      </div>
      <button className="marker" onClick={enter} aria-label="Открыть дверь"/>
      <div className="start">
        <button className="pill" onClick={enter}>Войти в дом <IconArrowNarrowUp size={23}/></button>
      </div>
      <div className="corners">
        <button onClick={play} className="film"><span className="round"><IconPlayerPlayFilled size={15}/></span> Смотреть ролик <small>0:30</small></button>
        <button onClick={()=>navigate('services')}>Сразу к услугам <IconArrowDownRight size={20}/></button>
      </div>
    </div>
    {mode==='entering'&&<button className="skip" onClick={()=>setMode('inside')}>Пропустить <IconArrowDownRight size={18}/></button>}
    <div className="inside" inert={mode!=='inside'}>
      <div>
        <p className="label">Для строительных компаний</p>
        <h2>Покажите дом<br/>до начала стройки</h2>
        <p>По вашим чертежам создаём 3D-модель дома и участка. Готовим изображения для каталога, рекламные ролики и виртуальные туры для сайта.</p>
        <div className="actions">
          <button className="pill" onClick={()=>navigate('services')}>Услуги <IconArrowDown size={20}/></button>
          <button onClick={play} className="film"><span className="round"><IconPlayerPlayFilled size={15}/></span> Смотреть ролик</button>
        </div>
      </div>
    </div>
  </section>
}
