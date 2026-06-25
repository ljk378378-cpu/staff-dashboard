import { useState } from 'react'
import { PROGRAM_TYPES } from '../lib/constants'
import { updateCheckpoint, updateMonitoring, deleteProgram } from '../lib/storage'
import { getProgramAlerts, isProgramComplete } from '../lib/alerts'

function CheckDot({ done, danger }) {
  const bg = done ? '#10B981' : danger ? '#EF4444' : '#E5E7EB'
  return (
    <div style={{ width: 20, height: 20, borderRadius: '50%', background: bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {done && <span style={{ color: '#fff', fontSize: 11 }}>✓</span>}
      {!done && danger && <span style={{ color: '#fff', fontSize: 10 }}>!</span>}
    </div>
  )
}

export default function ProgramRow({ program, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [monitoring, setMonitoring] = useState(program.monitoring || {})
  const [editingField, setEditingField] = useState(null)

  const typeDef = PROGRAM_TYPES[program.type]
  if (!typeDef) return null

  const checkpoints = program.checkpoints || {}
  const alerts = getProgramAlerts(program)
  const allDone = isProgramComplete(program)
  const doneCnt = typeDef.checkpoints.filter(cp => !!checkpoints[cp.key]).length
  const progress = Math.round((doneCnt / typeDef.checkpoints.length) * 100)
  const hasDanger = alerts.some(a => a.level === 'danger')

  const borderColor = allDone ? '#10B981' : hasDanger ? '#EF4444' : typeDef.color

  const handleToggle = (key) => {
    const updated = updateCheckpoint(program.id, key, !checkpoints[key])
    onUpdate(updated)
  }

  const handleDelete = () => {
    if (!window.confirm(`'${program.title}' 업무를 삭제하시겠습니까?`)) return
    deleteProgram(program.id)
    onDelete(program.id)
  }

  const handleMonitoringSave = (field, value) => {
    const newMon = { ...monitoring, [field]: value }
    setMonitoring(newMon)
    const updated = updateMonitoring(program.id, newMon)
    onUpdate(updated)
    setEditingField(null)
  }

  const handleBoolToggle = (field) => {
    const newMon = { ...monitoring, [field]: !monitoring[field] }
    setMonitoring(newMon)
    updateMonitoring(program.id, newMon)
    onUpdate({ ...program, monitoring: newMon })
  }

  return (
    <div style={{ ...styles.row, borderLeft: `4px solid ${borderColor}`, background: hasDanger && !allDone ? '#FFFBFB' : '#fff' }}>
      {/* 경보 배너 */}
      {alerts.map((a, i) => (
        <div key={i} style={{ ...styles.alertBanner, background: a.level === 'danger' ? '#FEF2F2' : '#FFFBEB', color: a.level === 'danger' ? '#DC2626' : '#92400E', borderColor: a.level === 'danger' ? '#FECACA' : '#FDE68A' }}>
          {a.level === 'danger' ? '🚨' : '⚠️'} {a.msg}
        </div>
      ))}

      {/* 헤더 */}
      <div style={styles.header}>
        <div style={styles.meta}>
          <span style={{ ...styles.badge, background: typeDef.color }}>{typeDef.label}</span>
          <span style={styles.team}>{program.staffTeam}</span>
          <span style={styles.staffName}>{program.staffName}</span>
          {program.programDate && (
            <span style={styles.dateChip}>📅 {program.programDate}</span>
          )}
          {program.dueDate && !program.programDate && (
            <span style={styles.dateChip}>마감 {program.dueDate}</span>
          )}
        </div>
        <div style={styles.headerRight}>
          <span style={{ ...styles.progressText, color: allDone ? '#10B981' : hasDanger ? '#EF4444' : '#374151' }}>
            {doneCnt}/{typeDef.checkpoints.length}
          </span>
          <button style={styles.expandBtn} onClick={() => setExpanded(!expanded)}>
            {expanded ? '접기 ▲' : '상세 ▼'}
          </button>
          <button style={styles.deleteBtn} onClick={handleDelete}>삭제</button>
        </div>
      </div>

      {/* 제목 */}
      <div style={styles.titleRow}>
        <span style={styles.title}>{program.title}</span>
        {allDone && <span style={styles.completeBadge}>완료</span>}
      </div>

      {/* 진행바 */}
      <div style={styles.progressBar}>
        <div style={{ ...styles.progressFill, width: `${progress}%`, background: allDone ? '#10B981' : typeDef.color }} />
      </div>

      {/* 체크포인트 버튼 */}
      <div style={styles.checkpoints}>
        {typeDef.checkpoints.map((cp) => {
          const done = !!checkpoints[cp.key]
          const isDangerCp = !done && alerts.some(a => a.level === 'danger' && (
            (cp.rule === 'D-7' && a.msg.includes('기안')) ||
            (cp.rule === 'D+2' && a.msg.includes('결과보고'))
          ))
          return (
            <button
              key={cp.key}
              style={{
                ...styles.cpBtn,
                background: done ? '#F0FDF4' : isDangerCp ? '#FEF2F2' : '#F9FAFB',
                borderColor: done ? '#10B981' : isDangerCp ? '#EF4444' : '#E5E7EB',
              }}
              onClick={() => handleToggle(cp.key)}
              title={checkpoints[cp.key] ? `완료: ${checkpoints[cp.key].slice(0, 10)}` : '클릭 → 완료 처리'}
            >
              <CheckDot done={done} danger={isDangerCp} />
              <span style={{ fontSize: 12, color: done ? '#059669' : isDangerCp ? '#DC2626' : '#6B7280' }}>
                {cp.label}
                {cp.rule && <span style={{ fontSize: 10, marginLeft: 3, opacity: 0.7 }}>({cp.rule})</span>}
              </span>
            </button>
          )
        })}
      </div>

      {/* 모니터링 확장 섹션 */}
      {expanded && (
        <div style={styles.monitoringSection}>
          <div style={styles.monitoringTitle}>📋 진행 모니터링 / 과장 피드백</div>

          <MonitoringField
            label="참여자 현황"
            value={monitoring.participantStatus || ''}
            field="participantStatus"
            editing={editingField === 'participantStatus'}
            onEdit={() => setEditingField('participantStatus')}
            onSave={(v) => handleMonitoringSave('participantStatus', v)}
            placeholder="예: 모집 완료 12명 / 대기자 3명"
          />

          <MonitoringField
            label="특이사항 / 유의점"
            value={monitoring.specialNotes || ''}
            field="specialNotes"
            editing={editingField === 'specialNotes'}
            onEdit={() => setEditingField('specialNotes')}
            onSave={(v) => handleMonitoringSave('specialNotes', v)}
            placeholder="프로그램 진행 중 특이사항, 유의해야 할 점"
          />

          <MonitoringField
            label="과장 피드백"
            value={monitoring.managerFeedback || ''}
            field="managerFeedback"
            editing={editingField === 'managerFeedback'}
            onEdit={() => setEditingField('managerFeedback')}
            onSave={(v) => handleMonitoringSave('managerFeedback', v)}
            placeholder="과장이 전달한 피드백 내용 기록"
          />

          <div style={styles.checkRow}>
            <span style={styles.checkRowLabel}>피드백 이행 여부</span>
            <button
              style={{ ...styles.toggleBtn, background: monitoring.feedbackImplemented ? '#D1FAE5' : '#F3F4F6', color: monitoring.feedbackImplemented ? '#065F46' : '#6B7280', borderColor: monitoring.feedbackImplemented ? '#6EE7B7' : '#E5E7EB' }}
              onClick={() => handleBoolToggle('feedbackImplemented')}
            >
              {monitoring.feedbackImplemented ? '✓ 이행 완료' : '미이행'}
            </button>
          </div>

          {/* 홈페이지/SNS 섹션 */}
          <div style={styles.divider} />
          <MonitoringField
            label="홈페이지/SNS 업로드 → 과장 확인 내용"
            value={monitoring.homepageSnsFeedbackNote || ''}
            field="homepageSnsFeedbackNote"
            editing={editingField === 'homepageSnsFeedbackNote'}
            onEdit={() => setEditingField('homepageSnsFeedbackNote')}
            onSave={(v) => handleMonitoringSave('homepageSnsFeedbackNote', v)}
            placeholder="업로드 내용 제출 후 과장 피드백 기록"
          />

          <div style={styles.checkRow}>
            <span style={styles.checkRowLabel}>홈페이지/SNS 과장 확인 완료</span>
            <button
              style={{ ...styles.toggleBtn, background: monitoring.homepageSnsFeedbackDone ? '#D1FAE5' : '#F3F4F6', color: monitoring.homepageSnsFeedbackDone ? '#065F46' : '#6B7280', borderColor: monitoring.homepageSnsFeedbackDone ? '#6EE7B7' : '#E5E7EB' }}
              onClick={() => handleBoolToggle('homepageSnsFeedbackDone')}
            >
              {monitoring.homepageSnsFeedbackDone ? '✓ 확인 완료' : '미확인'}
            </button>
          </div>
        </div>
      )}

      {/* 메모 */}
      {program.memo && <div style={styles.memo}>📎 {program.memo}</div>}
    </div>
  )
}

function MonitoringField({ label, value, field, editing, onEdit, onSave, placeholder }) {
  const [draft, setDraft] = useState(value)

  if (editing) {
    return (
      <div style={styles.mField}>
        <label style={styles.mLabel}>{label}</label>
        <textarea
          style={styles.mTextarea}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={placeholder}
          autoFocus
          rows={3}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <button style={styles.saveBtn} onClick={() => onSave(draft)}>저장</button>
          <button style={styles.cancelMiniBtn} onClick={() => { setDraft(value); onSave(value) }}>취소</button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.mField} onClick={onEdit}>
      <div style={styles.mFieldHeader}>
        <label style={styles.mLabel}>{label}</label>
        <span style={styles.editHint}>클릭해서 편집</span>
      </div>
      <div style={{ ...styles.mValue, color: value ? '#111' : '#9CA3AF' }}>
        {value || placeholder}
      </div>
    </div>
  )
}

const styles = {
  row: {
    borderRadius: 10, padding: '16px 20px', marginBottom: 12,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  alertBanner: {
    padding: '7px 12px', borderRadius: 6, border: '1px solid', fontSize: 12,
    fontWeight: 600, marginBottom: 10,
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  meta: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { padding: '2px 10px', borderRadius: 99, color: '#fff', fontSize: 11, fontWeight: 600 },
  team: { fontSize: 12, color: '#6B7280' },
  staffName: { fontSize: 13, fontWeight: 700, color: '#111' },
  dateChip: { fontSize: 11, color: '#6B7280', background: '#F3F4F6', padding: '2px 8px', borderRadius: 99 },
  headerRight: { display: 'flex', alignItems: 'center', gap: 8 },
  progressText: { fontSize: 12, fontWeight: 600 },
  expandBtn: {
    padding: '3px 10px', border: '1px solid #D1D5DB', borderRadius: 6,
    background: '#F9FAFB', fontSize: 11, cursor: 'pointer', color: '#374151',
  },
  deleteBtn: {
    padding: '3px 10px', border: '1px solid #E5E7EB', borderRadius: 6,
    background: '#fff', color: '#9CA3AF', fontSize: 11, cursor: 'pointer',
  },
  titleRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  title: { fontSize: 15, fontWeight: 600, color: '#111' },
  completeBadge: { padding: '2px 10px', borderRadius: 99, background: '#D1FAE5', color: '#065F46', fontSize: 11, fontWeight: 600 },
  progressBar: { height: 4, background: '#F3F4F6', borderRadius: 2, marginBottom: 12 },
  progressFill: { height: '100%', borderRadius: 2, transition: 'width 0.3s' },
  checkpoints: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  cpBtn: {
    display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
    border: '1px solid', borderRadius: 20, cursor: 'pointer',
    background: 'none', fontFamily: 'inherit',
  },
  monitoringSection: {
    marginTop: 16, paddingTop: 16, borderTop: '1px solid #F3F4F6',
  },
  monitoringTitle: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 12 },
  mField: {
    marginBottom: 12, padding: '10px 12px', background: '#F9FAFB',
    borderRadius: 8, cursor: 'pointer', border: '1px solid #F3F4F6',
  },
  mFieldHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mLabel: { fontSize: 11, fontWeight: 600, color: '#6B7280', display: 'block', cursor: 'pointer' },
  editHint: { fontSize: 10, color: '#9CA3AF' },
  mValue: { fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-wrap' },
  mTextarea: {
    width: '100%', padding: '8px 10px', border: '1px solid #D1D5DB',
    borderRadius: 6, fontSize: 13, resize: 'vertical', fontFamily: 'inherit',
    boxSizing: 'border-box', outline: 'none',
  },
  saveBtn: {
    padding: '5px 16px', border: 'none', borderRadius: 6,
    background: '#2563EB', color: '#fff', fontSize: 12, cursor: 'pointer',
  },
  cancelMiniBtn: {
    padding: '5px 12px', border: '1px solid #E5E7EB', borderRadius: 6,
    background: '#fff', fontSize: 12, cursor: 'pointer',
  },
  checkRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 },
  checkRowLabel: { fontSize: 12, fontWeight: 600, color: '#374151', minWidth: 160 },
  toggleBtn: {
    padding: '5px 14px', border: '1px solid', borderRadius: 20,
    fontSize: 12, cursor: 'pointer', fontWeight: 600,
  },
  divider: { height: 1, background: '#E5E7EB', margin: '12px 0' },
  memo: { marginTop: 12, fontSize: 12, color: '#6B7280', paddingTop: 10, borderTop: '1px solid #F3F4F6' },
}
