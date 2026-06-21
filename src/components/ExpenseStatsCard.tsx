import { useMemo } from 'react'
import type { ExpenseRecord } from '../types'
import ExpenseDonutChart from './ExpenseDonutChart'
import ExpenseMonthCompare from './ExpenseMonthCompare'
import {
  formatCurrency,
  getMonthComparison,
  getMonthExpenseStats,
  getYearExpenseStats,
  isCurrentMonth,
  type ExpenseStatsPeriod,
} from '../utils/expenses'

interface ExpenseStatsCardProps {
  expenses: ExpenseRecord[]
  viewYear: number
  viewMonth: number
  period: ExpenseStatsPeriod
  onPeriodChange: (period: ExpenseStatsPeriod) => void
}

export default function ExpenseStatsCard({
  expenses,
  viewYear,
  viewMonth,
  period,
  onPeriodChange,
}: ExpenseStatsCardProps) {

  const monthStats = useMemo(
    () => getMonthExpenseStats(expenses, viewYear, viewMonth),
    [expenses, viewYear, viewMonth],
  )

  const yearStats = useMemo(() => getYearExpenseStats(expenses, viewYear), [expenses, viewYear])

  const monthComparison = useMemo(
    () => getMonthComparison(expenses, viewYear, viewMonth),
    [expenses, viewYear, viewMonth],
  )

  const activeStats = period === 'month' ? monthStats : yearStats

  const title =
    period === 'month'
      ? isCurrentMonth(viewYear, viewMonth)
        ? '이번 달 총 지출'
        : `${viewMonth + 1}월 총 지출`
      : `${viewYear}년 총 지출`

  const subtitle =
    period === 'month'
      ? `${viewYear}년 ${viewMonth + 1}월 · 총 ${monthStats.count}건`
      : `${viewYear}년 · 총 ${yearStats.count}건`

  return (
    <section className="card expense-stats-card">
      <div className="expense-stats-header">
        <h3>💰 소비 통계</h3>
        <div className="expense-stats-toggle" role="tablist" aria-label="소비 통계 기간">
          <button
            type="button"
            role="tab"
            aria-selected={period === 'month'}
            className={`expense-stats-toggle-btn ${period === 'month' ? 'active' : ''}`}
            onClick={() => onPeriodChange('month')}
          >
            이번 달
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={period === 'year'}
            className={`expense-stats-toggle-btn ${period === 'year' ? 'active' : ''}`}
            onClick={() => onPeriodChange('year')}
          >
            올해
          </button>
        </div>
      </div>

      <div className="expense-stats-panel">
        <p className="expense-stats-label">{title}</p>
        <p key={`${period}-total`} className="expense-stats-total font-numeric">
          {formatCurrency(activeStats.total)}
        </p>
        <p key={`${period}-sub`} className="muted small expense-stats-subtitle">
          {subtitle}
        </p>

        <ExpenseDonutChart stats={activeStats} />

        {period === 'month' && <ExpenseMonthCompare comparison={monthComparison} />}

        <div className="expense-stats-breakdown">
          <div className="expense-stat-item">
            <span className="expense-stat-emoji" aria-hidden="true">
              ⛽
            </span>
            <div>
              <span className="expense-stat-label">주유</span>
              <strong>{formatCurrency(activeStats.fuel)}</strong>
            </div>
          </div>
          <div className="expense-stat-item">
            <span className="expense-stat-emoji" aria-hidden="true">
              🔧
            </span>
            <div>
              <span className="expense-stat-label">정비</span>
              <strong>{formatCurrency(activeStats.maintenance)}</strong>
            </div>
          </div>
          <div className="expense-stat-item">
            <span className="expense-stat-emoji" aria-hidden="true">
              🅿️
            </span>
            <div>
              <span className="expense-stat-label">주차</span>
              <strong>{formatCurrency(activeStats.parking)}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
