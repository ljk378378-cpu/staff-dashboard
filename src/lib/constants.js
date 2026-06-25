export const TEAMS = {
  SERVICE: '서비스제공팀',
  COMMUNITY: '지역사회조직팀',
}

export const STAFF = [
  { id: 1, name: '박지윤', team: TEAMS.SERVICE },
  { id: 2, name: '김정현', team: TEAMS.SERVICE },
  { id: 3, name: '강승원', team: TEAMS.SERVICE },
  { id: 4, name: '김은희', team: TEAMS.SERVICE },
  { id: 5, name: '박정훈', team: TEAMS.SERVICE },
  { id: 6, name: '이현직', team: TEAMS.COMMUNITY },
  { id: 7, name: '김정현', team: TEAMS.COMMUNITY },
  { id: 8, name: '이승원', team: TEAMS.COMMUNITY },
  { id: 9, name: '김연수', team: TEAMS.COMMUNITY },
  { id: 10, name: '박지윤', team: TEAMS.COMMUNITY },
]

// 프로그램 유형별 체크포인트 정의
export const PROGRAM_TYPES = {
  general_program: {
    label: '일반 프로그램',
    color: '#8B5CF6',
    // 기안 D-7 룰, 결과보고 D+2 룰 적용
    proposalDeadlineDaysBefore: 7,
    resultReportDeadlineDaysAfter: 2,
    checkpoints: [
      { key: 'proposal_submitted', label: '기안 제출', rule: 'D-7' },
      { key: 'participants_recruited', label: '참여자 모집 완료' },
      { key: 'in_progress_check', label: '진행 모니터링' },
      { key: 'homepage_sns', label: '홈페이지/SNS 업로드' },
      { key: 'activity_log', label: '활동일지 작성' },
      { key: 'result_report', label: '결과보고서 제출', rule: 'D+2' },
    ],
  },
  staff_training: {
    label: '직원교육',
    color: '#3B82F6',
    checkpoints: [
      { key: 'notice_received', label: '공문 접수' },
      { key: 'registration_done', label: '참가 신청' },
      { key: 'fee_paid', label: '참가비 납부' },
      { key: 'attended', label: '교육 참가' },
      { key: 'report_written', label: '결과보고서 작성' },
    ],
  },
  external_project: {
    label: '외부 지원사업',
    color: '#F59E0B',
    checkpoints: [
      { key: 'notice_received', label: '공문 접수' },
      { key: 'application_done', label: '신청 완료' },
      { key: 'mid_report', label: '중간보고' },
      { key: 'final_report', label: '결과보고서 작성' },
    ],
  },
}

export const STATUS = {
  DONE: 'done',
  PENDING: 'pending',
  OVERDUE: 'overdue',
}
