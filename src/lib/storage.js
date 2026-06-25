const STORAGE_KEY = 'staff_dashboard_programs'

export function getPrograms() {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw ? JSON.parse(raw) : []
}

export function savePrograms(programs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(programs))
}

export function addProgram(program) {
  const programs = getPrograms()
  const newProgram = {
    ...program,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    checkpoints: {},
    monitoring: {
      participantStatus: '',
      specialNotes: '',
      managerFeedback: '',
      feedbackImplemented: false,
      homepageSnsFeedbackNote: '',
      homepageSnsFeedbackDone: false,
    },
  }
  programs.push(newProgram)
  savePrograms(programs)
  return newProgram
}

export function updateCheckpoint(programId, checkpointKey, value) {
  const programs = getPrograms()
  const idx = programs.findIndex(p => p.id === programId)
  if (idx === -1) return
  if (!programs[idx].checkpoints) programs[idx].checkpoints = {}
  programs[idx].checkpoints[checkpointKey] = value ? new Date().toISOString() : null
  savePrograms(programs)
  return programs[idx]
}

export function updateMonitoring(programId, monitoringData) {
  const programs = getPrograms()
  const idx = programs.findIndex(p => p.id === programId)
  if (idx === -1) return
  programs[idx].monitoring = { ...(programs[idx].monitoring || {}), ...monitoringData }
  savePrograms(programs)
  return programs[idx]
}

export function deleteProgram(programId) {
  const programs = getPrograms().filter(p => p.id !== programId)
  savePrograms(programs)
}
