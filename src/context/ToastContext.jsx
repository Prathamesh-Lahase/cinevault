import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { CheckCircle2, Info } from 'lucide-react'

const Ctx = createContext(() => {})
export const useToast = () => useContext(Ctx)

export function ToastProvider({ children }) {
  const [list, setList] = useState([])
  const id = useRef(0)
  const toast = useCallback((message, type = 'success') => {
    const n = ++id.current
    setList((l) => [...l.slice(-2), { n, message, type }])
    setTimeout(() => setList((l) => l.filter((t) => t.n !== n)), 2600)
  }, [])
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex flex-col items-center gap-2 px-4">
        <style>{'@keyframes cvToast{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}'}</style>
        {list.map((t) => (
          <div key={t.n} role="status" style={{ animation: 'cvToast .25s ease-out' }} className="glass pointer-events-auto flex items-center gap-2 rounded-full bg-card/95 px-4 py-2.5 text-sm shadow-xl">
            {t.type === 'error' ? <Info size={16} className="text-red-400" /> : <CheckCircle2 size={16} className="text-gold" />}{t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
