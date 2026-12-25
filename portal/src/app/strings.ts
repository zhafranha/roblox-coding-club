import { msg, language } from '../i18n/locale'
export const ui = {
  get home() {
    return msg('Student Home')
  },
  get schedule() {
    return msg('Course Schedule')
  },
  get assignments() {
    return msg('Assignments')
  },
  get resources() {
    return msg('Resources')
  },
  get progress() {
    return msg('My Progress')
  },
  get help() {
    return msg('Help')
  },
  get course() {
    return msg('Course')
  },
  get weeks() {
    return msg('Weekly overview')
  },
  get fixture() {
    return import.meta.env.DEV ? (language() === 'en' ? 'Test data' : 'Data uji') : ''
  },
  get helpTitle() {
    return msg('Help & troubleshooting')
  },
  get local() {
    return msg('Saved in this browser only. Progress does not automatically sync across devices.')
  },
  get loading() {
    return msg('Loading lesson…')
  },
  get loadingPreview() {
    return msg('Loading preview…')
  },
  get unavailable() {
    return msg('Page unavailable')
  },
  get unavailableText() {
    return msg('Check the link or return to the course schedule.')
  },
  get locked() {
    return msg('Lesson unavailable')
  },
  get lockedText() {
    return msg(
      'This week has not been released yet. Check the course schedule for available lessons.',
    )
  },
  get error() {
    return msg('Page could not load')
  },
  get retry() {
    return msg('Check your connection and try reloading this page.')
  },
  get storage() {
    return msg('Changes are temporary')
  },
  get storageReason() {
    return {
      conflict: msg(
        'Another tab changed your progress. Save a private backup of this tab before reloading. Use one tab at a time.',
      ),
      unavailable: msg('Browser storage is blocked.'),
      quota: msg('Browser storage is full.'),
      invalid: msg('Unreadable saved data was preserved.'),
      incompatible: msg('Unknown version preserved.'),
    }
  },
  get storageHint() {
    return msg('Export a backup before leaving. See My Progress for recovery options.')
  },
  get welcome() {
    return msg('Welcome to the club!')
  },
  get back() {
    return msg('Welcome back!')
  },
  get preTitle() {
    return msg('Build your first game')
  },
  get preSummary() {
    return msg(
      'Explore the path from programming fundamentals to demo day. Lessons will open here as each week is released.',
    )
  },
  get viewSchedule() {
    return msg('View schedule')
  },
  get resume() {
    return msg('Continue Learning')
  },
  get overview() {
    return msg('Week overview')
  },
  get current() {
    return msg('Current')
  },
  get upcoming() {
    return msg('Upcoming')
  },
  get available() {
    return msg('Available')
  },
  get progressTitle() {
    return msg('Course progress')
  },
  get viewProgress() {
    return msg('View my progress')
  },
  get news() {
    return msg('Announcements')
  },
  get noNews() {
    return msg('No announcements yet.')
  },
  get links() {
    return msg('Quick links')
  },
  get activities() {
    return msg('Weekly Activities')
  },
  get noActivities() {
    return msg('Activities will appear when the first week opens.')
  },
  get upcomingTasks() {
    return msg('Upcoming Assignments')
  },
  get noTasks() {
    return msg('No assignments have been released yet.')
  },
  get caughtUp() {
    return msg('All released assignments are complete.')
  },
  get roadmap() {
    return msg('Course roadmap')
  },
  get order() {
    return msg('Open any released week. Earlier work is always available.')
  },
  get topics() {
    return msg('Topics')
  },
  get task() {
    return msg('Weekly assignment')
  },
  get actions() {
    return msg('Lesson activities')
  },
  get complete() {
    return msg('Complete')
  },
  get notStarted() {
    return msg('Not started')
  },
  get weekProgress() {
    return msg('Week progress')
  },
  get related() {
    return msg('Related resources')
  },
  get noRelated() {
    return msg('No resources for this page.')
  },
  get pendingActivity() {
    return msg('This interactive activity is not available yet.')
  },
  get optional() {
    return msg('Optional')
  },
  get sample() {
    return msg('Code example')
  },
  get library() {
    return msg('Resource library')
  },
  get search() {
    return msg('Search resources')
  },
  get category() {
    return msg('Category')
  },
  get filterWeek() {
    return msg('Week')
  },
  get allCategories() {
    return msg('All categories')
  },
  get allWeeks() {
    return msg('All weeks')
  },
  get noResources() {
    return msg('No resources yet')
  },
  get soonResources() {
    return msg('Check back when lessons are released.')
  },
  get noMatches() {
    return msg('No matching resources')
  },
  get tryAgain() {
    return msg('Try a different search or filter.')
  },
  get clear() {
    return msg('Clear filters')
  },
  get download() {
    return msg('Download')
  },
  get external() {
    return msg('Opens in a new tab')
  },
  get objectives() {
    return msg('Objectives')
  },
  get requirements() {
    return msg('Requirements')
  },
  get instructions() {
    return msg('Instructions')
  },
  get criteria() {
    return msg('Acceptance criteria')
  },
  get challenges() {
    return msg('Optional challenges')
  },
  get checks() {
    return msg('Completion checklist')
  },
  get drafts() {
    return msg('Reflection drafts')
  },
  get privacy() {
    return msg(
      'Keep personal details out of your notes. Drafts stay in this browser and are included in backups.',
    )
  },
  get submission() {
    return msg('Submission')
  },
  get send() {
    return msg('Open submission page')
  },
  get noLink() {
    return msg('No submission link is configured. Ask your teacher how to submit.')
  },
  get confirm() {
    return msg('I have submitted my work')
  },
  get reported() {
    return msg('Self-reported')
  },
  get notReported() {
    return msg('No submission recorded')
  },
  get disclaimer() {
    return msg(
      'This checkbox only records your own report. It does not send your work or verify receipt by a teacher.',
    )
  },
  get backup() {
    return msg('Backup & restore')
  },
  get export() {
    return msg('Export JSON')
  },
  get import() {
    return msg('Import JSON')
  },
  get reset() {
    return msg('Reset progress')
  },
  get resetPrompt() {
    return msg('Reset progress?')
  },
  get replacePrompt() {
    return msg('Replace progress?')
  },
  get replace() {
    return msg('Replace progress')
  },
  get cancel() {
    return msg('Cancel')
  },
  get warning() {
    return msg(
      'This replaces all saved progress, reflections and checklist entries for this course in this browser. Export a backup first.',
    )
  },
  get invalid() {
    return msg('Invalid or incompatible backup. Your progress is unchanged.')
  },
  get failed() {
    return msg('Could not save. Existing progress was kept.')
  },
  get restored() {
    return msg('Backup restored.')
  },
  get cleared() {
    return msg('Course progress reset.')
  },
  get rules() {
    return msg(
      'Each week has equal weight. Required activities, assignment checks and self-reported submission (when requested) count toward that week. Upcoming weeks stay at zero.',
    )
  },
  get backupHint() {
    return msg(
      'Export before clearing storage or switching devices. Keep the file private. Import replaces this browser’s course data after confirmation.',
    )
  },
  week: (n: number) =>
    msg('Week {{n}}', {
      n: new Intl.NumberFormat(language(), { minimumIntegerDigits: 2 }).format(n),
    }),
  phase: (n: number) => msg('Phase {{n}}', { n }),
  of: (a: number, b: number) => msg('{{a}} of {{b}}', { a, b }),
  steps: (a: number, b: number) =>
    msg(b === 1 ? '{{a}} of {{b}} step complete' : '{{a}} of {{b}} steps complete', { a, b }),
  weekCount: (a: number, b: number) => msg('{{a}} of {{b}} weeks complete', { a, b }),
  stats: (p: number, w: number) => msg('{{p}} phases · {{w}} weeks', { p, w }),
  get faq() {
    return [
      [
        msg('How do I find a lesson?'),
        msg(
          'Open Course Schedule, select a released week and choose a topic. On smaller screens use the menu in the top bar. Continue Learning returns to your last lesson.',
        ),
      ],
      [
        msg('Why is a week locked?'),
        msg(
          'Your teacher releases each week. You can revisit any released lesson, even with unfinished work. Refresh after a new release.',
        ),
      ],
      [
        msg('How do I track progress?'),
        msg(
          'Check off completed activities and assignment steps. Record submission only after sending work as directed by your teacher. Progress is a personal record and is never a grade.',
        ),
      ],
      [
        msg('How do I move or restore progress?'),
        msg(
          'In My Progress, export JSON. On the other device, choose Import JSON, select that file and confirm replacement. Keep your file private because it contains drafts. Use a backup from this course.',
        ),
      ],
      [
        msg('Why did my progress disappear?'),
        msg(
          'Use the same browser, profile and site address. Private browsing, clearing site data or blocked storage can lose changes. Export temporary work before leaving. If saved data is unreadable, restore a valid backup or confirm a reset in My Progress.',
        ),
      ],
      [
        msg('Do I need Roblox Studio?'),
        msg(
          'Use a computer with Roblox Studio installed for Studio activities. You can read lessons and manage progress on a phone or tablet. Ask your teacher for setup help.',
        ),
      ],
      [
        msg('A page or file will not open. What can I try?'),
        msg(
          'Check your connection, reload the schedule, and reopen the lesson. Check browser download permissions and available space. If the problem continues, tell your teacher which page failed.',
        ),
      ],
    ] as const
  },
}
