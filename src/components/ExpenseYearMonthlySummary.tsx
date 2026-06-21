import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { ExpenseRecord } from '../types'
import {
  EXPENSE_CATEGORY_EMOJI,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_CATEGORY_ORDER,
  formatApproxCategoryPercent,
  formatCurrency,
  getMonthExpenseStats,
  getYearMonthlySummaries,
  getYearMonthlySummaryTitle,
} from '../utils/expenses'

interface ExpenseYearMonthlySummaryProps {
  expenses: ExpenseRecord[]
  viewYear: number
}

function isExpandableMonth(total: number, count: number) {
  return total > 0 && count > 0
}

interface MonthSummaryRowProps {
  item: { month: number; total: number; count: number }
  viewYear: number
  isExpanded: boolean
  isExpandable: boolean
  onToggle: () => void
  children?: ReactNode
}

function MonthSummaryRow({
  item,
  viewYear,
  isExpanded,
  isExpandable,
  onToggle,
  children,
}: MonthSummaryRowProps) {
  const rowContent = (
    <>
      <div className="expense-monthly-summary-main">
        <strong className="expense-monthly-summary-label">{item.month + 1}월 지출</strong>
        {item.count > 0 ? (
          <span className="muted small expense-monthly-summary-count">{item.count}건</span>
        ) : (
          <span className="muted small expense-monthly-summary-count">0건</span>
        )}
      </div>
      <div className="expense-monthly-summary-end">
        <span
          className={`expense-monthly-summary-amount ${!isExpandable ? 'is-muted' : ''}`.trim()}
        >
          {formatCurrency(item.total)}
        </span>
        {isExpandable && (
          <ChevronDown
            className="expense-monthly-summary-chevron"
            size={16}
            strokeWidth={2}
            aria-hidden="true"
          />
        )}
      </div>
    </>
  )

  return (
    <li
      className={`expense-monthly-summary-group ${isExpanded ? 'is-expanded' : ''} ${!isExpandable ? 'is-disabled' : ''}`.trim()}
    >
      {isExpandable ? (
        <button
          type="button"
          className="expense-monthly-summary-trigger"
          onClick={onToggle}
          aria-expanded={isExpanded}
          aria-controls={`monthly-summary-${viewYear}-${item.month}`}
        >
          {rowContent}
        </button>
      ) : (
        <div className="expense-monthly-summary-trigger is-static" aria-disabled="true">
          {rowContent}
        </div>
      )}
      {children}
    </li>
  )
}

export default function ExpenseYearMonthlySummary({
  expenses,
  viewYear,
}: ExpenseYearMonthlySummaryProps) {
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null)

  const summaries = useMemo(
    () => getYearMonthlySummaries(expenses, viewYear),
    [expenses, viewYear],
  )

  const monthStatsMap = useMemo(() => {
    const map = new Map<number, ReturnType<typeof getMonthExpenseStats>>()
    for (const item of summaries) {
      map.set(item.month, getMonthExpenseStats(expenses, viewYear, item.month))
    }
    return map
  }, [expenses, viewYear, summaries])

  useEffect(() => {
    setExpandedMonth(null)
  }, [viewYear])

  const hasAnySpending = summaries.some((item) => item.total > 0)

  const toggleMonth = (month: number, total: number, count: number) => {
    if (!isExpandableMonth(total, count)) return
    setExpandedMonth((prev) => (prev === month ? null : month))
  }

  return (
    <section className="card expense-list-card">
      <div className="expense-list-header">
        <h3>{getYearMonthlySummaryTitle(viewYear)}</h3>
      </div>

      {!hasAnySpending ? (
        <div className="vehicle-record-empty vehicle-record-empty-subtle">
          <p className="vehicle-record-empty-title">{viewYear}년에 기록된 지출이 없어요.</p>
          <p className="muted small vehicle-record-empty-desc">위 버튼으로 지출을 남겨보세요!</p>
        </div>
      ) : (
        <ul className="expense-monthly-summary-list">
          {summaries.map((item) => {
            const isExpandable = isExpandableMonth(item.total, item.count)
            const isExpanded = isExpandable && expandedMonth === item.month
            const monthStats = monthStatsMap.get(item.month)
            const categories = EXPENSE_CATEGORY_ORDER.map((category) => ({
              category,
              amount: monthStats?.[category] ?? 0,
            }))

            return (
              <MonthSummaryRow
                key={item.month}
                item={item}
                viewYear={viewYear}
                isExpanded={isExpanded}
                isExpandable={isExpandable}
                onToggle={() => toggleMonth(item.month, item.total, item.count)}
              >
                {isExpanded && monthStats && (
                  <div className="expense-monthly-summary-breakdown-panel">
                    <ul
                      id={`monthly-summary-${viewYear}-${item.month}`}
                      className="expense-monthly-summary-breakdown"
                    >
                      {categories.map(({ category, amount }) => (
                        <li key={category} className="expense-monthly-summary-breakdown-item">
                          <span className="expense-monthly-summary-breakdown-label">
                            <span aria-hidden="true">{EXPENSE_CATEGORY_EMOJI[category]}</span>
                            {EXPENSE_CATEGORY_LABELS[category]}
                          </span>
                          <span className="expense-monthly-summary-breakdown-value">
                            {formatCurrency(amount)} (
                            {formatApproxCategoryPercent(amount, monthStats.total)})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </MonthSummaryRow>
            )
          })}
        </ul>
      )}
    </section>
  )
}
