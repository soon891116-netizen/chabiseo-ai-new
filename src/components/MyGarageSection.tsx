import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { MyGarageCar } from '../types'
import GarageCarRegisterSheet from './GarageCarRegisterSheet'
import VehicleRecordEmpty from './VehicleRecordEmpty'
import type { GarageCarRegistrationInput } from '../utils/garageCars'
import { formatMileage } from '../utils/formatNumber'

interface MyGarageSectionProps {
  myCars: MyGarageCar[]
  selectedCarId: string
  deletedGarageCarIds?: string[]
  garageListRevision?: number
  onAddCar: (input: GarageCarRegistrationInput) => void
  onUpdateCar: (carId: string, input: GarageCarRegistrationInput) => void
  onSelectCar: (carId: string) => void
  onDeleteCar: (carId: string) => void
}

export default function MyGarageSection({
  myCars,
  selectedCarId,
  deletedGarageCarIds = [],
  garageListRevision = 0,
  onAddCar,
  onUpdateCar,
  onSelectCar,
  onDeleteCar,
}: MyGarageSectionProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetMode, setSheetMode] = useState<'create' | 'edit'>('create')
  const [editingCar, setEditingCar] = useState<MyGarageCar | null>(null)

  const openCreateSheet = () => {
    setSheetMode('create')
    setEditingCar(null)
    setSheetOpen(true)
  }

  const openEditSheet = (car: MyGarageCar) => {
    setSheetMode('edit')
    setEditingCar(car)
    setSheetOpen(true)
  }

  const handleCloseSheet = () => {
    setSheetOpen(false)
    setEditingCar(null)
  }

  const handleSubmit = (input: GarageCarRegistrationInput, carId?: string) => {
    if (carId) {
      onUpdateCar(carId, input)
      return
    }
    onAddCar(input)
  }

  const handleDeleteClick = (car: MyGarageCar, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    console.debug('[garage-delete] click', { carId: car.id, nickname: car.nickname })
    onDeleteCar(car.id)
  }

  return (
    <>
      <section className="my-garage-section card">
        <div className="my-garage-header">
          <h2>🚗 나의 차량 리스트</h2>
          <span className="my-garage-count muted">{myCars.length}대</span>
        </div>

        <div className="my-garage-list">
          {myCars.length === 0 ? (
            <VehicleRecordEmpty
              message="아직 등록된 차량이 없어요."
              hint="첫 차량을 등록해 보세요!"
              buttonLabel="+ 새 차량 등록하기"
              onAction={openCreateSheet}
            />
          ) : (
            <>
              {myCars.map((car) => {
            const isSelected = car.id === selectedCarId

            return (
              <div
                key={car.id}
                className={`my-garage-card ${isSelected ? 'is-selected' : ''}`}
              >
                {!isSelected && (
                  <button
                    type="button"
                    className="my-garage-delete-btn"
                    aria-label={`${car.nickname} 삭제`}
                    onClick={(event) => handleDeleteClick(car, event)}
                  >
                    <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  className="my-garage-card-body"
                  onClick={() => {
                    onSelectCar(car.id)
                    openEditSheet(car)
                  }}
                >
                  <div className="my-garage-card-top">
                    <strong>{car.nickname}</strong>
                    {isSelected && <span className="my-garage-selected-badge">홈 선택 중</span>}
                  </div>
                  <p className="my-garage-card-plate muted">{car.plateNumber}</p>
                  <div className="my-garage-card-meta">
                    <span>{formatMileage(car.currentMileage)}</span>
                    {car.isUsedCar && <span className="my-garage-used-tag">중고 인수</span>}
                  </div>
                  {car.insuranceCompany ? (
                    <p className="my-garage-card-insurance muted">{car.insuranceCompany}</p>
                  ) : (
                    <p className="my-garage-card-insurance empty muted">보험 정보 미등록</p>
                  )}
                </button>
              </div>
            )
          })}

              <button type="button" className="my-garage-add-btn" onClick={openCreateSheet}>
                <span className="my-garage-add-icon" aria-hidden="true">
                  +
                </span>
                <span className="my-garage-add-label">새 차량 등록하기</span>
              </button>
            </>
          )}
        </div>
      </section>

      <GarageCarRegisterSheet
        key={`garage-sheet-${garageListRevision}-${sheetMode}`}
        open={sheetOpen}
        mode={sheetMode}
        editingCar={editingCar}
        activeCars={myCars}
        deletedCarIds={deletedGarageCarIds}
        listRevision={garageListRevision}
        onClose={handleCloseSheet}
        onSubmit={handleSubmit}
      />
    </>
  )
}
