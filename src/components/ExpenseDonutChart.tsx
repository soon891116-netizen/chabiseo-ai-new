import type { CSSProperties } from 'react'
import type { MonthExpenseStats } from '../utils/expenses'
import { EXPENSE_CATEGORY_EMOJI, EXPENSE_CATEGORY_LABELS, getCategoryPercentages } from '../utils/expenses'

interface ExpenseDonutChartProps {
  stats: MonthExpenseStats
}

export default function ExpenseDonutChart({ stats }: ExpenseDonutChartProps) {
  const percentages = getCategoryPercentages(stats)

  const fuelEnd = stats.total > 0 ? (stats.fuel / stats.total) * 100 : 0
  const maintEnd = stats.total > 0 ? fuelEnd + (stats.maintenance / stats.total) * 100 : 0

  const ringStyle = {
    '--donut-fuel-end': `${fuelEnd}%`,
    '--donut-maint-end': `${maintEnd}%`,
  } as CSSProperties

  return (
    <div className="expense-donut-wrap" aria-hidden="true">
      <div
        className={`expense-donut-ring ${stats.total <= 0 ? 'empty' : ''}`}
        style={ringStyle}
      >
        <div className="expense-donut-hole">
          <span className="expense-donut-center-label">비율</span>
        </div>
      </div>
      <ul className="expense-donut-legend">
        <li>
          <span className="expense-legend-dot fuel" />
          <span>
            {EXPENSE_CATEGORY_EMOJI.fuel} {EXPENSE_CATEGORY_LABELS.fuel}
          </span>
          <strong>{percentages.fuel}%</strong>
        </li>
        <li>
          <span className="expense-legend-dot maintenance" />
          <span>
            {EXPENSE_CATEGORY_EMOJI.maintenance} {EXPENSE_CATEGORY_LABELS.maintenance}
          </span>
          <strong>{percentages.maintenance}%</strong>
        </li>
        <li>
          <span className="expense-legend-dot parking" />
          <span>
            {EXPENSE_CATEGORY_EMOJI.parking} {EXPENSE_CATEGORY_LABELS.parking}
          </span>
          <strong>{percentages.parking}%</strong>
        </li>
      </ul>
    </div>
  )
}
