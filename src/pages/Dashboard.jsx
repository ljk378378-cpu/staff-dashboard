import { useState, useEffect, useMemo } from 'react'
import { STAFF, PROGRAM_TYPES, TEAMS } from '../lib/constants'
import { getPrograms } from '../lib/storage'
import { isProgramOverdue, isProgramComplete } from '../lib/alerts'
import ProgramRow from '../components/ProgramRow'
import AddProgramModal from '../components/AddProgramModal'

export default function Dashboard() {
  const [programs, setPrograms] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [filterTeam, setFilterTeam] = useState('전체')
  const [filterStaff, setFilterStaff] = useState('전체')
  const [filterType, setFilterType] = useState('전체')
  const [filterStatus, setFilterStatus] = useState('전체')

  useEffect(() => {
    setPrograms(getPrograms())
  }, [])

  const reload = () => setPrograms(getPrograms())

  const handleUpdate = (updated) => {
    setPrograms(prev => prev.map(p => p.id === updated.id ? updated : p))
  }

  const handleDelete = (id) => {
    setPrograms(prev => prev.filter(p => p.id !== id))
  }

  // 통계
  const stats = useMemo(() => {
    const total = programs.length
    const completed = programs.filter(p => isProgramComplete(p)).length
    const overdue = programs.filter(p => !isProgramComplete(p) && isProgramOverdue(p)).length
    return { total, completed, overdue, inProgress: total - completed - overdue }
  }, [programs])

  // 필터
  const filtered = useMemo(() => {
    return programs.filter(p => {
      if (filterTeam !== '전체' && p.staffTeam !== filterTeam) return false
      if (filterStaff !== '전체' && !(p.staffName === filterStaff && p.staffTeam === filterTeam)) return false
      if (filterType !== '전체' && p.type !== filterType) return false
      if (filterStatus !== '전체') {
        const done = isProgramComplete(p)
        const overdue = !done && isProgramOverdue(p)
        if (filterStatus === '완료' && !done) return false
        if (filterStatus === '지연·경보' && !overdue) return false
        if (filterStatus === '진행중' && (done || overdue)) return false
      }
      return true
    })
  }, [programs, filterTeam, filterStaff, filterType, filterStatus])

  const filteredStaff = filterTeam === '전체'
    ? STAFF
    : STAFF.filter(s => s.team === filterTeam)

  return (
    <div style={styles.page}>
      {/* 헤더 */}
      <div style={styles.header}>
        <div>
          <div style={styles.headerSub}>청곡종합사회복지관</div>
          <h1 style={styles.headerTitle}>직원 업무 현황 대시보드</h1>
        </div>
        <button style={styles.addBtn} onClick={() => setShowModal(true)}>
          + 업무 등록
        </button>
      </div>

      {/* 통계 카드 */}
      <div style={styles.statsRow}>
        {[
          { label: '전체 업무', value: stats.total, color: '#6B7280', bg: '#F9FAFB' },
          { label: '진행중', value: stats.inProgress, color: '#3B82F6', bg: '#EFF6FF' },
          { label: '지연·누락', value: stats.overdue, color: '#EF4444', bg: '#FEF2F2' },
          { label: '완료', value: stats.completed, color: '#10B981', bg: '#F0FDF4' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.statCard, background: s.bg }}>
            <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 직원별 현황 요약 */}
      <div style={styles.staffMatrix}>
        <div style={styles.sectionTitle}>직원별 현황</div>
        <div style={styles.matrixGrid}>
          {Object.values(TEAMS).map(team => (
            <div key={team} style={styles.teamBlock}>
              <div style={styles.teamLabel}>{team}</div>
              <div style={styles.staffRow}>
                {STAFF.filter(s => s.team === team).map(s => {
                  const sp = programs.filter(p => p.staffName === s.name && p.staffTeam === s.team)
                  const spDone = sp.filter(p => isProgramComplete(p)).length
                  const spOverdue = sp.filter(p => !isProgramComplete(p) && isProgramOverdue(p)).length
                  const statusColor = spOverdue > 0 ? '#EF4444' : sp.length === 0 ? '#D1D5DB' : spDone === sp.length ? '#10B981' : '#3B82F6'
                  return (
                    <button
                      key={s.id}
                      style={{
                        ...styles.staffChip,
                        borderColor: statusColor,
                        background: spOverdue > 0 ? '#FEF2F2' : '#fff',
                      }}
                      onClick={() => {
                        setFilterTeam(team)
                        setFilterStaff(s.name)
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#111' }}>{s.name}</span>
                      <span style={{ fontSize: 11, color: statusColor }}>
                        {sp.length === 0 ? '없음' : `${spDone}/${sp.length}`}
                        {spOverdue > 0 ? ` ⚠${spOverdue}` : ''}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 필터 */}
      <div style={styles.filterRow}>
        <select style={styles.filter} value={filterTeam} onChange={e => { setFilterTeam(e.target.value); setFilterStaff('전체') }}>
          <option>전체</option>
          {Object.values(TEAMS).map(t => <option key={t}>{t}</option>)}
        </select>
        <select style={styles.filter} value={filterStaff} onChange={e => setFilterStaff(e.target.value)}>
          <option>전체</option>
          {filteredStaff.map(s => <option key={s.id} value={s.name}>{s.name} ({s.team})</option>)}
        </select>
        <select style={styles.filter} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option>전체</option>
          {Object.entries(PROGRAM_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select style={styles.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          {['전체', '진행중', '지연·경보', '완료'].map(s => <option key={s}>{s}</option>)}
        </select>
        {(filterTeam !== '전체' || filterStaff !== '전체' || filterType !== '전체' || filterStatus !== '전체') && (
          <button style={styles.resetBtn} onClick={() => { setFilterTeam('전체'); setFilterStaff('전체'); setFilterType('전체'); setFilterStatus('전체') }}>
            초기화
          </button>
        )}
        <span style={styles.resultCount}>{filtered.length}건</span>
      </div>

      {/* 업무 목록 */}
      <div>
        {filtered.length === 0 && (
          <div style={styles.empty}>
            {programs.length === 0
              ? '등록된 업무가 없습니다. 위의 "업무 등록" 버튼으로 추가하세요.'
              : '조건에 맞는 업무가 없습니다.'}
          </div>
        )}
        {filtered.map(p => (
          <ProgramRow
            key={p.id}
            program={p}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {showModal && (
        <AddProgramModal
          onClose={() => setShowModal(false)}
          onAdded={reload}
        />
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: 900, margin: '0 auto', padding: '32px 20px', fontFamily: "'Pretendard', 'Apple SD Gothic Neo', sans-serif" },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28 },
  headerSub: { fontSize: 12, color: '#9CA3AF', marginBottom: 4 },
  headerTitle: { fontSize: 24, fontWeight: 700, margin: 0, color: '#111' },
  addBtn: {
    padding: '10px 20px', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer',
  },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 },
  statCard: { padding: '16px 20px', borderRadius: 10, textAlign: 'center' },
  statValue: { fontSize: 28, fontWeight: 700 },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  staffMatrix: { background: '#fff', borderRadius: 12, padding: 20, marginBottom: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 14 },
  matrixGrid: { display: 'flex', gap: 24 },
  teamBlock: { flex: 1 },
  teamLabel: { fontSize: 11, fontWeight: 600, color: '#9CA3AF', marginBottom: 10, textTransform: 'uppercase' },
  staffRow: { display: 'flex', flexDirection: 'column', gap: 8 },
  staffChip: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '8px 14px', border: '1.5px solid', borderRadius: 8,
    cursor: 'pointer', background: '#fff', fontFamily: 'inherit',
  },
  filterRow: { display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' },
  filter: {
    padding: '8px 12px', border: '1px solid #E5E7EB', borderRadius: 8,
    fontSize: 13, background: '#fff', cursor: 'pointer',
  },
  resetBtn: {
    padding: '8px 14px', border: '1px solid #E5E7EB', borderRadius: 8,
    fontSize: 13, background: '#fff', cursor: 'pointer', color: '#6B7280',
  },
  resultCount: { fontSize: 13, color: '#9CA3AF', marginLeft: 'auto' },
  empty: {
    textAlign: 'center', padding: '60px 20px', color: '#9CA3AF', fontSize: 14,
    border: '2px dashed #E5E7EB', borderRadius: 12,
  },
}
