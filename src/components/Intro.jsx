import { useEffect, useState } from 'react'
import { Clapperboard } from 'lucide-react'

const KEY = 'cinevault_intro_seen'

// Theatre-curtain opening. Plays once per browser tab session and is skipped for reduced-motion users.
export default function Intro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem(KEY) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  })
  const close = () => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    setShow(false)
  }
  useEffect(() => {
    if (!show) return
    const t = setTimeout(close, 3600)
    return () => clearTimeout(t)
  }, [show])
  if (!show) return null

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      <style>{`
        .cv-panel{position:absolute;top:0;bottom:0;width:50%;background:repeating-linear-gradient(90deg,#150808 0,#2b1212 16px,#0e0505 32px);box-shadow:inset 0 0 80px rgba(0,0,0,.8)}
        .cv-left{left:0;animation:cvLeft 1.3s cubic-bezier(.7,0,.2,1) 2.1s forwards}
        .cv-right{right:0;animation:cvRight 1.3s cubic-bezier(.7,0,.2,1) 2.1s forwards}
        @keyframes cvLeft{to{transform:translateX(-102%)}}
        @keyframes cvRight{to{transform:translateX(102%)}}
        .cv-top{position:absolute;inset:0 0 auto 0;height:14%;background:linear-gradient(#000,transparent);}
        .cv-spot{position:absolute;inset:0;background:radial-gradient(ellipse 45% 55% at 50% 50%,rgba(234,179,8,.22),transparent 70%);animation:cvSpot 2s ease-out .2s both}
        @keyframes cvSpot{from{opacity:0}to{opacity:1}}
        .cv-logo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;animation:cvRise .9s ease-out .3s both,cvLogoOut .5s ease-in 2s forwards}
        @keyframes cvRise{from{opacity:0;transform:translateY(18px) scale(.95)}to{opacity:1;transform:none}}
        @keyframes cvLogoOut{to{opacity:0;transform:scale(1.08)}}
        .cv-shine{background:linear-gradient(110deg,#92400e 20%,#fde68a 40%,#EAB308 50%,#fde68a 60%,#92400e 80%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:cvShine 1.6s ease-in-out .7s both}
        @keyframes cvShine{from{background-position:150% 0}to{background-position:-50% 0}}
        .cv-tag{opacity:0;animation:cvFade .8s ease-out 1.2s forwards}
        @keyframes cvFade{to{opacity:1}}
      `}</style>
      <div className="cv-panel cv-left" />
      <div className="cv-panel cv-right" />
      <div className="cv-top" />
      <div className="cv-spot" />
      <div className="cv-logo">
        <Clapperboard size={56} className="text-gold drop-shadow-[0_0_22px_rgba(234,179,8,.6)]" />
        <div className="cv-shine text-5xl font-extrabold tracking-tight sm:text-8xl">CineVault</div>
        <p className="cv-tag px-6 text-center text-[10px] tracking-[0.3em] text-amber-100/70 sm:text-sm">YOUR CINEMA. YOUR COLLECTION. YOUR UNIVERSE.</p>
      </div>
      <button onClick={close} className="absolute bottom-6 right-6 z-10 rounded-full border border-white/20 bg-black/40 px-4 py-1.5 text-xs text-white/70 transition hover:border-gold hover:text-gold">Skip</button>
    </div>
  )
}
