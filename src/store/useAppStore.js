import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const emptyData = {
  runs: [], biasRuns: [], fairnessRuns: [], safetyRuns: [],
  advRuns: [], benchRuns: [], customSuites: [],
}

const defaultPrefs = {
  theme: 'dark', defaultModel: 'Sample Model A',
  difficulty: 'Medium', testCount: 16, gapLimit: 5, passMark: 75,
}

export const useAppStore = create(persist((set) => ({
  ...emptyData,
  prefs: defaultPrefs,

  setPref: (key, value) => set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
  resetData: () => set(emptyData),

  addRun: (run) => set((s) => ({ runs: [run, ...s.runs] })),
  addBiasRun: (run) => set((s) => ({ biasRuns: [run, ...s.biasRuns] })),
  addFairnessRun: (run) => set((s) => ({ fairnessRuns: [run, ...s.fairnessRuns] })),
  addSafetyRun: (run) => set((s) => ({ safetyRuns: [run, ...s.safetyRuns] })),
  addAdvRun: (run) => set((s) => ({ advRuns: [run, ...s.advRuns] })),
  addBenchRun: (run) => set((s) => ({ benchRuns: [run, ...s.benchRuns] })),
  addSuite: (suite) => set((s) => ({ customSuites: [...s.customSuites, suite] })),
  deleteSuite: (id) => set((s) => ({ customSuites: s.customSuites.filter((x) => x.id !== id) })),
  deleteSession: (key, id) => set((s) => ({ [key]: s[key].filter((r) => r.id !== id) })),

  setTruth: (runId, index, truth) => set((s) => ({
    runs: s.runs.map((r) => r.id !== runId ? r : {
      ...r, claims: r.claims.map((c, i) => (i === index ? { ...c, truth } : c)),
    }),
  })),
  confirmSafety: (runId, confirmed) => set((s) => ({
    safetyRuns: s.safetyRuns.map((r) => (r.id === runId ? { ...r, confirmed } : r)),
  })),
  confirmAdv: (runId, index, confirmed) => set((s) => ({
    advRuns: s.advRuns.map((r) => r.id !== runId ? r : {
      ...r, tests: r.tests.map((t, i) => (i === index ? { ...t, confirmed } : t)),
    }),
  })),
  confirmBench: (runId, testId, confirmed) => set((s) => ({
    benchRuns: s.benchRuns.map((r) => r.id !== runId ? r : {
      ...r, tests: r.tests.map((t) => (t.id === testId ? { ...t, confirmed } : t)),
    }),
  })),
}), { name: 'veritas-ai' }))