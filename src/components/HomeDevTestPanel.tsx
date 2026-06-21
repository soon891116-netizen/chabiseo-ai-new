interface HomeDevTestPanelProps {
  coldWaveTestActive: boolean
  onToggleColdWaveTest: () => void
}

export default function HomeDevTestPanel({
  coldWaveTestActive,
  onToggleColdWaveTest,
}: HomeDevTestPanelProps) {
  return (
    <div className="home-dev-test-panel">
      <button
        className="home-dev-test-toggle"
        type="button"
        onClick={onToggleColdWaveTest}
        aria-pressed={coldWaveTestActive}
      >
        한파 테스트 {coldWaveTestActive ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}
