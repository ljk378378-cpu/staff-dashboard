import { useState } from 'react'
import { STAFF, PROGRAM_TYPES, TEAMS } from '../lib/constants'
import { addProgram } from '../lib/storage'

export default function AddProgramModal({ onClose, onAdded }) {
  const [form, setForm] = useState({
    staffId: '',
    type: 'general_program',
    title: '',
    programDate: '',
    dueDate: '',
    memo: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const staff = STAFF.find(s => s.id === Number(form.staffId))
    const program = addProgram({
      staffId: Number(form.staffId),
      staffName: staff.name,
      staffTeam: staff.team,
      type: form.type,
      title: form.title,
      programDate: form.programDate,
      dueDate: form.dueDate,
      memo: form.memo,
    })
    onAdded(program)
    onClose()
  }

  const typeDef = PROGRAM_TYPES[form.type]
  const isGeneral = form.type === 'general_program'

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.title}>업무 등록</h2>

        {/* 후기안 경고 고정 표시 */}
        <div style={styles.warningBox}>
          🚫 <strong>후기안·후품의서 절대 불가</strong> — 기안은 프로그램 실시 <strong>7일 전</strong>까지 제출
        </div>

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>담당자</label>
            <select
              style={styles.input}
              value={form.staffId}
              onChange={e => setForm({ ...form, staffId: e.target.value })}
              required
            >
              <option value="">선택하세요</option>
              {Object.values(TEAMS).map(team => (
                <optgroup key={team} label={team}>
                  {STAFF.filter(s => s.team === team).map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>업무 유형</label>
            <select
              style={styles.input}
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
            >
              {Object.entries(PROGRAM_TYPES).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
            {typeDef && (
              <div style={styles.cpPreview}>
                체크포인트: {typeDef.checkpoints.map(cp => cp.label + (cp.rule ? `(${cp.rule})` : '')).join(' → ')}
              </div>
            )}
          </div>

          <div style={styles.field}>
            <label style={styles.label}>업무명 / 프로그램명</label>
            <input
              style={styles.input}
              type="text"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="예: 2026 평생교육지도자 간담회"
              required
            />
          </div>

          {isGeneral && (
            <div style={styles.field}>
              <label style={styles.label}>
                프로그램 실시일 <span style={styles.ruleTag}>기안 D-7 / 결과보고 D+2 자동 계산</span>
              </label>
              <input
                style={styles.input}
                type="date"
                value={form.programDate}
                onChange={e => setForm({ ...form, programDate: e.target.value })}
              />
            </div>
          )}

          {!isGeneral && (
            <div style={styles.field}>
              <label style={styles.label}>마감일 (선택)</label>
              <input
                style={styles.input}
                type="date"
                value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>메모 (선택)</label>
            <textarea
              style={{ ...styles.input, height: 64 }}
              value={form.memo}
              onChange={e => setForm({ ...form, memo: e.target.value })}
              placeholder="공문 번호, 기관명 등"
            />
          </div>

          <div style={styles.buttons}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>취소</button>
            <button type="submit" style={styles.submitBtn}>등록</button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
  },
  modal: {
    background: '#fff', borderRadius: 12, padding: 32, width: 500,
    maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  title: { margin: '0 0 16px', fontSize: 20, fontWeight: 700, color: '#111' },
  warningBox: {
    background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8,
    padding: '10px 14px', fontSize: 13, color: '#DC2626', marginBottom: 20,
  },
  field: { marginBottom: 16 },
  label: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 13, fontWeight: 600, color: '#374151' },
  ruleTag: {
    fontSize: 11, color: '#7C3AED', background: '#EDE9FE',
    padding: '1px 8px', borderRadius: 99, fontWeight: 500,
  },
  input: {
    width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB',
    borderRadius: 8, fontSize: 14, boxSizing: 'border-box',
    outline: 'none', fontFamily: 'inherit',
  },
  cpPreview: {
    marginTop: 6, fontSize: 11, color: '#6B7280', lineHeight: 1.5,
  },
  buttons: { display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 },
  cancelBtn: {
    padding: '10px 24px', border: '1px solid #D1D5DB', borderRadius: 8,
    background: '#fff', cursor: 'pointer', fontSize: 14,
  },
  submitBtn: {
    padding: '10px 24px', border: 'none', borderRadius: 8,
    background: '#2563EB', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600,
  },
}
