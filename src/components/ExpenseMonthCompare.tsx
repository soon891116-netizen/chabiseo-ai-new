import type { MonthComparisonResult } from '../utils/expenses'
import { formatCurrency } from '../utils/expenses'

interface ExpenseMonthCompareProps {
  comparison: MonthComparisonResult
}

export default function ExpenseMonthCompare({ comparison }: ExpenseMonthCompareProps) {
  const maxTotal = Math.max(comparison.currentTotal, comparison.previousTotal, 1)
  const previousWidth = (comparison.previousTotal / maxTotal) * 100
  const currentWidth = (comparison.currentTotal / maxTotal) * 100

  return (
    <section className="expense-month-compare" aria-label="지난달 대비 지출 비교">
      <p className={`expense-compare-message ${comparison.type}`}>{comparison.message}</p>

      <div className="expense-compare-bars">
        <div className="expense-compare-row">
          <div className="expense-compare-row-head">
            <span className="expense-compare-label">{comparison.previousLabel}</span>
            <span className="expense-compare-amount muted small">
              {formatCurrency(comparison.previousTotal)}
            </span>
          </div>
          <div className="expense-compare-track">
            <span
              className="expense-compare-fill previous"
              style={{ width: `${previousWidth}%` }}
            />
          </div>
        </div>

        <div className="expense-compare-row">
          <div className="expense-compare-row-head">
            <span className="expense-compare-label current">{comparison.currentLabel}</span>
            <span className="expense-compare-amount">
              {formatCurrency(comparison.currentTotal)}
            </span>
          </div>
          <div className="expense-compare-track">
            <span
              className={`expense-compare-fill current ${comparison.type}`}
              style={{ width: `${currentWidth}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
