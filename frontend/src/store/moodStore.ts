// ─── Mood & Journal Store ─────────────────────────────────────────────────────

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { MoodLog, JournalEntry } from '@/types';
import {
  logMoodApi,
  getMoodLogsApi,
  getTodayMoodApi,
  updateMoodApi,
  addJournalEntryApi,
  getJournalEntriesApi,
  updateJournalEntryApi,
  deleteJournalEntryApi,
} from '@/lib/api/mood.api';

interface MoodState {
  logs: MoodLog[];
  todayLog: MoodLog | null;
  journalEntries: JournalEntry[];
  isLoading: boolean;
  isSaving: boolean;

  loadMoodData: (userId: string) => Promise<void>;
  logMood: (userId: string, mood: MoodLog['mood'], moodScore: number, note: string) => Promise<void>;
  loadJournal: (userId: string) => Promise<void>;
  saveJournalEntry: (userId: string, title: string, content: string, entryId?: string) => Promise<void>;
  deleteJournalEntry: (entryId: string) => Promise<void>;
}

export const useMoodStore = create<MoodState>()(
  devtools(
    (set, get) => ({
      logs: [],
      todayLog: null,
      journalEntries: [],
      isLoading: false,
      isSaving: false,

      loadMoodData: async (userId) => {
        set({ isLoading: true }, false, 'loadMoodData/start');
        try {
          const [logs, todayLog] = await Promise.all([
            getMoodLogsApi(userId),
            getTodayMoodApi(userId),
          ]);
          set({ logs, todayLog, isLoading: false }, false, 'loadMoodData/done');
        } catch {
          set({ isLoading: false }, false, 'loadMoodData/error');
        }
      },

      logMood: async (userId, mood, moodScore, note) => {
        set({ isSaving: true }, false, 'logMood/start');
        try {
          const { todayLog } = get();
          if (todayLog) {
            // Update existing entry for today
            await updateMoodApi(todayLog.id, mood, moodScore, note);
            const updated: MoodLog = { ...todayLog, mood, moodScore, note, timestamp: new Date().toISOString() };
            set(
              (s) => ({
                todayLog: updated,
                logs: s.logs.map((l) => (l.id === todayLog.id ? updated : l)),
                isSaving: false,
              }),
              false,
              'logMood/updated',
            );
          } else {
            const newLog = await logMoodApi(userId, mood, moodScore, note);
            set(
              (s) => ({
                todayLog: newLog,
                logs: [newLog, ...s.logs],
                isSaving: false,
              }),
              false,
              'logMood/created',
            );
          }
        } catch (err) {
          console.error('Mood store log error:', err);
          set({ isSaving: false }, false, 'logMood/error');
          throw err instanceof Error ? err : new Error('Failed to save mood');
        }
      },

      loadJournal: async (userId) => {
        set({ isLoading: true }, false, 'loadJournal/start');
        try {
          const journalEntries = await getJournalEntriesApi(userId);
          set({ journalEntries, isLoading: false }, false, 'loadJournal/done');
        } catch {
          set({ isLoading: false }, false, 'loadJournal/error');
        }
      },

      saveJournalEntry: async (userId, title, content, entryId) => {
        set({ isSaving: true }, false, 'saveJournal/start');
        try {
          if (entryId) {
            await updateJournalEntryApi(entryId, title, content);
            set(
              (s) => ({
                journalEntries: s.journalEntries.map((e) =>
                  e.id === entryId ? { ...e, title, content, updatedAt: new Date().toISOString() } : e,
                ),
                isSaving: false,
              }),
              false,
              'saveJournal/updated',
            );
          } else {
            const entry = await addJournalEntryApi(userId, title, content);
            set(
              (s) => ({
                journalEntries: [entry, ...s.journalEntries],
                isSaving: false,
              }),
              false,
              'saveJournal/created',
            );
          }
        } catch {
          set({ isSaving: false }, false, 'saveJournal/error');
          throw new Error('Failed to save journal entry');
        }
      },

      deleteJournalEntry: async (entryId) => {
        await deleteJournalEntryApi(entryId);
        set(
          (s) => ({ journalEntries: s.journalEntries.filter((e) => e.id !== entryId) }),
          false,
          'deleteJournal',
        );
      },
    }),
    { name: 'MindBridge:Mood' },
  ),
);
