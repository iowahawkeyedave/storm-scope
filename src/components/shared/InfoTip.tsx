import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  id: string
  label: string
  children: ReactNode
}

// An (i) button with a popup that opens on hover, keyboard focus or tap.
// Place it inside a `relative` element: the popup spans that element's width.
export function InfoTip({ id, label, children }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    // Touch screens have no mouse to move away, so a tap elsewhere closes it.
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <span
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`About ${label}`}
        aria-expanded={open}
        aria-describedby={id}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-current align-top text-xs font-semibold italic opacity-70 hover:opacity-100"
      >
        i
      </button>
      <span hidden={!open} className="absolute inset-x-0 top-full z-10 pt-1">
        <span
          id={id}
          className="block max-w-sm rounded-md border border-slate-300 bg-white p-3 text-left text-xs font-normal text-slate-700 shadow-lg dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        >
          {children}
        </span>
      </span>
    </span>
  )
}
