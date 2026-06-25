import { PROGRAM_TYPES } from './constants'

const MS_PER_DAY = 86400000

export function getProgramAlerts(program) {
  const alerts = []
  const typeDef = PROGRAM_TYPES[program.type]
  if (!typeDef) return alerts

  const today = new Date()
  const programDate = program.programDate ? new Date(program.programDate) : null

  // D-7 기안 룰
  if (typeDef.proposalDeadlineDaysBefore && programDate) {
    const proposalDone = program.checkpoints?.proposal_submitted
    const daysUntil = Math.ceil((programDate - today) / MS_PER_DAY)
    if (!proposalDone) {
      if (daysUntil < 0) {
        alerts.push({ level: 'danger', msg: `후기안 위험! 기안 미제출 (프로그램 ${Math.abs(daysUntil)}일 경과)` })
      } else if (daysUntil < 7) {
        alerts.push({ level: 'danger', msg: `기안 미제출 — D-${daysUntil}, 7일 전 마감 임박!` })
      } else if (daysUntil < 14) {
        alerts.push({ level: 'warning', msg: `기안 제출 필요 — D-${daysUntil} (마감: D-7)` })
      }
    }
  }

  // D+2 결과보고 룰
  if (typeDef.resultReportDeadlineDaysAfter && programDate) {
    const reportDone = program.checkpoints?.result_report
    const daysSince = Math.floor((today - programDate) / MS_PER_DAY)
    if (!reportDone && daysSince > 0) {
      if (daysSince > typeDef.resultReportDeadlineDaysAfter) {
        alerts.push({ level: 'danger', msg: `결과보고 미제출 (종료 ${daysSince}일 경과 — D+2 초과!)` })
      } else if (daysSince > 0) {
        alerts.push({ level: 'warning', msg: `결과보고 마감 D+${typeDef.resultReportDeadlineDaysAfter - daysSince} — 빠른 제출 필요` })
      }
    }
  }

  return alerts
}

export function isProgramOverdue(program) {
  const alerts = getProgramAlerts(program)
  if (alerts.some(a => a.level === 'danger')) return true
  const typeDef = PROGRAM_TYPES[program.type]
  if (!typeDef) return false
  const today = new Date()
  const allDone = typeDef.checkpoints.every(cp => !!(program.checkpoints || {})[cp.key])
  return !allDone && program.dueDate && new Date(program.dueDate) < today
}

export function isProgramComplete(program) {
  const typeDef = PROGRAM_TYPES[program.type]
  if (!typeDef) return false
  return typeDef.checkpoints.every(cp => !!(program.checkpoints || {})[cp.key])
}
