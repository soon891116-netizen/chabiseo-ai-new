export default function EvFlatbedTowWarningCard() {
  return (
    <aside className="ev-flatbed-tow-warning" role="note" aria-label="전기차 전용 견인 주의사항">
      <p className="ev-flatbed-tow-warning-title">⚠️ 전기차 전용 견인 주의사항</p>
      <p className="ev-flatbed-tow-warning-body">
        <strong>
          전기차는 반드시 바퀴가 모두 지면에서 뜨는 &apos;풀 플랫 베드(어부바 견인)&apos;를 이용해야 합니다.
        </strong>
      </p>
      <p className="ev-flatbed-tow-warning-sub">
        일반 견인차(앞바퀴만 들어 올림)는 모터·배터리 손상으로 수백만 원의 추가 고장을 일으킬 수 있어요.
      </p>
    </aside>
  )
}
