import type { DangerLevel } from '../types'

export interface WarningLightVisual {
  id: string
  dashboardShape: string
  dashboardColor: string
  symbolHint: string
}

export const WARNING_LIGHT_VISUALS: Record<string, WarningLightVisual> = {
  engine: {
    id: 'engine',
    dashboardShape: 'engine',
    dashboardColor: '#ff6b6b',
    symbolHint: '빨간/주황 엔진 실루엣',
  },
  oil: {
    id: 'oil',
    dashboardShape: 'oil-can',
    dashboardColor: '#d63031',
    symbolHint: '빨간 오일통(알람) 모양',
  },
  battery: {
    id: 'battery',
    dashboardShape: 'battery',
    dashboardColor: '#f5a623',
    symbolHint: '빨간/주황 배터리 (+/-)',
  },
  brake: {
    id: 'brake',
    dashboardShape: 'brake',
    dashboardColor: '#d63031',
    symbolHint: '빨간 원 안 느낌표 (!)',
  },
  tire: {
    id: 'tire',
    dashboardShape: 'tire',
    dashboardColor: '#f5a623',
    symbolHint: '노란/U자 타이어 단면',
  },
  coolant: {
    id: 'coolant',
    dashboardShape: 'thermo',
    dashboardColor: '#ff6b6b',
    symbolHint: '빨간/주황 온도계 모양',
  },
  abs: {
    id: 'abs',
    dashboardShape: 'abs',
    dashboardColor: '#f5a623',
    symbolHint: '노란 ABS 글자 원',
  },
  airbag: {
    id: 'airbag',
    dashboardShape: 'airbag',
    dashboardColor: '#ff6b6b',
    symbolHint: '빨간 사람+에어백 모양',
  },
  check: {
    id: 'check',
    dashboardShape: 'check',
    dashboardColor: '#f5a623',
    symbolHint: '노란/주황 엔진(Check) 모양',
  },
  fuel: {
    id: 'fuel',
    dashboardShape: 'fuel',
    dashboardColor: '#f5a623',
    symbolHint: '노란 주유기/펌프 모양',
  },
}

export const LIGHT_SHOP_SPECIALTIES: Record<string, string[]> = {
  engine: ['진단', '종합정비', '엔진오일'],
  oil: ['엔진오일', '경정비', '진단'],
  battery: ['배터리', '종합정비', '경정비'],
  brake: ['브레이크', '하체', '진단'],
  tire: ['타이어', '휠', '얼라인먼트'],
  coolant: ['종합정비', '진단', '경정비'],
  abs: ['브레이크', '하체', '진단'],
  airbag: ['종합정비', '진단'],
  check: ['진단', '종합정비'],
  fuel: ['경정비', '엔진오일'],
}

export const DEFAULT_INSPECTION_COSTS: Record<
  string,
  { inspection: string; repair: string; danger: DangerLevel }
> = {
  engine: { inspection: '3~8만 원', repair: '15~80만 원', danger: 'high' },
  oil: { inspection: '1~3만 원', repair: '5~25만 원', danger: 'critical' },
  battery: { inspection: '무료~2만 원', repair: '8~35만 원', danger: 'medium' },
  brake: { inspection: '2~5만 원', repair: '10~50만 원', danger: 'critical' },
  tire: { inspection: '무료~1만 원', repair: '5~20만 원', danger: 'medium' },
  coolant: { inspection: '2~5만 원', repair: '10~40만 원', danger: 'high' },
  abs: { inspection: '5~10만 원', repair: '20~60만 원', danger: 'medium' },
  airbag: { inspection: '5~15만 원', repair: '30~100만 원', danger: 'high' },
  check: { inspection: '3~8만 원', repair: '10~60만 원', danger: 'medium' },
  fuel: { inspection: '-', repair: '주유 비용', danger: 'low' },
}
