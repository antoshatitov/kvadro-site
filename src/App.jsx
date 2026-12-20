import React, { useEffect, useLayoutEffect, useState, useRef } from 'react'
import '@fontsource-variable/inter'
import { IconBrandCodesandbox,IconArrowUpRight,IconArrowUp,IconChevronLeft,IconChevronRight,IconDownload,IconMenu,IconPlus,IconX,IconBrandTelegram,IconPlayerPlayFilled } from '@tabler/icons-react'
import { Entrance } from './Entrance'
import { services, works, packages, extras, telegram } from './content'

const links={home:'К фасаду',services:'Услуги',projects:'Проекты',prices:'Стоимость',contacts:'Контакты'}
const brief=name=>telegram+'?text='+encodeURIComponent('Здравствуйте! Хочу обсудить пакет «'+name+'» для моего проекта.')
const money=n=>'от '+n.replaceAll(' ',' ')+' ₽'

function Brand({go}){
  return <button className="brand" onClick={()=>go('home')} aria-label="KVADRO — к фасаду"><IconBrandCodesandbox stroke={1.6}/>KVADRO</button>
}

function Accordion({items,selected,setSelected,price=false}){
  return <div className="accordion">{items.map(([name,cost,desc,detail,suffix],i)=>{
    const active=selected===i
    const id=(price?'package':'service')+i
    return <article key={name} className={active?'active':''}>
      <h3><button aria-expanded={active} aria-controls={id} onClick={()=>setSelected(active?-1:i)}>
        {name}<span>{money(cost)}</span><IconPlus stroke={1.4}/>
      </button></h3>
      <div className="fold" id={id} inert={!active}><div>
        {price && <strong>{desc} раб. дн.</strong>}
        {suffix && <strong>Цена за одну комнату</strong>}
        <p>{price?detail:desc}</p>
        {price && <a className="textlink" target="_blank" rel="noopener noreferrer" href={brief(name)}>Обсудить пакет <IconArrowUpRight size={18}/></a>}
      </div></div>
    </article>
  })}</div>
}

function Gallery({work,play}){
  const [i,show]=useState(0)
  const {slides}=work
  const touch=useRef(null)
  const step=n=>show(j=>(j+n+slides.length)%slides.length)
  useEffect(()=>{
    const key=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[])
  return <div className="gallery">
    <div className="slide" onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{
      const dx=e.changedTouches[0].clientX-touch.current
      if(Math.abs(dx)>50)step(dx>0?-1:1)
    }}>
      <img key={i} src={'/media/'+slides[i][0]+'.webp'} alt={slides[i][1]}/>
    </div>
    <div className="caption">
      <div><h3>{work.title} · {work.size} м²</h3><p aria-live="polite">{i+1} / {slides.length}　{slides[i][1]}</p></div>
      <button className="round" onClick={()=>step(-1)} aria-label="Назад"><IconChevronLeft/></button>
      <button className="round" onClick={()=>step(1)} aria-label="Вперёд"><IconChevronRight/></button>
    </div>
    <p>{work.description}</p>
    {work===works[0]&&<button className="textlink" onClick={play}><IconPlayerPlayFilled size={15}/> Смотреть ролик</button>}
  </div>
}

function Modal({modal,close,go,play}){
  const dialog=useRef(null)
  useLayoutEffect(()=>{
    const el=dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog className={modal==='menu'?'menu':''} ref={dialog} onCancel={close}
    aria-label={modal==='menu'?'Меню':modal==='film'?'Видеотур по дому':modal.title}
    onClick={e=>{if(e.target===dialog.current)close()}}>
    <div className="panel">
      <button className="round close" aria-label="Закрыть" onClick={close}><IconX/></button>
      {modal==='menu'? <nav>{Object.entries(links).map(([id,name])=>
        <button key={id} onClick={()=>go(id)}>{name}<IconArrowUpRight/></button>)}</nav> :
        modal==='film'? <video src="/media/house-hd.mp4" poster="/media/v25.webp" autoPlay playsInline controls/> :
        <Gallery work={modal} play={play}/>}
    </div>
  </dialog>
}

export function App(){
  const [mode,setMode]=useState('outside')
  const [modal,open]=useState(null)
  const [selected,select]=useState(0)
  const [pack,choose]=useState(2)
  const [tours,showTours]=useState(false)
  const [solid,setSolid]=useState(false)
  const play=()=>open('film')
  const go=id=>{
    open(null)
    const home=id==='home'
    setMode(home?'outside':'inside')
    const behavior=mode==='inside'&&!home&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'
    requestAnimationFrame(()=>{
      if(home) window.scrollTo(0,0)
      else {
        const el=document.getElementById(id)
        el.focus({preventScroll:true})
        el.scrollIntoView({behavior})
      }
    })
  }
  useLayoutEffect(()=>{
    document.documentElement.classList.toggle('locked',mode!=='inside'||!!modal)
    return ()=>document.documentElement.classList.remove('locked')
  },[mode,modal])
  useEffect(()=>{
    history.scrollRestoration='manual'
    window.scrollTo(0,0)
    const scroll=()=>setSolid(window.scrollY>60)
    window.addEventListener('scroll',scroll)
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    },{threshold:.04})
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
    return ()=>{window.removeEventListener('scroll',scroll);observer.disconnect()}
  },[])
  return <>
    <header className={mode==='entering'?'hidden':solid?'solid':''} inert={mode==='entering'}>
      <Brand go={go}/>
      <a className="contact" href={telegram} target="_blank" rel="noopener noreferrer">Обсудить проект <IconArrowUpRight size={18}/></a>
      <button aria-label="Меню" className="round" onClick={()=>open('menu')}><IconMenu stroke={1.5}/></button>
    </header>
    <main>
      <Entrance {...{mode,setMode,play,navigate:go,modal}}/>
      <div inert={mode!=='inside'}>
        <section id="services" tabIndex={-1} className="block reveal">
          <div className="split">
            <div className="stick">
              <p className="label">01 / Услуги</p>
              <h2>Что мы делаем</h2>
              <div className="preview">{services.map(([name,,,pic],i)=><img key={name} loading="lazy" alt={name} src={'/media/'+pic+'.webp'} className={(selected<0?0:selected)===i?'current':''}/>)}</div>
            </div>
            <div>
              <Accordion items={services} selected={selected} setSelected={select}/>
              <p className="note">Цены на отделку, благоустройство, видео и туры указаны при наличии подходящей 3D-модели.</p>
            </div>
          </div>
        </section>
        <section id="projects" className="block dark reveal" tabIndex={-1}>
          <p className="label">02 / Портфолио</p><h2>Наши проекты</h2>
          <div className="projects">{works.map(work=><button key={work.title} onClick={()=>open(work)}>
            <div className="picture"><img loading="lazy" alt="" src={'/media/'+work.slides[0][0]+'.webp'}/><span className="round"><IconArrowUpRight/></span></div>
            <h3>{work.title}</h3><p>{work.type} · {work.size} м²</p>
          </button>)}</div>
        </section>
        <section id="prices" className="block reveal" tabIndex={-1}>
          <div className="split">
            <div className="stick">
              <p className="label">03 / Стоимость</p><h2>Пакеты услуг</h2>
              <p>Ориентиры для одноэтажного дома до 150 м² с готовыми чертежами. Сроки указаны без учёта согласований.</p>
              <a className="textlink" href="/media/offer.pdf" download="KVADRO.pdf">Скачать предложение · PDF <IconDownload size={18}/></a>
            </div>
            <div>
              <Accordion price items={packages} selected={pack} setSelected={choose}/>
              <div className={'tours '+(tours?'active':'')}>
                <button aria-controls="tour-options" aria-expanded={tours} onClick={()=>showTours(!tours)}>Интерактивные туры <IconPlus stroke={1.4}/></button>
                <div className="fold" id="tour-options" inert={!tours}><div>
                {extras.map(([name,cost,period])=><p key={name}>{name}<span>{money(cost)}{period}</span></p>)}
                <p>Реклама, фильм, свободная прогулка и установка на сайт<span>{money('299 000')}</span></p>
                </div></div>
              </div>
            </div>
          </div>
        </section>
        <footer id="contacts" tabIndex={-1} className="dark block">
          <div className="reveal">
            <p className="label">04 / Контакты</p>
            <h2>Обсудим ваш дом?</h2>
            <p>Пришлите план с размерами и фасады в Telegram. Расскажите, где хотите показывать дом. Подберём формат и оценим сроки и стоимость.</p>
            <a href={telegram} target="_blank" rel="noopener noreferrer" className="pill"><IconBrandTelegram size={20}/> @antontitov</a>
          </div>
          <div className="bottom"><Brand go={go}/><button onClick={()=>go('home')}>К фасаду <IconArrowUp size={18}/></button></div>
        </footer>
      </div>
    </main>
    {modal && <Modal {...{modal,go,play}} close={()=>open(null)}/>}
  </>
}
