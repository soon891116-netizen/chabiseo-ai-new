import { useEffect, useId, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import type { MyGarageCar } from '../types'
import { getGarageCarLabel } from '../utils/garageCars'

interface HomeCarSelectorProps {
  myCars: MyGarageCar[]
  selectedCarId: string
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onSelectCar: (carId: string) => void
}

export default function HomeCarSelector({
  myCars,
  selectedCarId,
  isOpen,
  onToggle,
  onClose,
  onSelectCar,
}: HomeCarSelectorProps) {
  const listboxId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const selectedCar = myCars.find((car) => car.id === selectedCarId) ?? myCars[0]
  const selectedLabel = selectedCar ? getGarageCarLabel(selectedCar) : '차량 선택'

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen, onClose])

  return (
    <div className="home-car-selector" ref={rootRef}>
      <button
        type="button"
        className={`home-car-selector-badge ${isOpen ? 'is-open' : ''}`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={`차량 선택, 현재 ${selectedLabel}`}
      >
        <span className="home-car-selector-label">{selectedLabel}</span>
        <ChevronDown
          className="home-car-selector-chevron"
          size={14}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      <ul
        id={listboxId}
        className={`home-car-selector-menu ${isOpen ? 'is-open' : ''}`}
        role="listbox"
        aria-label="보유 차량 목록"
        hidden={!isOpen}
      >
        {myCars.map((car) => {
          const label = getGarageCarLabel(car)

          return (
            <li key={car.id} role="option" aria-selected={car.id === selectedCarId}>
              <button
                type="button"
                className={`home-car-selector-option ${car.id === selectedCarId ? 'is-selected' : ''}`}
                onClick={() => onSelectCar(car.id)}
              >
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
