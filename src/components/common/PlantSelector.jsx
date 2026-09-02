import { useState, useRef, useEffect } from 'react'
import { FiMapPin, FiChevronDown, FiCheck } from 'react-icons/fi'

const PLANTS = [
  { id: 'plant-4', name: 'Plant #4 — Detroit Assembly', status: 'Optimal', health: '98.4%', location: 'Michigan, USA' },
  { id: 'plant-2', name: 'Plant #2 — Austin Gigafactory', status: 'Optimal', health: '99.1%', location: 'Texas, USA' },
  { id: 'plant-7', name: 'Plant #7 — Munich Motor Hub', status: 'Warning', health: '91.2%', location: 'Munich, Germany' },
]

export default function PlantSelector() {
  const [selected, setSelected] = useState(PLANTS[0])
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-primary transition-all hover:border-border-light hover:bg-surface-light"
      >
        <FiMapPin className="text-accent-cyan shrink-0" size={14} />
        <span className="hidden md:inline-block max-w-[140px] truncate">{selected.name}</span>
        <span className="md:hidden font-mono">{selected.id.toUpperCase()}</span>
        <span className="hidden sm:inline-flex items-center gap-1 rounded bg-status-healthy/10 px-1.5 py-0.5 text-[10px] font-semibold text-status-healthy">
          {selected.health}
        </span>
        <FiChevronDown className={`text-ink-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} size={14} />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 z-50 w-72 rounded-xl border border-border bg-surface p-1.5 shadow-glow animate-fade-up">
          <div className="px-3 py-2 border-b border-border/60">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">Select Plant Location</p>
          </div>
          <div className="mt-1 space-y-1">
            {PLANTS.map((plant) => {
              const isSelected = plant.id === selected.id
              return (
                <button
                  key={plant.id}
                  onClick={() => {
                    setSelected(plant)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-accent-cyan/10 text-accent-cyan font-semibold'
                      : 'text-ink-secondary hover:bg-surface-light hover:text-ink-primary'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium">{plant.name}</p>
                    <p className="text-[10px] text-ink-muted">{plant.location}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-semibold ${
                        plant.status === 'Optimal'
                          ? 'bg-status-healthy/10 text-status-healthy'
                          : 'bg-status-warning/10 text-status-warning'
                      }`}
                    >
                      {plant.health}
                    </span>
                    {isSelected && <FiCheck size={14} className="text-accent-cyan" />}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
