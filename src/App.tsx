
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { registerPlugin } from '@capacitor/core'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize
} from '@capacitor-community/admob'
import {
  Activity, ArrowUpRight, Bell, BookOpen,
  Check, ChevronRight, Clock, Crown, Flame, Gift,
  Home, Menu, MessageCircle, Pencil, Plus, Send, Settings, Sparkles,
  Target, Trophy, User, Volume2, X, Zap, Shield,
  Camera, ImagePlus, Info
} from 'lucide-react'
import './App.css'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  signOut,
  type User as FirebaseUser
} from 'firebase/auth'


import { auth } from './firebase'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Capacitor } from '@capacitor/core'


const ReminderVoice = registerPlugin<{
  start(options: { text: string; id?: number }): Promise<void>
  stop(options?: { id?: number }): Promise<void>
  getStatus(): Promise<{ active: boolean; id: number }>
  getExactAlarmStatus(): Promise<{ granted: boolean }>
  openExactAlarmSettings(): Promise<void>
  schedule(options: {
    id: number
    text: string
    hour: number
    minute: number
    repeat?: boolean
  }): Promise<void>
  cancel(options: { id: number }): Promise<void>
}>('ReminderVoice')



const FloatingBubble = registerPlugin<{
  enable(): Promise<void>
  disable(): Promise<void>
  isEnabled(): Promise<{ enabled: boolean }>
}>('FloatingBubble')


const API_URL = 'https://nexora-app.karngaurav503.workers.dev'

const features = [
  { name: 'AI Assistant', desc: 'Chat with Nexo', icon: MessageCircle, color: 'purple' },
  { name: 'Grow Your Mind', desc: 'Learn, solve and improve', icon: BookOpen, color: 'pink' },
  { name: 'Routine Maker', desc: 'Plan your day', icon: Clock, color: 'cyan' },
  { name: 'Smart Reminder', desc: 'Never miss anything', icon: Bell, color: 'blue' },
  { name: 'Nexora Pro', desc: 'Unlock premium features', icon: Crown, color: 'gold' },
  { name: 'Streaks', desc: 'Stay consistent', icon: Flame, color: 'orange' },
  { name: 'More Tools', desc: 'Explore more features', icon: Sparkles, color: 'purple' },
]

type Reminder = {
  id: number
  title: string
  time: string
  done: boolean
  scheduledAt?: number
}
type RoutineTask = {
  id: number
  time: string
  title: string
  description: string
}

type RoutineProfile = {
  wakeTime: string
  sleepTime: string
  commitmentType: string
  commitmentStart: string
  commitmentEnd: string
  commitments: string
  freeTime: string
  freeTimeStart: string
  freeTimeEnd: string
  goals: string
  dayType: string
  otherCommitmentStart: string
  otherCommitmentEnd: string
}
function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [showAppLockGuide, setShowAppLockGuide] = useState(() => {
    return localStorage.getItem('nexora-app-lock-guide-seen') !== 'true'
  })

useEffect(() => {
  const timer = setTimeout(() => {
    setShowSplash(false)
  }, 2500)

  return () => clearTimeout(timer)
}, [])
  const [page, setPage] = useState('Home')
  const [bubbleEnabled, setBubbleEnabled] = useState(() => {
    return localStorage.getItem('nexora-floating-bubble') !== 'false'
  })

const toggleFloatingBubble = async () => {
  try {
    if (bubbleEnabled) {
      await FloatingBubble.disable()
      setBubbleEnabled(false)
      localStorage.setItem('nexora-floating-bubble', 'false')
    } else {
      await FloatingBubble.enable()
      setBubbleEnabled(true)
      localStorage.setItem('nexora-floating-bubble', 'true')
    }
  } catch (error) {
    console.error('Floating Bubble toggle error:', error)
  }
}


  const [reminderAlertsEnabled, setReminderAlertsEnabled] = useState(() => {
    return localStorage.getItem('nexora-reminder-alerts') !== 'false'
  })
  
  useEffect(() => {
    localStorage.setItem(
      'nexora-reminder-alerts',
      String(reminderAlertsEnabled)
    )
  }, [reminderAlertsEnabled])
  const [tutorClass, setTutorClass] = useState('9')
  const [tutorCountry, setTutorCountry] = useState('International')
const [tutorSubject, setTutorSubject] = useState('Science')
const [tutorLevel, setTutorLevel] = useState('Beginner')
// ACADEMIC INTELLIGENCE SYSTEM

const [academicLoading, setAcademicLoading] = useState(false)
const [academicResult, setAcademicResult] = useState('')
const [academicError, setAcademicError] = useState('')
const [academicInput, setAcademicInput] = useState('')
const [academicImage, setAcademicImage] = useState<File | null>(null)
const [academicImagePreview, setAcademicImagePreview] = useState('')
const academicFileRef = useRef<HTMLInputElement>(null)

const handleAcademicImage = (file?: File) => {
  if (!file) return
  if (!file.type.startsWith('image/')) return

  setAcademicImage(file)
  setAcademicImagePreview(URL.createObjectURL(file))
}
const [academicHistory, setAcademicHistory] = useState<Record<string, string[]>>(() => {
  try {
    return JSON.parse(localStorage.getItem('nexora-academic-history') || '{}')
  } catch {
    return {}
  }
})

const renderAcademicScan = () => (
  <>
    <input
      ref={academicFileRef}
      type="file"
      accept="image/*"
      hidden
      onChange={e => {
        handleAcademicImage(e.target.files?.[0])
        e.currentTarget.value = ''
      }}
    />

    <div className="scan-actions">
      <button
        type="button"
        className="secondary-button"
        onClick={() => {
          academicFileRef.current?.setAttribute('capture', 'environment')
          academicFileRef.current?.click()
        }}
      >
        <Camera size={17} /> Camera
      </button>

      <button
        type="button"
        className="secondary-button"
        onClick={() => {
          academicFileRef.current?.removeAttribute('capture')
          academicFileRef.current?.click()
        }}
      >
        <ImagePlus size={17} /> Gallery
      </button>
    </div>

    {academicImagePreview && (
      <div className="scan-preview">
        <img src={academicImagePreview} alt="Selected question" />
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setAcademicImage(null)
            setAcademicImagePreview('')
          }}
        >
          <X size={16} /> Remove
        </button>
      </div>
    )}
  </>
)

const [challengeScore, setChallengeScore] = useState(0)
const [examScore, setExamScore] = useState(0)

const saveAcademicProgress = (module: string, result: string) => {
  setAcademicHistory(previous => {
    const updated = {
      ...previous,
      [module]: [...(previous[module] || []), result]
    }

    localStorage.setItem(
      'nexora-academic-history',
      JSON.stringify(updated)
    )

    return updated
  })
}

const runAcademicModule = async (module: string) => {
  if (!academicInput.trim()) {
    setAcademicError('Please enter a topic or question first.')
    return
  }

  setAcademicLoading(true)
  setAcademicError('')
  setAcademicResult('')

  const gradeType =
    tutorCountry === 'India'
      ? 'Class'
      : tutorCountry === 'United Kingdom' ||
        tutorCountry === 'Australia'
      ? 'Year'
      : 'Grade'

  const studentContext = `
STUDENT PROFILE:
Education system: ${tutorCountry}
${gradeType}: ${tutorClass}
Subject: ${tutorSubject}
Learning level: ${tutorLevel}

IMPORTANT RULES:
- Teach at the student's selected education level.
- Use simple, age-appropriate language.
- Be accurate and educational.
- Explain difficult words when necessary.
- Do not invent facts, formulas or missing question details.
- Keep the response well-organized and easy to understand.
- Follow the exact output format requested by the student.
- If the student asks for a short answer, keep it short.
- If the student asks for detailed steps, explain each step.
`

  const prompts: Record<string, string> = {
    'AI Tutor': `
${studentContext}

ROLE: You are NEXORA AI Tutor.

TOPIC:
${academicInput}

Teach this topic from the basics.

Include:
1. Simple definition.
2. Explanation in logical steps.
3. Important concepts and formulas.
4. One clear example.
5. Important points to remember.
6. Short recap.

Make the student understand the concept, not just memorize it.
`,

    'Homework Help': `
${studentContext}

ROLE: You are NEXORA Homework Helper.

QUESTION:
${academicInput}

Help solve the question.

Output:
1. What the question asks.
2. Step-by-step solution.
3. Relevant formula or concept.
4. Final answer.
5. Short explanation.

Do not skip important calculation steps.
If information is missing, clearly mention it.
`,

    'Deep Solve': `
${studentContext}

ROLE: You are NEXORA Deep Solve.

PROBLEM:
${academicInput}

Solve carefully.

Include:
1. Given information.
2. What needs to be found.
3. Relevant formula or method.
4. Step-by-step working.
5. Final answer.
6. Verification, if possible.

Do not invent values or skip necessary reasoning.
`,

    'Challenge Mode': `
${studentContext}

ROLE: You are NEXORA Challenge Mode.

TOPIC:
${academicInput}

Create exactly 5 practice questions.

Rules:
- Use age-appropriate difficulty.
- Give 4 options for every MCQ.
- Include a mix of easy and challenging questions.
- Do not reveal the answers immediately.
- Ask the student to submit their answers for checking.
`,

    'Exam Simulator': `
${studentContext}

ROLE: You are NEXORA Exam Simulator.

EXAM TOPIC:
${academicInput}

Create a mini examination.

Include:
1. 10 questions.
2. Marks for each question.
3. A mix of difficulty levels.
4. Clear exam instructions.
5. A separate answer key at the end.

Keep questions relevant to the selected education level.
`,

    'Weakness Detector': `
${studentContext}

ROLE: You are NEXORA Weakness Detector.

STUDENT INPUT:
${academicInput}

Analyze only the information provided.

Include:
1. Concepts that may need improvement.
2. Why those concepts can be difficult.
3. Specific practice recommendations.
4. A simple improvement plan.
5. A short self-check exercise.

Do not claim that the student has a weakness without supporting evidence.
`,

    'Skill Development': `
${studentContext}

ROLE: You are NEXORA Skill Development Coach.

SKILL OR GOAL:
${academicInput}

Create a beginner-friendly learning plan.

Include:
1. What the skill means.
2. Important basics.
3. Practical activity.
4. Small challenge.
5. How to measure progress.
6. Recommended next learning step.

Keep the plan realistic and easy to follow.
`
  }

  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-ID': deviceId,
        'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
      },
      body: JSON.stringify({
        message: prompts[module] || prompts['AI Tutor']
      })
    })

    const data = await response.json()

    if (!response.ok) {
      if (
        response.status === 429 ||
        data.code === 'DAILY_LIMIT_REACHED'
      ) {
        throw new Error(
          data.error ||
          'You have used all 15 free AI credits for today. Your credits will reset tomorrow.'
        )
      }

      throw new Error(
        `${data.error || 'Assistant request failed'} — ${
          data.details || `HTTP ${response.status}`
        }`
      )
    }

    const result = data.reply || data.response || data.message || ''

    if (!result) {
      throw new Error('The AI returned an empty response.')
    }

    setAcademicResult(result)
    saveAcademicProgress(module, academicInput)

  } catch (error) {
    console.error('ACADEMIC ERROR:', error)

    setAcademicError(
      error instanceof Error
        ? error.message
        : 'Something went wrong. Please try again.'
    )
  } finally {
    setAcademicLoading(false)
  }
}
const [deviceId] = useState(() => {
  let id = localStorage.getItem('nexora-device-id')

  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('nexora-device-id', id)
  }

  return id
})

  const [menuOpen, setMenuOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [chat, setChat] = useState<{ role: string; text: string }[]>([
    { role: 'assistant', text: 'Hello! I am Nexo. Your personal AI companion. How can I help you today?' }
  ])
  const [loading, setLoading] = useState(false)
  const reminderVoiceActive = useRef(false)
  const routineRepeatTimer = useRef<number | undefined>(undefined)
const activeReminderIds = useRef<number[]>([])
const [speakingReminderIds, setSpeakingReminderIds] = useState<number[]>([])
const completingReminderIds = useRef<number[]>([])
const reminderPermissionsReady = useRef<boolean | null>(null)


const [reminders, setReminders] = useState<Reminder[]>(() => {
  try {
    return JSON.parse(localStorage.getItem('nexora-reminders') || '[]')
  } catch {
    return []
  }
})


useEffect(() => {
  if (!Capacitor.isNativePlatform()) return

  const syncReminderVoiceStatus = async () => {
    try {
      const status = await ReminderVoice.getStatus()

      if (status.active) {
        reminderVoiceActive.current = true

        if (status.id >= 0) {
          const matchingReminder = reminders.find(
            item => getReminderNotificationId(item.id) === status.id
          )

          const reminderId = matchingReminder?.id ?? status.id

          if (matchingReminder) {
            activeReminderIds.current = [matchingReminder.id]
          }

          setSpeakingReminderIds(previous =>
            previous.length === 1 && previous[0] === reminderId
              ? previous
              : [reminderId]
          )
        } else {
          setSpeakingReminderIds(activeReminderIds.current)
        }
      } else {
        reminderVoiceActive.current = false
        activeReminderIds.current = []

        setSpeakingReminderIds(previous =>
          previous.length === 0 ? previous : []
        )
      }
    } catch (error) {
      console.warn('Reminder voice status sync failed:', error)
    }
  }

  void syncReminderVoiceStatus()

  const timer = window.setInterval(() => {
    void syncReminderVoiceStatus()
  }, 1000)

  return () => window.clearInterval(timer)
}, [reminders])


const [countdownNow, setCountdownNow] = useState(Date.now())

useEffect(() => {
  const timer = window.setInterval(() => {
    setCountdownNow(Date.now())
  }, 1000)

  return () => window.clearInterval(timer)
}, [])
  useEffect(() => {
    localStorage.setItem('nexora-reminders', JSON.stringify(reminders))
  }, [reminders])
  const [newReminder, setNewReminder] = useState('')
  const [reminderTime, setReminderTime] = useState('18:00')
  const [showReminderForm, setShowReminderForm] = useState(false)
  const [editingReminderId, setEditingReminderId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [routineProfile, setRoutineProfile] = useState<RoutineProfile>({
    wakeTime: '05:00',
    sleepTime: '22:00',
    commitmentType: 'None',
    commitmentStart: '15:00',
    commitmentEnd: '19:00',
    commitments: '',
    otherCommitmentStart: '15:00',
otherCommitmentEnd: '17:00',
    freeTime: '',
    freeTimeStart: '17:00',
    freeTimeEnd: '19:00',
    goals: '',
    dayType: 'Normal day'
  })
  const [routineTasks, setRoutineTasks] = useState<RoutineTask[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('nexora-routine') || '[]')
    } catch {
      return []
    }
  })
  
  const [routineLoading, setRoutineLoading] = useState(false)
  const [routineVoiceStyle, setRoutineVoiceStyle] = useState('Motivational')
  const todayRoutineKey = new Date().toLocaleDateString('en-CA')

  const [completedRoutineIds, setCompletedRoutineIds] = useState<number[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem(`nexora-routine-completed-${todayRoutineKey}`) || '[]'
      )
    } catch {
      return []
    }
  })
  
  const [editingRoutineIds, setEditingRoutineIds] = useState<number[]>([])
  useEffect(() => {
    localStorage.setItem(
      `nexora-routine-completed-${todayRoutineKey}`,
      JSON.stringify(completedRoutineIds)
    )
  }, [completedRoutineIds, todayRoutineKey])
  useEffect(() => {
    localStorage.setItem('nexora-routine', JSON.stringify(routineTasks))
  }, [routineTasks])

  const [xp, setXp] = useState(() => {
    const saved = Number(localStorage.getItem('nexora-xp') || 0)
    return Number.isFinite(saved) && saved >= 0 ? saved : 0
  })

  const [streak, setStreak] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nexora-streak') || '{"count":0,"lastDate":""}')
    } catch {
      return { count: 0, lastDate: '' }
    }
  })

  const [claimedRewards, setClaimedRewards] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('nexora-claimed-rewards') || '[]')
    } catch {
      return []
    }
  })
  const [proExpiresAt, setProExpiresAt] = useState<number>(() => {
    return Number(localStorage.getItem('nexora-pro-expires-at') || 0)
  })
  
  const isProActive = proExpiresAt > Date.now()
  useEffect(() => {
    localStorage.setItem('nexora-streak', JSON.stringify(streak))
  }, [streak])
  
  useEffect(() => {
    localStorage.setItem('nexora-claimed-rewards', JSON.stringify(claimedRewards))
  }, [claimedRewards])

  let level = 1
let remainingXp = Math.max(0, xp)
let levelRequirement = 50

while (remainingXp >= levelRequirement) {
  remainingXp -= levelRequirement
  level += 1
  levelRequirement = level * 50
}

const levelXp = remainingXp
const levelProgress = (levelXp / levelRequirement) * 100
  const activeReminders = reminders.filter(item => !item.done).length
  const activeQuests = routineTasks.length

  const premiumMilestones = Array.from(
    { length: Math.max(5, Math.ceil(level / 20) + 1) },
    (_, index) => {
      const milestoneLevel = (index + 1) * 20

      return {
        level: milestoneLevel,
        name: `NEXORA Pro - 3 Days (Level ${milestoneLevel})`,
        description: 'Unlock a 3-day NEXORA Pro reward',
        icon: '💎'
      }
    }
  )

  const rewardMilestones = [
    {
      level: 2,
      name: 'Rookie Hunter',
      description: 'Your first achievement',
      icon: '⚔️'
    },
    {
      level: 5,
      name: 'Rising Hunter',
      description: 'Your journey is gaining momentum',
      icon: '🔥'
    },
    {
      level: 10,
      name: 'Elite Hunter',
      description: 'You have reached elite status',
      icon: '👑'
    },
    {
      level: 15,
      name: 'Shadow Theme',
      description: 'Exclusive shadow theme achievement',
      icon: '🌌'
    },
    {
      level: 30,
      name: 'Legendary Frame',
      description: 'Legendary profile frame achievement',
      icon: '🏆'
    },
    {
      level: 50,
      name: 'Master Hunter',
      description: 'A master-level achievement',
      icon: '🐉'
    },
    ...premiumMilestones
  ].sort((a, b) => a.level - b.level)
  const earnedRewards = rewardMilestones.filter(item => level >= item.level)
  const currentHunterTitle =
  [...earnedRewards]
    .filter(item => item.name !== 'NEXORA Pro - 3 Days')
    .sort((a, b) => b.level - a.level)[0]?.name || 'ROOKIE'
  const updateDailyStreak = () => {
    const today = new Date().toLocaleDateString('en-CA')
  
    setStreak((previous: { count: number; lastDate: string }) => {
      if (previous.lastDate === today) {
        return previous
      }
  
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayDate = yesterday.toLocaleDateString('en-CA')
  
      const nextCount =
        previous.lastDate === yesterdayDate
          ? previous.count + 1
          : 1
  
      return {
        count: nextCount,
        lastDate: today
      }
    })
  }
  const addXP = (amount: number) => {
    if (amount <= 0) return

    setXp(previous => {
      const updated = previous + amount
      localStorage.setItem('nexora-xp', String(updated))
      return updated
    })
  }
  const activateProReward = () => {
    const now = Date.now()
    const threeDays = 3 * 24 * 60 * 60 * 1000
  
    const startTime = Math.max(now, proExpiresAt)
    const expiry = startTime + threeDays
  
    setProExpiresAt(expiry)
    localStorage.setItem('nexora-pro-expires-at', String(expiry))
  }
  const activateMonthlyDevPro = () => {
    if (!import.meta.env.DEV) return
  
    const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000
  
    setProExpiresAt(expiry)
    localStorage.setItem('nexora-pro-expires-at', String(expiry))
    setNotice('DEV TEST: Monthly Pro activated for 30 days.')
  }
  

  const activateYearlyDevPro = () => {
    if (!import.meta.env.DEV) return

    const expiry = Date.now() + 365 * 24 * 60 * 60 * 1000

    setProExpiresAt(expiry)
    localStorage.setItem('nexora-pro-expires-at', String(expiry))
    setNotice('DEV TEST: Yearly Pro activated for 365 days.')
  }

  const deactivateDevPro = () => {
    if (!import.meta.env.DEV) return

    setProExpiresAt(0)
    localStorage.removeItem('nexora-pro-expires-at')
    setNotice('DEV TEST: NEXORA Pro deactivated.')
  }

  const navigate = (name: string) => {
    setPage(name)
    setMenuOpen(false)
    setNotice('')
  }

  const speak = async (text: string) => {
    try {
      await TextToSpeech.stop()
  
      await TextToSpeech.speak({
        text,
        lang: 'en-IN',
        rate: 0.98,
        pitch: 1.0,
        volume: 1,
      })
    } catch (error) {
      console.error('NEXORA voice error:', error)
      setNotice('Voice playback failed. Check your phone text-to-speech settings.')
    }
  }
  
  useEffect(() => {
    // Native Android par voice ReminderAlarmReceiver handle karega.
    // Browser par JavaScript voice alert chalta rahega.
    if (Capacitor.isNativePlatform()) return
  
    const checkReminders = () => {
      const now = new Date()
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  
      let fired: Record<string, boolean> = {}
  
      try {
        fired = JSON.parse(localStorage.getItem('nexora-fired-reminders') || '{}')
      } catch {
        fired = {}
      }
  
      const due = reminders.filter(item => {
        const key = `${today}-${item.id}`
        return !item.done && item.time === currentTime && !fired[key]
      })
  
      if (due.length > 0) {
        due.forEach(item => {
          fired[`${today}-${item.id}`] = true
        })
  
        localStorage.setItem('nexora-fired-reminders', JSON.stringify(fired))
  
        startReminderVoice(
          `Yo Hunter! Time to lock in! ${due.map(item => item.title).join('. ')}. No excuses. Let's get it done!`,
          due.map(item => item.id)
        )
      }
    }
  
    checkReminders()
    const timer = window.setInterval(checkReminders, 15000)
  
    return () => window.clearInterval(timer)
  }, [reminders])

const startReminderVoice = async (text: string, ids: number[]) => {
  reminderVoiceActive.current = false

  try {
    if (!Capacitor.isNativePlatform() && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    reminderVoiceActive.current = true
    activeReminderIds.current = ids
    setSpeakingReminderIds(ids)

    if (Capacitor.isNativePlatform()) {
      await TextToSpeech.stop()
      await ReminderVoice.start({
        text,
        id: ids[0] != null ? getReminderNotificationId(ids[0]) : -1
      })

    } else {
      if (!('speechSynthesis' in window)) {
        throw new Error('Browser speech is not supported.')
      }

      const speakLoop = () => {
        if (!reminderVoiceActive.current) return

        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = 'en-IN'
        utterance.rate = 0.98
        utterance.pitch = 1

        utterance.onend = () => {
          if (!reminderVoiceActive.current) return
          window.setTimeout(speakLoop, 700)
        }

        utterance.onerror = (event) => {
          if (!reminderVoiceActive.current) return

          console.error('Browser reminder voice error:', event)
          reminderVoiceActive.current = false
          activeReminderIds.current = []
          setSpeakingReminderIds([])
          setNotice('Browser reminder voice could not play.')
        }

        window.speechSynthesis.speak(utterance)
      }

      speakLoop()
    }
  } catch (error) {
    console.error('Reminder voice error:', error)
    reminderVoiceActive.current = false
    activeReminderIds.current = []
    setSpeakingReminderIds([])
    setNotice('Reminder voice could not start.')
  }
}

const stopReminderVoice = async () => {
  reminderVoiceActive.current = false

  try {
    if (Capacitor.isNativePlatform()) {
      await ReminderVoice.stop()
      await TextToSpeech.stop()
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  } catch (error) {
    console.error('Reminder voice stop error:', error)
  }

  activeReminderIds.current = []
  setSpeakingReminderIds([])
  setNotice('Reminder voice stopped.')
}
useEffect(() => {
  // Android par native alarm voice handle karega.
if (Capacitor.isNativePlatform()) return
  let active = true

  const checkRoutineAlerts = () => {
    if (!active) return

    const now = new Date()
    const currentTime =
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const today =
      `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`

    let fired: Record<string, boolean> = {}

    try {
      fired = JSON.parse(
        localStorage.getItem('nexora-fired-routine-alerts') || '{}'
      )
    } catch {
      fired = {}
    }
      const dueTasks = routineTasks.filter(task => {
        const key = `${today}-${task.id}`
        return task.time === currentTime && !fired[key]
      })
  
      if (dueTasks.length === 0) return
  
      dueTasks.forEach(task => {
        fired[`${today}-${task.id}`] = true
      })
  
      localStorage.setItem(
        'nexora-fired-routine-alerts',
        JSON.stringify(fired)
      )
  
      const message = dueTasks.map(task =>
        `Hunter, it is time for ${task.title}. ${task.description}. Please complete your activity.`
      ).join('. ')
  
      const speakAlert = async () => {
        if (!active) return
      
        try {
          await TextToSpeech.stop()
      
          await TextToSpeech.speak({
            text: message,
            lang: 'en-IN',
            rate: routineVoiceStyle === 'Calm' ? 0.85 : 1.05,
            pitch: routineVoiceStyle === 'Savage' ? 1.15 : 1,
            volume: 1,
          })
        } catch (error) {
          console.error('Routine voice error:', error)
        }
      }

      void speakAlert()

      if (routineRepeatTimer.current) {
        window.clearInterval(routineRepeatTimer.current)
      }
      
      routineRepeatTimer.current = window.setInterval(() => {
        void speakAlert()
      }, 10000)
    }

    checkRoutineAlerts()
  
    const timer = window.setInterval(checkRoutineAlerts, 15000)
  
    return () => {
      active = false
      window.clearInterval(timer)
    
      if (routineRepeatTimer.current) {
        window.clearInterval(routineRepeatTimer.current)
        routineRepeatTimer.current = undefined
      }
    }
  }, [routineTasks, routineVoiceStyle])
  const addRoutineTask = () => {
    const newTask: RoutineTask = {
      id: Date.now(),
      time: '12:00',
      title: '',
      description: ''
    }
  
    setRoutineTasks(prev =>
      [...prev, newTask].sort((a, b) => a.time.localeCompare(b.time))
    )
  
    setEditingRoutineIds(prev => [...prev, newTask.id])
  }
  
  const speakRoutine = async () => {
    if (routineTasks.length === 0) {
      setNotice('Generate a routine first.')
      return
    }
  
    const styleIntro = {
      Motivational: 'Let us make today count. Here is your daily routine.',
      Calm: 'Take a breath. Here is your plan for the day.',
      Savage: 'No excuses today. Your schedule is ready. Time to get moving.'
    }
  
    const activities = routineTasks
      .map(task => `${task.time}. ${task.title}. ${task.description}.`)
      .join(' ')
  
    try {
      await TextToSpeech.stop()
  
      await TextToSpeech.speak({
        text: `${styleIntro[routineVoiceStyle as keyof typeof styleIntro]} ${activities}`,
        lang: 'en-IN',
        rate: routineVoiceStyle === 'Calm' ? 0.85 : 1,
        pitch: routineVoiceStyle === 'Savage' ? 1.15 : 1,
        volume: 1,
      })
    } catch (error) {
      console.error('Routine speech error:', error)
      setNotice('Routine voice playback failed.')
    }
  }
  
  const stopRoutineVoice = () => {
    void TextToSpeech.stop()
  }
  const toggleRoutineDone = async (id: number) => {
    const task = routineTasks.find(item => item.id === id)
    if (!task) return
  
    if (completedRoutineIds.includes(id)) {
      setNotice('This task is already completed today.')
      return
    }
  
    const [taskHour, taskMinute] = task.time.split(':').map(Number)
    const now = new Date()
    const currentMinutes = now.getHours() * 60 + now.getMinutes()
    const taskMinutes = taskHour * 60 + taskMinute
  
    if (currentMinutes < taskMinutes) {
      setNotice(`You can complete this task at ${task.time} or later. No XP earned yet.`)
      return
    }
  
    const nextCompleted = [...completedRoutineIds, id]
  
    setCompletedRoutineIds(nextCompleted)
    addXP(2)
    updateDailyStreak()
  
    const allCompleted =
      routineTasks.length > 0 &&
      routineTasks.every(item => nextCompleted.includes(item.id))
  
    let bonusMessage = ''
  
    if (allCompleted) {
      const bonusKey = `nexora-routine-bonus-${todayRoutineKey}`
  
      if (localStorage.getItem(bonusKey) !== 'true') {
        addXP(10)
        localStorage.setItem(bonusKey, 'true')
        bonusMessage = ' Full routine bonus +10 XP!'
      }
    }
  
    setNotice(`Task completed! +2 XP.${bonusMessage}`)
  
    if (routineRepeatTimer.current) {
      window.clearInterval(routineRepeatTimer.current)
      routineRepeatTimer.current = undefined
    }
    
    try {
      if (Capacitor.isNativePlatform()) {
        await ReminderVoice.stop({
          id: getRoutineNotificationId(id)
        })
      }
    
      await TextToSpeech.stop()
    } catch (error) {
      console.error('Routine voice stop error:', error)
    }
  }
  const toggleRoutineEdit = async (id: number) => {
    const task = routineTasks.find(item => item.id === id)
    if (!task) return
  
    const isCurrentlyEditing = editingRoutineIds.includes(id)
    if (isCurrentlyEditing) {
      if (!task.title.trim()) {
        setNotice('Please enter an activity title before saving.')
        return
      }
    
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(task.time)) {
        setNotice('Please enter a valid task time.')
        return
      }
    
      await cancelRoutineNotification(id)
    
      if (Capacitor.isNativePlatform()) {
        const scheduled = await scheduleRoutineNotification(task)
        if (!scheduled) return
    
        setNotice('Routine task saved and alarm scheduled.')
      } else {
        setNotice('Routine task saved. Test alarm scheduling in Android APK.')
      }
    }
  
    setEditingRoutineIds(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    )
  }
  const generateRoutine = async (attempt = 0) => {
    if (!routineProfile.goals.trim()) {
      setNotice('Please enter your daily goals first.')
      return
    }
  
    setRoutineLoading(true)
    setNotice('')
  
    const prompt = `
  You are NEXORA, an intelligent daily routine planner.
  
  Create a realistic daily routine using this information:
  
  Wake-up time: ${routineProfile.wakeTime}
  Sleep time: ${routineProfile.sleepTime}
  Fixed commitment: ${
    routineProfile.commitmentType === 'None'
      ? 'No fixed commitment'
      : `${routineProfile.commitmentType} from ${routineProfile.commitmentStart} to ${routineProfile.commitmentEnd}`
  }
  Additional commitments: ${
    routineProfile.commitments.trim()
      ? `${routineProfile.commitments} from ${routineProfile.otherCommitmentStart} to ${routineProfile.otherCommitmentEnd}`
      : 'None'
  }
  Available free time: ${
    routineProfile.freeTime.trim() || 'Not specified'
  }
  Available free-time window: ${routineProfile.freeTimeStart} to ${routineProfile.freeTimeEnd}
  User goals: ${routineProfile.goals}
  Day type: ${routineProfile.dayType}
  
  Return ONLY a valid JSON array. No markdown or extra text.
  
  Use this exact structure:
  [
    {
      "time": "06:00",
      "title": "Morning Study",
      "description": "Focus on one important subject."
    }
  ]
  
  Rules:
  - Use 24-hour time format (HH:mm).
  - Create realistic activities between wake-up and sleep time.
  - Respect fixed commitments.
  - Never schedule any activity during the user's fixed commitment time.
  - Treat the entire fixed commitment period as unavailable.
  - Never schedule any activity during additional commitment time.
- Prioritize the user's goals during the available free-time window.
- Respect both start and end times of all commitments.
- Treat free time as the preferred window for personal goals, not as an extra commitment.
  - Do not schedule meals, breaks, or reminders inside the fixed commitment.
  - Never assume the user has school, work, college, or tuition unless selected.
  - Include reasonable breaks, meals and rest.
  - Do not overlap activities.
  - Keep descriptions short.
  - Return 8 to 14 useful activities.
  `
  
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
'X-Device-ID': deviceId,
'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        body: JSON.stringify({
          message: attempt > 0
            ? `${prompt}
        
        IMPORTANT: Your previous routine violated a commitment. Regenerate the entire routine. Do not schedule activities during the fixed commitment ${
              routineProfile.commitmentType !== 'None'
                ? `${routineProfile.commitmentStart} to ${routineProfile.commitmentEnd}`
                : 'None'
            } or additional commitment ${
              routineProfile.commitments.trim()
                ? `${routineProfile.otherCommitmentStart} to ${routineProfile.otherCommitmentEnd}`
                : 'None'
            }.`
            : prompt
        })
      })
  
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Routine generation failed')
  
      const reply = data.reply || data.response || data.message || ''
      const cleaned = reply.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
  
      if (
        !Array.isArray(parsed) ||
        parsed.length === 0 ||
        !parsed.every(item =>
          typeof item.time === 'string' &&
          typeof item.title === 'string' &&
          typeof item.description === 'string' &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)
        )
      ) {
        throw new Error('AI returned an invalid routine format.')
      }
      const blockedRanges = [
        ...(routineProfile.commitmentType !== 'None'
          ? [{
              start: routineProfile.commitmentStart,
              end: routineProfile.commitmentEnd
            }]
          : []),
      
        ...(routineProfile.commitments.trim()
          ? [{
              start: routineProfile.otherCommitmentStart,
              end: routineProfile.otherCommitmentEnd
            }]
          : [])
      ]
      
      const isTimeBlocked = (time: string) => {
        const [hour, minute] = time.split(':').map(Number)
        const taskMinutes = hour * 60 + minute
      
        return blockedRanges.some(range => {
          const [sh, sm] = range.start.split(':').map(Number)
          const [eh, em] = range.end.split(':').map(Number)
      
          const start = sh * 60 + sm
          const end = eh * 60 + em
      
          if (start === end) return false
      
          if (start < end) {
            return taskMinutes >= start && taskMinutes < end
          }
      
          return taskMinutes >= start || taskMinutes < end
        })
      }
      
      const hasCommitmentConflict = parsed.some(item =>
        isTimeBlocked(item.time)
      )
      
      if (hasCommitmentConflict && attempt < 1) {
        setRoutineLoading(false)
        return await generateRoutine(attempt + 1)
      }
      
      if (hasCommitmentConflict) {
        throw new Error(
          'AI could not create a routine that respects your fixed commitments. Please try again.'
        )
      }
      
      const sorted = parsed
        .map((item, index) => ({
          id: Date.now() + index,
          time: item.time,
          title: item.title,
          description: item.description
        }))
        .filter(item => !isTimeBlocked(item.time))
        .sort((a, b) => a.time.localeCompare(b.time))
      if (Capacitor.isNativePlatform()) {
        for (const oldTask of routineTasks) {
          const oldNotificationId = getRoutineNotificationId(oldTask.id)
      
          await LocalNotifications.cancel({
            notifications: [{ id: oldNotificationId }]
          })
      
          await ReminderVoice.cancel({
            id: oldNotificationId
          })
        }
      }
        setRoutineTasks(sorted)

        if (Capacitor.isNativePlatform()) {
          for (const task of sorted) {
            await scheduleRoutineNotification(task)
          }
        }
        
        setNotice('Your AI routine has been generated!')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Could not generate your routine. Please try again.'
      )
    } finally {
      setRoutineLoading(false)
    }
  }  
  const sendMessage = async () => {
    const text = message.trim()
    if (!text || loading) return
  
    const nexoraPrompt = `
  You are NEXO, the personal AI assistant inside NEXORA.
  
  YOUR BEHAVIOUR:
  - Be helpful, intelligent, accurate and professional.
  - Reply in the same language as the user.
  - Understand Hinglish, Hindi and English.
  - Keep normal answers short and direct.
  - Give detailed explanations only when requested or necessary.
  - Use headings and numbered steps when they improve clarity.
  - For coding help, provide exact code and explain where it belongs.
  - For study questions, teach in simple, age-appropriate language.
  - For calculations, verify the result before answering.
  - Never invent facts, sources, live updates or completed actions.
  - If you do not know something, say so clearly.
  - Ask one relevant clarification if the request is unclear.
  - Do not repeat the user's question unnecessarily.
  - Do not add unnecessary introductions or filler.
  
  IMPORTANT:
  Answer the user's actual request first.
  Be concise by default, but complete when detail is needed.
  
  USER MESSAGE:
  ${text}
  `
  
    setChat(prev => [...prev, { role: 'user', text }])
    setMessage('')
    setLoading(true)
  
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-ID': deviceId,
          'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        body: JSON.stringify({
          message: nexoraPrompt
        })
      })
  
      const data = await response.json()
  
      if (!response.ok) {
        if (
          response.status === 429 ||
          data.code === 'DAILY_LIMIT_REACHED'
        ) {
          throw new Error(
            data.error ||
            'You have used all 15 free AI credits for today. Your credits will reset tomorrow.'
          )
        }
  
        throw new Error(
          `${data.error || 'Assistant request failed'} — ${
            data.details || `HTTP ${response.status}`
          }`
        )
      }
  
      const reply =
        data.reply ||
        data.response ||
        data.message ||
        'I received your message, but the server returned no reply.'
  
      setChat(prev => [
        ...prev,
        { role: 'assistant', text: reply }
      ])
  
    } catch (error) {
      console.error('NEXORA AI ERROR:', error)
  
      setChat(prev => [
        ...prev,
        {
          role: 'assistant',
          text: error instanceof Error
            ? `AI Error: ${error.message}`
            : 'Unknown AI connection error.'
        }
      ])
    } finally {
      setLoading(false)
    }
  }
  const requestReminderPermission = async (): Promise<boolean> => {
    try {
      if (!Capacitor.isNativePlatform()) return false
  
      const permission = await LocalNotifications.checkPermissions()
  
      if (permission.display !== 'granted') {
        const result = await LocalNotifications.requestPermissions()
  
        if (result.display !== 'granted') {
          setNotice('Please allow notifications for NEXORA.')
          return false
        }
      }
  
      const exactStatus = await ReminderVoice.getExactAlarmStatus()
  
      console.log('EXACT ALARM STATUS:', exactStatus)
  
      if (!exactStatus.granted) {
        setNotice('Please enable Alarms & reminders for NEXORA.')
        await ReminderVoice.openExactAlarmSettings()
        return false
      }
  
      return true
    } catch (error) {
      console.error('Notification permission error:', error)
      setNotice('Could not verify notification permissions.')
      return false
    }
  }
  const getReminderNotificationId = (id: number) =>
  Math.abs(id % 1000000000) || 1

const getRoutineNotificationId = (id: number) =>
  1000000000 + (Math.abs(id) % 1000000000)
  
  const scheduleReminderNotification = async (
    reminder: Reminder
  ): Promise<boolean> => {
    try {
      if (reminder.done) return false
      if (!Capacitor.isNativePlatform()) return true

      const hasPermission = await requestReminderPermission()
      if (!hasPermission) return false

      const [hours, minutes] = reminder.time.split(':').map(Number)

      if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 || hours > 23 ||
        minutes < 0 || minutes > 59
      ) {
        setNotice('Invalid reminder time.')
        return false
      }

      const notificationId = getReminderNotificationId(reminder.id)

      const triggerDate = new Date()
      triggerDate.setHours(hours, minutes, 0, 0)

      if (triggerDate.getTime() <= Date.now()) {
        triggerDate.setDate(triggerDate.getDate() + 1)
      }

      await ReminderVoice.schedule({
        id: notificationId,
        text: `Yo Hunter! Time to lock in! ${reminder.title}. No excuses. Let's get it done!`,
        hour: hours,
        minute: minutes,
        repeat: false
      })

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notificationId,
            title: 'NEXORA Reminder',
            body: reminder.title,
            schedule: {
              at: triggerDate,
              allowWhileIdle: true
            }
          }
        ]
      })

      console.log('REMINDER VOICE SCHEDULED:', notificationId)
      console.log('REMINDER TRIGGER TIME:', triggerDate)

      return true

    } catch (error) {
      console.error('Reminder scheduling error:', error)
      setNotice('Could not schedule reminder. Please check alarm permissions.')
      return false
    }
  }
  
  const cancelReminderNotification = async (id: number) => {
    try {
      const notificationId = getReminderNotificationId(id)
  
      await LocalNotifications.cancel({
        notifications: [{ id: notificationId }]
      })
  
      if (Capacitor.isNativePlatform()) {
        await ReminderVoice.cancel({ id: notificationId })
      }
    } catch (error) {
      console.error('Reminder cancellation error:', error)
    }
  }

  const scheduleRoutineNotification = async (task: any): Promise<boolean> => {
    let voiceScheduled = false
  
    try {
      if (!Capacitor.isNativePlatform()) return false
  
      if (!task.title?.trim()) {
        setNotice('Please enter a routine task title.')
        return false
      }
  
      const hasPermission = await requestReminderPermission()
      if (!hasPermission) return false
  
      const [hours, minutes] = task.time.split(':').map(Number)
  
      if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 || hours > 23 ||
        minutes < 0 || minutes > 59
      ) {
        setNotice('Invalid routine task time.')
        return false
      }
  
      const notificationId = getRoutineNotificationId(task.id)
  
      await ReminderVoice.schedule({
        id: notificationId,
        text: `Time to complete your routine task: ${task.title}`,
        hour: hours,
        minute: minutes,
        repeat: true
      })
  
      voiceScheduled = true
  
      await LocalNotifications.schedule({
        notifications: [
          {
            id: notificationId,
            title: 'NEXORA ROUTINE',
            body: `Time to complete: ${task.title}`,
            schedule: {
              on: {
                hour: hours,
                minute: minutes
              },
              allowWhileIdle: true
            }
          }
        ]
      })
  
      console.log('ROUTINE VOICE ALARM SCHEDULED:', task.title)
      return true
  
    } catch (error) {
      console.error('Routine notification error:', error)
  
      try {
        const notificationId = getRoutineNotificationId(task.id)
  
        await LocalNotifications.cancel({
          notifications: [{ id: notificationId }]
        })
  
        if (voiceScheduled) {
          await ReminderVoice.cancel({ id: notificationId })
        }
      } catch (cancelError) {
        console.error('Routine alarm rollback error:', cancelError)
      }
  
      setNotice('Could not schedule routine notification or voice alarm.')
      return false
    }
  }
  const cancelRoutineNotification = async (id: number) => {
    try {
      const notificationId = getRoutineNotificationId(id)
  
      await LocalNotifications.cancel({
        notifications: [{ id: notificationId }]
      })
  
      if (Capacitor.isNativePlatform()) {
        await ReminderVoice.cancel({ id: notificationId })
      }
    } catch (error) {
      console.error('Routine notification cancel error:', error)
    }
  }
  

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    if (routineTasks.length === 0) return
  
    const restoreRoutineNotifications = async () => {
      const hasPermission = await requestReminderPermission()
      if (!hasPermission) return
  
      for (const task of routineTasks) {
        await scheduleRoutineNotification(task)
      }
    }
  
    void restoreRoutineNotifications()
  }, [])
  
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let checking = false
    
      const restoreReminders = async () => {
        if (checking || document.visibilityState === 'hidden') return
    
        checking = true
    
        try {
          const notificationPermission =
            await LocalNotifications.checkPermissions()
    
          const exactStatus =
            await ReminderVoice.getExactAlarmStatus()
    
          const permissionReady =
            notificationPermission.display === 'granted' &&
            exactStatus.granted
    
          reminderPermissionsReady.current = permissionReady
    
          if (!permissionReady) return
    
          for (const reminder of reminders) {
            if (!reminder.done) {
              await scheduleReminderNotification(reminder)
            }
          }
    
        } catch (error) {
          console.error('Reminder restore error:', error)
        } finally {
          checking = false
        }
      }
    
      const handleAppResume = () => {
        if (document.visibilityState === 'visible') {
          void restoreReminders()
        }
      }
    
      void restoreReminders()
    
      document.addEventListener('visibilitychange', handleAppResume)
      window.addEventListener('focus', handleAppResume)
    
      return () => {
        document.removeEventListener('visibilitychange', handleAppResume)
        window.removeEventListener('focus', handleAppResume)
      }
    }, [reminders])
 
const addReminder = async () => {
  if (!newReminder.trim()) return

  if (editingReminderId !== null) {
    const updatedReminder = reminders.find(
      item => item.id === editingReminderId
    )

    if (!updatedReminder) return

    const updated = {
      ...updatedReminder,
      title: newReminder.trim(),
      time: reminderTime
    }

    await cancelReminderNotification(editingReminderId)

    setReminders(prev =>
      prev.map(item =>
        item.id === editingReminderId ? updated : item
      )
    )
    const scheduled = await scheduleReminderNotification(updated)

    setNotice(
      scheduled
        ? 'Reminder updated successfully.'
        : 'Reminder saved, but alert is not scheduled yet. Please allow notifications and Alarms & reminders.'
    )
  } else {
    const newItem = {
      id: Date.now(),
      title: newReminder.trim(),
      time: reminderTime,
      done: false
    }

    setReminders(prev => [...prev, newItem])
    const scheduled = await scheduleReminderNotification(newItem)

    setNotice(
      scheduled
        ? 'Reminder added successfully.'
        : 'Reminder saved, but alert is not scheduled yet. Please allow notifications and Alarms & reminders.'
    )
  }

  setNewReminder('')
  setReminderTime('18:00')
  setEditingReminderId(null)
  setShowReminderForm(false)
}

  const removeReminder = async (id: number) => {
    try {
      await cancelReminderNotification(id)
    } catch (error) {
      console.warn('Notification cancellation unavailable:', error)
    }
  
    setReminders(prev => prev.filter(item => item.id !== id))
    setNotice('Reminder deleted successfully.')
  }
  const completeReminderFromStop = async (id: number) => {
    const reminder = reminders.find(item => item.id === id)
  
    if (!reminder) return
    if (completingReminderIds.current.includes(id)) return
  
    completingReminderIds.current = [
      ...completingReminderIds.current,
      id
    ]
  
    try {
      await stopReminderVoice()
  
      addXP(5)
      updateDailyStreak()
  
      await removeReminder(id)
  
      setNotice('Reminder stopped and deleted! +5 XP.')
    } catch (error) {
      console.error('Reminder completion error:', error)
      setNotice('Could not complete reminder.')
    } finally {
      completingReminderIds.current =
        completingReminderIds.current.filter(itemId => itemId !== id)
    }
  }
                
  const renderFeature = (name: string) => {
    switch (name) {              
  case 'AI Assistant':
    return (
      <div className="feature-panel nexo-assistant-panel">
        <div className="panel-top">
          <div>
            <span className="eyebrow">NEXORA // PERSONAL INTELLIGENCE</span>
            <h2>AI Assistant</h2>
            <p>Your personal AI companion, Nexo.</p>
          </div>
          <span className="system-online">
            <span className="online-dot" /> ONLINE
          </span>
        </div>

        <div className="nexo-chat-messages">
          {chat.map((item, index) => (
            <div
              key={index}
              className={`nexo-message ${
                item.role === 'user' ? 'user-message' : 'assistant-message'
              }`}
            >
           <div className="message-content">
  <ReactMarkdown
    remarkPlugins={[remarkMath]}
    rehypePlugins={[rehypeKatex]}
  >
    {item.text.replace(/\\([*_`])/g, '$1')}
  </ReactMarkdown>
</div>
            </div>
          ))}

          {loading && (
            <div className="nexo-message assistant-message nexo-thinking">
              <span className="thinking-label">NEXO SYSTEM PROCESSING</span>
              <div className="thinking-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
        </div>

        <div className="nexo-chat-input">
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void sendMessage()
              }
            }}
            placeholder="Message Nexo..."
            rows={1}
          />

          <button
            className="primary-button"
            onClick={() => void sendMessage()}
            disabled={!message.trim() || loading}
          >
            <Send size={18} />
          </button>
        </div>

        <span className="nexo-chat-note">
          Nexo AI can make mistakes. Verify important information.
        </span>
      </div>
    )

      case 'AI Tutor':
        return (
          <div className="feature-panel academic-workspace">
            <span className="eyebrow">NEXORA // ACADEMIC INTELLIGENCE</span>

            <h1>AI Tutor</h1>
            <p>Your personal AI-powered learning companion.</p>

            <div className="tutor-controls">
              <label>EDUCATION SYSTEM</label>
              <select
                value={tutorCountry}
                onChange={e => {
                  setTutorCountry(e.target.value)
                  setTutorClass('9')
                }}
              >
                <option value="India">India (CBSE / ICSE)</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="Australia">Australia</option>
                <option value="International">International (Cambridge / IB)</option>
              </select>

              <label>CLASS / GRADE / YEAR</label>
              <select
                value={tutorClass}
                onChange={e => setTutorClass(e.target.value)}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={String(i + 1)}>
                    {i + 1}
                  </option>
                ))}
              </select>

              <label>SUBJECT</label>
              <select
                value={tutorSubject}
                onChange={e => setTutorSubject(e.target.value)}
              >
                {['Science', 'Mathematics', 'English', 'Computer Science', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology'].map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>

              <label>LEARNING LEVEL</label>
              <select
                value={tutorLevel}
                onChange={e => setTutorLevel(e.target.value)}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            {renderAcademicScan()}
            <textarea
              value={academicInput}
              onChange={e => setAcademicInput(e.target.value)}
              placeholder="Enter a topic you want to learn..."
              rows={5}
            />

            <button
              className="primary-button"
              onClick={() => runAcademicModule('AI Tutor')}
              disabled={academicLoading}
            >
              {academicLoading ? 'TEACHING...' : 'START LEARNING'}
            </button>

            {academicError && <p className="error-message">{academicError}</p>}

            {academicResult && (
              <div className="academic-result">
                <div className="panel-top">
                  <h2>YOUR LESSON</h2>
                  <button className="secondary-button" onClick={() => speak(academicResult)}>
                    <Volume2 size={16} /> Listen
                  </button>
                </div>
                <div className="academic-result-content">
  <ReactMarkdown
    remarkPlugins={[remarkMath]}
    rehypePlugins={[rehypeKatex]}
  >
    {academicResult}
  </ReactMarkdown>
</div>
              </div>
            )}
          </div>
        )
        case 'Deep Solve':
          return (
            <div className="feature-panel deep-solve-workspace">
              <span className="eyebrow">NEXORA // ADVANCED INTELLIGENCE</span>
              <h1>Deep Solve</h1>
              <p>Break complex problems into clear, logical steps.</p>
  
              <div className="deep-solve-input">
                <label>YOUR PROBLEM</label>
                {renderAcademicScan()}
                <textarea
                  value={academicInput}
                  onChange={e => setAcademicInput(e.target.value)}
                  placeholder="Enter your question or equation..."
                  rows={6}
                />
  
                <button
                  className="primary-button"
                  onClick={() => runAcademicModule('Deep Solve')}
                  disabled={academicLoading}
                >
                  {academicLoading ? 'ANALYSING...' : '✦ SOLVE DEEPLY'}
                </button>
              </div>
  
              {academicError && <p className="error-message">{academicError}</p>}
  
              {academicResult && (
                <div className="deep-solve-result">
                  <div className="panel-top">
                    <h2>ANALYSIS REPORT</h2>
                    <button className="secondary-button" onClick={() => speak(academicResult)}>
                      <Volume2 size={16} /> Listen
                    </button>
                  </div>
                  <div className="academic-result-content">{academicResult}</div>
                </div>
              )}
            </div>
          )

      case 'Challenge Mode':
        return (
          <div className="feature-panel challenge-workspace">
            <span className="eyebrow">NEXORA // TRAINING ARENA</span>
            <div className="challenge-symbol">⚡</div>
            <h1>Challenge Mode</h1>
            <p>Test your knowledge. Push your limits. Complete the challenge.</p>

            <div className="challenge-info">
              <div><strong>05</strong><span>QUESTIONS</span></div>
              <div><strong>MCQ</strong><span>FORMAT</span></div>
              <div><strong>AI</strong><span>GENERATED</span></div>
            </div>

            <label>CHALLENGE TOPIC</label>
            {renderAcademicScan()}
            <textarea
              value={academicInput}
              onChange={e => setAcademicInput(e.target.value)}
              placeholder="Enter a topic for your challenge..."
              rows={5}
            />

            <button
              className="primary-button"
              onClick={() => runAcademicModule('Challenge Mode')}
              disabled={academicLoading || !academicInput.trim()}
            >
              {academicLoading ? 'GENERATING CHALLENGE...' : '⚡ START CHALLENGE'}
            </button>

            {academicError && <p className="error-message">{academicError}</p>}

            {academicResult && (
              <div className="academic-result">
                <div className="panel-top">
                  <h2>YOUR CHALLENGE</h2>
                  <button className="secondary-button" onClick={() => speak(academicResult)}>
                    <Volume2 size={16} /> Listen
                  </button>
                </div>
                <div className="academic-result-content">{academicResult}</div>
              </div>
            )}
          </div>
        )

      case 'Exam Simulator':
        return (
          <div className="feature-panel exam-workspace">
            <span className="eyebrow">NEXORA // EXAMINATION SYSTEM</span>
            <div className="exam-symbol">▤</div>
            <h1>Exam Simulator</h1>
            <p>Prepare for real examinations with AI-generated mock tests.</p>

            <div className="exam-info">
              <div><strong>10</strong><span>QUESTIONS</span></div>
              <div><strong>AI</strong><span>GENERATED</span></div>
              <div><strong>3</strong><span>DIFFICULTY LEVELS</span></div>
            </div>

            <label>EXAM SUBJECT / TOPIC</label>
            {renderAcademicScan()}
            <textarea
              value={academicInput}
              onChange={e => setAcademicInput(e.target.value)}
              placeholder="Enter subject, chapter or exam topic..."
              rows={5}
            />

            <button
              className="primary-button"
              onClick={() => runAcademicModule('Exam Simulator')}
              disabled={academicLoading || !academicInput.trim()}
            >
              {academicLoading ? 'PREPARING EXAM...' : 'START MOCK EXAM'}
            </button>

            {academicError && <p className="error-message">{academicError}</p>}

            {academicResult && (
              <div className="academic-result">
                <div className="panel-top">
                  <h2>EXAM PAPER</h2>
                  <button className="secondary-button" onClick={() => speak(academicResult)}>
                    <Volume2 size={16} /> Listen
                  </button>
                </div>
                <div className="academic-result-content">{academicResult}</div>
              </div>
            )}
          </div>
        )

      case 'Weakness Detector':
        return (
          <div className="feature-panel weakness-workspace">
            <span className="eyebrow">NEXORA // PERFORMANCE INTELLIGENCE</span>
            <div className="weakness-symbol">⌁</div>
            <h1>Weakness Detector</h1>
            <p>Discover difficult concepts and build a smarter improvement plan.</p>

            <label>YOUR PERFORMANCE / DIFFICULTIES</label>
            {renderAcademicScan()}
            <textarea
              value={academicInput}
              onChange={e => setAcademicInput(e.target.value)}
              placeholder="Describe topics you struggle with, mistakes you make or test results..."
              rows={6}
            />

            <button
              className="primary-button"
              onClick={() => runAcademicModule('Weakness Detector')}
              disabled={academicLoading || !academicInput.trim()}
            >
              {academicLoading ? 'ANALYSING PERFORMANCE...' : 'ANALYSE MY WEAKNESSES'}
            </button>

            {academicError && <p className="error-message">{academicError}</p>}

            {academicResult && (
              <div className="academic-result">
                <div className="panel-top">
                  <h2>PERFORMANCE REPORT</h2>
                  <button className="secondary-button" onClick={() => speak(academicResult)}>
                    <Volume2 size={16} /> Listen
                  </button>
                </div>
                <div className="academic-result-content">{academicResult}</div>
              </div>
            )}
          </div>
        )

      case 'Skill Development':
        return (
          <div className="feature-panel skill-workspace">
            <span className="eyebrow">NEXORA // SKILL ACADEMY</span>
            <div className="skill-symbol">✦</div>
            <h1>Skill Development</h1>
            <p>Turn your interests into practical skills through guided learning.</p>

            <div className="skill-pill-list">
              <span>LEARN</span>
              <span>PRACTISE</span>
              <span>IMPROVE</span>
            </div>

            <label>SKILL YOU WANT TO DEVELOP</label>
            {renderAcademicScan()}
            <textarea
              value={academicInput}
              onChange={e => setAcademicInput(e.target.value)}
              placeholder="Example: Python programming, communication, problem solving..."
              rows={5}
            />

            <button
              className="primary-button"
              onClick={() => runAcademicModule('Skill Development')}
              disabled={academicLoading || !academicInput.trim()}
            >
              {academicLoading ? 'BUILDING YOUR ROADMAP...' : 'CREATE MY SKILL PLAN'}
            </button>

            {academicError && <p className="error-message">{academicError}</p>}

            {academicResult && (
              <div className="academic-result">
                <div className="panel-top">
                  <h2>YOUR DEVELOPMENT PLAN</h2>
                  <button className="secondary-button" onClick={() => speak(academicResult)}>
                    <Volume2 size={16} /> Listen
                  </button>
                </div>
                <div className="academic-result-content">{academicResult}</div>
              </div>
            )}
          </div>
        )

      case 'Smart Reminder':
        return (
          <div className="feature-panel">
            <div className="panel-top">
              <div><span className="eyebrow">YOUR SCHEDULE</span><h2>Smart Reminders</h2></div>
              <button className="primary-button" onClick={() => setShowReminderForm(!showReminderForm)}>
                <Plus size={17} /> Add reminder
              </button>
            </div>
            {showReminderForm && (
              <div className="reminder-form">
                <input value={newReminder} onChange={e => setNewReminder(e.target.value)} placeholder="What do you need to remember?" />
                <div className="time-input-group">
                <div className="custom-time-picker">
  <label>Select Time</label>

  <div className="time-picker-row">
    <select
      value={String(
        (Number(reminderTime.split(':')[0]) % 12) || 12
      )}
      onChange={e => {
        const selectedHour = Number(e.target.value)
        const currentHour = Number(reminderTime.split(':')[0])
        const isPM = currentHour >= 12

        const hour24 =
          (selectedHour % 12) + (isPM ? 12 : 0)

        const minutes = reminderTime.split(':')[1]

        setReminderTime(
          `${String(hour24).padStart(2, '0')}:${minutes}`
        )
      }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <option key={i + 1} value={i + 1}>
          {String(i + 1).padStart(2, '0')}
        </option>
      ))}
    </select>

    <span>:</span>

    <select
      value={reminderTime.split(':')[1]}
      onChange={e => {
        const hour = reminderTime.split(':')[0]
        setReminderTime(`${hour}:${e.target.value}`)
      }}
    >
      {Array.from({ length: 60 }, (_, i) => (
        <option key={i} value={String(i).padStart(2, '0')}>
          {String(i).padStart(2, '0')}
        </option>
      ))}
    </select>

    <select
      value={Number(reminderTime.split(':')[0]) >= 12 ? 'PM' : 'AM'}
      onChange={e => {
        const [hour, minutes] = reminderTime.split(':')
        let h = Number(hour) % 12

        if (e.target.value === 'PM') h += 12

        setReminderTime(
          `${String(h).padStart(2, '0')}:${minutes}`
        )
      }}
    >
      <option value="AM">AM</option>
      <option value="PM">PM</option>
    </select>
  </div>
</div>
                <button className="primary-button" onClick={addReminder}>
  {editingReminderId !== null ? 'Update reminder' : 'Save reminder'}
</button>
<button
  className="icon-button"
  onClick={async () => {
    if (editingReminderId !== null) {
      await cancelReminderNotification(editingReminderId)
    }
    setEditingReminderId(null)
    setNewReminder('')
    setReminderTime('18:00')
    setShowReminderForm(false)
  }}
>
Cancel
</button>
              </div>
              </div>
            )}
            {reminders.length === 0 ? (
              <div className="empty-state"><Bell size={30} /><h3>No reminders yet</h3><p>Add a reminder to organise your day.</p></div>
            ) : reminders.map(item => (
              <div className="reminder-item" key={item.id}>
               <button
  className="remove-button"
  onClick={() => removeReminder(item.id)}
  title="Delete reminder"
>
  <X size={16} />
</button>
<div className="reminder-info">
  <strong>{item.title}</strong>
  <span><Clock size={13} /> {item.time}</span>
  {speakingReminderIds.includes(item.id) ? (
    <span className="settings-active">ALARM RINGING</span>
  ) : (
    <span>
      <Clock size={13} />{' '}
      {(() => {
        const [hours, minutes] = item.time.split(':').map(Number)
        const target = new Date(countdownNow)
        target.setHours(hours, minutes, 0, 0)
        if (target.getTime() <= countdownNow) target.setDate(target.getDate() + 1)
        const seconds = Math.floor((target.getTime() - countdownNow) / 1000)
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = seconds % 60
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} remaining`
      })()}
    </span>
  )}
</div>
                <button
  className="icon-button"
  onClick={() => {
    setEditingReminderId(item.id)
    setNewReminder(item.title)
    setReminderTime(item.time)
    setShowReminderForm(true)
  }}
>
<Pencil size={16} />
</button>
                
{speakingReminderIds.includes(item.id) ? (
  <button
    className="primary-button"
    onClick={() => void completeReminderFromStop(item.id)}
  >
    STOP
  </button>
) : (
  <button
    className="icon-button"
    onClick={() => startReminderVoice(
      `Yo! Time to lock in. ${item.title}. Let's get it done!`,
      [item.id]
    )}
  >
    <Volume2 size={16} />
  </button>
)}
              </div>
            ))}
            <p className="small-note">
            Complete a reminder to earn 5 XP. Reminders are saved on this device. Active voice alerts repeat until stopped.
</p>
          </div>
        )
        case 'Streaks':
          return (
            <div className="feature-panel">
              <span className="eyebrow">YOUR SYSTEM JOURNEY</span>
              <h2>Streaks & Achievements</h2>
              <p>Complete your daily goals, earn XP and unlock achievements.</p>
        
              <div className="level-card">
                <Flame size={30} />
                <h2>Level {level}</h2>
                <strong>{xp} Total XP</strong>
        
                <div className="xp-track">
                <div style={{ width: `${levelProgress}%` }} />
                </div>
        
                <p>{levelXp}/{levelRequirement} XP to next level</p>
                <p>🔥 Current streak: {streak.count} days</p>
              </div>
        
              <h3>Achievement rewards</h3>
        
              {rewardMilestones.map(item => {
                const unlocked = level >= item.level
                const claimed = claimedRewards.includes(item.name)
        
                return (
                  <div className="reminder-item" key={item.level}>
                    <span>{item.icon}</span>
        
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.description}</p>
                      <small>Level {item.level}</small>
                    </div>
        
                    {claimed ? (
                      <span>Claimed ✓</span>
                    ) : unlocked ? (
                      <button
                      onClick={() => {
                        let savedRewards: string[] = []
                      
                        try {
                          savedRewards = JSON.parse(
                            localStorage.getItem('nexora-claimed-rewards') || '[]'
                          )
                        } catch {
                          savedRewards = []
                        }
                      
                        if (savedRewards.includes(item.name)) return
                      
                        const updated = [...savedRewards, item.name]
                      
                        if (item.name.startsWith('NEXORA Pro - 3 Days')) {
                          activateProReward()
                        }
                      
                        localStorage.setItem(
                          'nexora-claimed-rewards',
                          JSON.stringify(updated)
                        )
                      
                        setClaimedRewards(updated)
                      }}
                      >
                        Claim
                      </button>
                    ) : (
                      <span>Locked</span>
                    )}
                  </div>
                )
              })}
            </div>
          )
        case 'Grow Your Mind':
  return (
    <div className="feature-panel academic-system">

      <div className="academic-hero">
        <span className="eyebrow">NEXORA // ACADEMIC INTELLIGENCE</span>
        <div className="academic-status">
          <span className="online-dot" /> AI LEARNING SYSTEM ONLINE
        </div>

        <h1>LEVEL UP<br />YOUR MIND.</h1>
        <p>
          Don't just complete homework. Build the intelligence
          to solve problems on your own.
        </p>

      </div>
       

      <div className="academic-section-heading">
        <span className="eyebrow">01 // LEARNING MODULES</span>
        <h2>Choose Your Mission</h2>
        <p>Train your knowledge with intelligent learning tools.</p>
      </div>

      <div className="academic-modules">

      <button
  className="academic-module"
  onClick={() => navigate('AI Tutor')}
>
          <div className="academic-module-icon"><BookOpen size={23} /></div>
          <span className="eyebrow">01 / UNDERSTAND</span>
          <h3>AI Tutor</h3>
          <p>Understand difficult concepts with simple explanations.</p>
          <span className="academic-module-link">START LEARNING <ChevronRight size={15} /></span>
        </button>

        <button className="academic-module" onClick={() => navigate('Deep Solve')}>
          <div className="academic-module-icon"><Zap size={23} /></div>
          <span className="eyebrow">02 / SOLVE</span>
          <h3>Deep Solve</h3>
          <p>Break difficult questions into clear steps and solutions.</p>
          <span className="academic-module-link">SOLVE PROBLEMS <ChevronRight size={15} /></span>
        </button>

        <button className="academic-module" onClick={() => navigate('Challenge Mode')}>
          <div className="academic-module-icon"><Target size={23} /></div>
          <span className="eyebrow">03 / PRACTICE</span>
          <h3>Challenge Mode</h3>
          <p>Test your thinking with questions and helpful hints.</p>
          <span className="academic-module-link">TAKE CHALLENGE <ChevronRight size={15} /></span>
        </button>

        <button className="academic-module" onClick={() => navigate('Exam Simulator')}>
          <div className="academic-module-icon"><Trophy size={23} /></div>
          <span className="eyebrow">04 / MASTER</span>
          <h3>Exam Simulator</h3>
          <p>Prepare for exams with timed practice and feedback.</p>
          <span className="academic-module-link">START PRACTICE <ChevronRight size={15} /></span>
        </button>

        <button className="academic-module" onClick={() => navigate('Weakness Detector')}>
          <div className="academic-module-icon"><Shield size={23} /></div>
          <span className="eyebrow">05 / IMPROVE</span>
          <h3>Weakness Detector</h3>
          <p>Identify concepts you need to understand better.</p>
          <span className="academic-module-link">ANALYZE SKILLS <ChevronRight size={15} /></span>
        </button>

        <button className="academic-module" onClick={() => navigate('Skill Development')}>
          <div className="academic-module-icon"><Flame size={23} /></div>
          <span className="eyebrow">06 / EVOLVE</span>
          <h3>Skill Development</h3>
          <p>Build logic, English, coding and problem-solving skills.</p>
          <span className="academic-module-link">BUILD SKILLS <ChevronRight size={15} /></span>
        </button>

      </div>

      <div className="academic-bottom">
        <Sparkles size={20} />
        <div>
          <h3>YOUR NEXT LEVEL STARTS HERE.</h3>
          <p>Every problem is an opportunity to become smarter.</p>
        </div>
      </div>

    </div>
  )


       
case 'Routine Maker':
  return (
    <div className="feature-panel routine-system">

      {/* SYSTEM HEADER */}
      <div className="system-banner">
        <div className="system-banner-top">
          <span className="eyebrow">NEXORA // SYSTEM INTERFACE</span>
          <span className="system-online">
            <span className="online-dot" /> SYSTEM ONLINE
          </span>
        </div>

        <h1>DAILY ROUTINE</h1>
        <p>Your daily mission protocol starts here.</p>

        <div className="system-stats">
          <div className="system-stat">
            <span>HUNTER LEVEL</span>
            <strong>{level}</strong>
          </div>
          <div className="system-stat">
            <span>TOTAL XP</span>
            <strong>{xp}</strong>
          </div>
          <div className="system-stat">
            <span>ACTIVE QUESTS</span>
            <strong>{routineTasks.length}</strong>
          </div>
        </div>

        <div className="system-xp-info">
          <span>LEVEL {level} PROGRESS</span>
          <span>{levelXp} / 100 XP</span>
        </div>
        <div className="system-xp-track">
          <div style={{ width: `${levelXp}%` }} />
        </div>
      </div>

      {/* ROUTINE GENERATION */}
      <div className="routine-setup">
        <div className="routine-section-heading">
          <span className="eyebrow">01 // CONFIGURATION</span>
          <h2>Initialize Your Routine</h2>
          <p>Configure your day. Let NEXORA build your mission schedule.</p>
        </div>

        <div className="routine-form-grid">
          <div className="routine-field">
            <label>WAKE-UP TIME</label>
            <input
              type="time"
              value={routineProfile.wakeTime}
              onChange={e => setRoutineProfile(prev => ({
                ...prev, wakeTime: e.target.value
              }))}
            />
          </div>

          <div className="routine-field">
            <label>SLEEP TIME</label>
            <input
              type="time"
              value={routineProfile.sleepTime}
              onChange={e => setRoutineProfile(prev => ({
                ...prev, sleepTime: e.target.value
              }))}
            />
          </div>
        </div>

        {/* FIXED COMMITMENT */}
        <div className="routine-field">
          <label>FIXED COMMITMENT</label>

          <select
            value={routineProfile.commitmentType}
            onChange={e => setRoutineProfile(prev => ({
              ...prev,
              commitmentType: e.target.value
            }))}
          >
            <option value="None">No fixed commitment</option>
            <option value="School">School</option>
            <option value="Tuition">Tuition</option>
            <option value="College">College</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>

          {routineProfile.commitmentType !== 'None' && (
            <div className="routine-time-range">
              <label>START TIME</label>
              <input
                className="routine-time-input"
                type="time"
                value={routineProfile.commitmentStart}
                onChange={e => setRoutineProfile(prev => ({
                  ...prev,
                  commitmentStart: e.target.value
                }))}
              />

              <label>END TIME</label>
              <input
                className="routine-time-input"
                type="time"
                value={routineProfile.commitmentEnd}
                onChange={e => setRoutineProfile(prev => ({
                  ...prev,
                  commitmentEnd: e.target.value
                }))}
              />
            </div>
          )}
        </div>

        {/* ADDITIONAL COMMITMENTS */}
        <div className="routine-field">
          <label>ADDITIONAL COMMITMENTS</label>

          <textarea
            placeholder="Any other fixed activities or responsibilities?"
            value={routineProfile.commitments}
            onChange={e => setRoutineProfile(prev => ({
              ...prev,
              commitments: e.target.value
            }))}
          />

          {routineProfile.commitments.trim() && (
            <div className="routine-time-range">
              <label>START TIME</label>
              <input
                className="routine-time-input"
                type="time"
                value={routineProfile.otherCommitmentStart}
                onChange={e => setRoutineProfile(prev => ({
                  ...prev,
                  otherCommitmentStart: e.target.value
                }))}
              />

              <label>END TIME</label>
              <input
                className="routine-time-input"
                type="time"
                value={routineProfile.otherCommitmentEnd}
                onChange={e => setRoutineProfile(prev => ({
                  ...prev,
                  otherCommitmentEnd: e.target.value
                }))}
              />
            </div>
          )}
        </div>

        {/* AVAILABLE FREE TIME */}
        <div className="routine-field">
          <label>AVAILABLE FREE TIME</label>

          <textarea
            placeholder="What do you usually do in your free time?"
            value={routineProfile.freeTime}
            onChange={e => setRoutineProfile(prev => ({
              ...prev,
              freeTime: e.target.value
            }))}
          />

          <div className="routine-time-range">
            <label>START TIME</label>
            <input
              className="routine-time-input"
              type="time"
              value={routineProfile.freeTimeStart}
              onChange={e => setRoutineProfile(prev => ({
                ...prev,
                freeTimeStart: e.target.value
              }))}
            />

            <label>END TIME</label>
            <input
              className="routine-time-input"
              type="time"
              value={routineProfile.freeTimeEnd}
              onChange={e => setRoutineProfile(prev => ({
                ...prev,
                freeTimeEnd: e.target.value
              }))}
            />
          </div>
        </div>

        <div className="routine-field">
          <label>PRIMARY OBJECTIVES</label>
          <textarea
            placeholder="Studies, fitness, Japanese, personal projects..."
            value={routineProfile.goals}
            onChange={e => setRoutineProfile(prev => ({
              ...prev, goals: e.target.value
            }))}
          />
        </div>

        <div className="routine-field">
          <label>DAY PROTOCOL</label>
          <select
            value={routineProfile.dayType}
            onChange={e => setRoutineProfile(prev => ({
              ...prev, dayType: e.target.value
            }))}
          >
            <option>Normal day</option>
            <option>School day</option>
            <option>Weekend</option>
            <option>Holiday</option>
            <option>Exam preparation</option>
          </select>
        </div>

        <button
          className="primary-button routine-generate-button"
          onClick={() => generateRoutine()}
          disabled={routineLoading}
        >
          <Sparkles size={18} />
          {routineLoading ? 'BUILDING YOUR ROUTINE...' : 'GENERATE MY ROUTINE'}
        </button>
      </div>

      {/* DAILY QUEST BOARD */}
      {routineTasks.length > 0 && (
        <div className="routine-results">

          <div className="routine-section-heading">
            <span className="eyebrow">02 // ACTIVE PROTOCOL</span>
            <h2>Mission Board</h2>
            <p>Your AI-generated daily objectives.</p>
          </div>

          {/* VOICE CONTROL */}
          <div className="routine-voice-panel">
            <div>
              <span className="eyebrow">SYSTEM VOICE</span>
              <strong>Voice Control</strong>
            </div>

            <select
              value={routineVoiceStyle}
              onChange={e => setRoutineVoiceStyle(e.target.value)}
            >
              <option value="Motivational">Motivational</option>
              <option value="Calm">Calm</option>
              <option value="Savage">Savage</option>
            </select>

            <div className="routine-voice-actions">
              <button className="primary-button" onClick={speakRoutine}>
                <Volume2 size={16} /> Start Voice
              </button>
              <button className="secondary-button" onClick={stopRoutineVoice}>
                <X size={16} /> Stop
              </button>
            </div>
          </div>

          <div className="routine-board-heading">
            <span>ACTIVE MISSIONS</span>
            <button
              className="icon-button"
              onClick={() => generateRoutine()}
              disabled={routineLoading}
              title="Regenerate routine"
            >
              <Sparkles size={17} />
            </button>
          </div>

          {routineTasks.map((task, index) => {
            const isEditing = editingRoutineIds.includes(task.id)

            return (
              <div className="routine-task-card" key={task.id}>
                <div className="routine-quest-number">
                  QUEST {String(index + 1).padStart(2, '0')}
                </div>

                <div className="routine-task-time">
                  <Clock size={15} />
                  <input
  className="routine-time-input"
  type="time"
                    value={task.time}
                    disabled={!isEditing}
                    onChange={e => setRoutineTasks(prev =>
                      prev.map(item => item.id === task.id
                        ? { ...item, time: e.target.value }
                        : item
                      )
                    )}
                  />
                </div>

                <div className="routine-task-info">
                  <input
                    className="routine-task-title"
                    value={task.title}
                    disabled={!isEditing}
                    placeholder="Activity title"
                    onChange={e => setRoutineTasks(prev =>
                      prev.map(item => item.id === task.id
                        ? { ...item, title: e.target.value }
                        : item
                      )
                    )}
                  />

                  <input
                    className="routine-task-description"
                    value={task.description}
                    disabled={!isEditing}
                    placeholder="Mission description"
                    onChange={e => setRoutineTasks(prev =>
                      prev.map(item => item.id === task.id
                        ? { ...item, description: e.target.value }
                        : item
                      )
                    )}
                  />
                </div>

                <div className="routine-task-actions">
                  <button
                    className="secondary-button"
                    onClick={() => toggleRoutineEdit(task.id)}
                  >
                    {isEditing ? 'Save' : 'Edit'}
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => toggleRoutineDone(task.id)}
                  >
                    <Check size={15} /> COMPLETE +2 XP
                  </button>

                  <button
                    className="remove-button"
                    onClick={async () => {
                      await cancelRoutineNotification(task.id)
                      setRoutineTasks(prev =>
                        prev.filter(item => item.id !== task.id)
                      )
                      setCompletedRoutineIds(prev =>
                        prev.filter(item => item !== task.id)
                      )
                      setEditingRoutineIds(prev =>
                        prev.filter(item => item !== task.id)
                      )
                    }}
                    title="Delete quest"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

</div>
  )



  case 'Nexora Pro':
    return (
      <div className="feature-panel pro-panel">
        <Crown size={38} />
        <span className="eyebrow">NEXORA // PREMIUM MEMBERSHIP</span>
        <h2>Unlock your full potential.</h2>
        <p>More intelligence. More productivity. More possibilities.</p>
  
        <div className="pro-plan-card">
          <span className="eyebrow">NEXORA FREE</span>
          <h3>Free Plan</h3>
          <p>Everything you need to get started.</p>
  
          <ul>
          <li>15 AI Credits per day</li>
          <li>AI Assistant and Grow Your Mind</li>
            <li>Routine Maker</li>
            <li>Smart Reminder</li>
            <li>XP and achievements</li>
          </ul>
  
          <div className="free-price">
            <strong>$0</strong>
            <small>Forever free</small>
          </div>
        </div>
  
        <div className="pro-plan-card featured">
          <span className="eyebrow">RECOMMENDED</span>
          <h3>NEXORA PRO</h3>
          <p>Unlock more power and productivity.</p>
  
          <ul>
          <li>Higher AI Credits allowance</li>
            <li>Advanced productivity tools</li>
            <li>Exclusive themes and rewards</li>
            <li>Ad-free experience</li>
            <li>Priority Pro features as released</li>
          </ul>
  
<div className="pro-price-grid">
  <div className="pro-price-option">
    <span>MONTHLY PLAN</span>
    <strong>$14.99</strong>
    <small>Per month</small>

    <div className="plan-benefits">
  <p>✓ 600 Shared AI Credits / month</p>
  <p>✓ Use across all AI-powered features</p>
  <p>✓ NEXO Chat, AI Routine Maker & Smart Reminder AI</p>
  <p>✓ Premium themes and rewards</p>
  <p>✓ Advanced productivity tools</p>
  <p>✓ Ad-free experience</p>
</div>
</div>

  <div className="pro-price-option yearly-deal">
    <span>✦ BEST VALUE · YEARLY</span>
    <strong>$119.99</strong>
    <small>Per year · Just $10/month</small>

    <div className="yearly-savings">
      Save $59.89 compared to monthly
    </div>

    <div className="plan-benefits">
  <p>✓ 7,200 Shared AI Credits / year</p>
  <p>✓ Use across all AI-powered features</p>
  <p>✓ NEXO Chat, AI Routine Maker & Smart Reminder AI</p>
  <p>✓ Premium themes and rewards</p>
  <p>✓ Advanced productivity tools</p>
  <p>✓ Ad-free experience</p>
  <p>✦ Exclusive yearly rewards</p>
  </div>
</div>

</div>

{isProActive ? (
  <div className="pro-active-status">
    <strong>✦ NEXORA PRO ACTIVE</strong>
    <p>
      Your Pro membership is active until{' '}
      {new Date(proExpiresAt).toLocaleString()}
    </p>
  </div>
) : (
  <button className="primary-button" disabled>
    SUBSCRIPTION COMING SOON
  </button>
)}

{import.meta.env.DEV && (
  <div style={{ marginTop: '16px', display: 'grid', gap: '10px' }}>
    <button className="primary-button" onClick={activateMonthlyDevPro}>
      DEV TEST — MONTHLY PRO (30 DAYS)
    </button>

    <button className="primary-button" onClick={activateYearlyDevPro}>
      DEV TEST — YEARLY PRO (365 DAYS)
    </button>

    <button className="primary-button" onClick={deactivateDevPro}>
      DEV TEST — DEACTIVATE PRO
    </button>

    <small>Development testing only. Not a real purchase.</small>
  </div>
)}

        </div>
  
        <p className="pro-note">
          Earn 3 days of NEXORA PRO for every 20 levels you complete.
        </p>
      </div>
    )

   

  
    case 'Settings':
      return (
        <div className="feature-panel settings-page">
          <div className="settings-heading">
            <span className="eyebrow">NEXORA // CONTROL CENTER</span>
            <h1>Settings</h1>
            <p>Personalize your workspace and manage your account.</p>
          </div>

          {/* ACCOUNT & PROFILE */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon"><User size={20} /></div>
              <div>
                <h2>Account & Profile</h2>
                <p>Manage your personal information</p>
              </div>
            </div>
            <div className="settings-profile">
  <div className="settings-avatar">
    <User size={27} />
  </div>

  <div className="settings-profile-info">
  <strong>
    {currentUser?.displayName || 'My Workspace'}
  </strong>

  {currentUser && (
    <span className="hunter-title">
      🏆 {currentHunterTitle}
    </span>
  )}

  <span>
    {currentUser?.email || 'Not signed in'}
  </span>
</div>

  {currentUser ? (
    <button
      className="settings-action"
      onClick={handleLogout}
      type="button"
    >
      Logout <ChevronRight size={16} />
    </button>
  ) : (
    <button
      className="settings-action"
      onClick={() => setShowLoginScreen(true)}
      type="button"
    >
      Login / Sign Up <ChevronRight size={16} />
    </button>
  )}
</div>
          </section>

          {/* APPEARANCE */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon"><Sparkles size={20} /></div>
              <div>
                <h2>Appearance</h2>
                <p>Customize your interface experience</p>
              </div>
            </div>

            

<div className="settings-option">
  <div>
    <strong>Interface</strong>
    <span>Premium dark-purple experience</span>
  </div>
  <span className="settings-muted">DEFAULT</span>
</div>
</section>
          {/* NOTIFICATIONS */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon"><Bell size={20} /></div>
              <div>
                <h2>Notifications</h2>
                <p>Manage your reminders and alerts</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Smart Reminders</strong>
                <span>View and manage scheduled reminders</span>
              </div>
              <button
                className="settings-action"
                onClick={() => navigate('Smart Reminder')}
                type="button"
              >
                Manage <ChevronRight size={16} />
              </button>
            </div>
          </section>

          {/* PROGRESS */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon"><Trophy size={20} /></div>
              <div>
                <h2>Progress</h2>
                <p>Track your growth and achievements</p>
              </div>
            </div>

            <div className="settings-stats">
              <div className="settings-stat">
                <span>LEVEL</span>
                <strong>{level}</strong>
              </div>
              <div className="settings-stat">
                <span>TOTAL XP</span>
                <strong>{xp}</strong>
              </div>
              <div className="settings-stat">
                <span>STREAK</span>
                <strong>{Number(localStorage.getItem('nexora-streak') || 0)} <small>Days</small></strong>
              </div>
            </div>

            <button
              className="settings-full-action"
              onClick={() => navigate('Streaks')}
              type="button"
            >
              View All Progress <ArrowUpRight size={17} />
            </button>
          </section>

          {/* MEMBERSHIP */}
          <section className="settings-card settings-membership">
            <div className="settings-card-heading">
              <div className="settings-icon"><Crown size={20} /></div>
              <div>
                <h2>Membership</h2>
                <p>Your NEXORA membership</p>
              </div>
            </div>

            <div className="settings-membership-content">
              <div>
                <strong>NEXORA Pro</strong>
                <span>Explore premium features and benefits</span>
              </div>
              <span className="settings-muted">FREE PLAN</span>
            </div>

            <button
              className="settings-full-action"
              onClick={() => navigate('Nexora Pro')}
              type="button"
            >
              Explore NEXORA Pro <ArrowUpRight size={17} />
            </button>
          </section>

          {/* ABOUT & SUPPORT */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon"><Shield size={20} /></div>
              <div>
                <h2>About & Support</h2>
                <p>Information about your NEXORA app</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>App Version</strong>
                <span>NEXORA Version 1.0.0</span>
              </div>
              <span className="settings-active">ONLINE</span>
            </div>

            <div className="settings-option">
              <div>
                <strong>Help & Support</strong>
                <span>Get assistance with NEXORA</span>
              </div>
              <span className="settings-muted">SUPPORT</span>
            </div>
          </section>
        </div>
      )


      case 'More Tools':
        return (
          <div className="feature-panel">
            <span className="eyebrow">EXPLORE NEXORA</span>
            <h2>More Tools</h2>
            <p>More tools and integrations will be introduced in future updates.</p>
          </div>
        )

      default:
        return null
    }
  }

  const navItems = [
    { name: 'Home', icon: Home },
    { name: 'AI Assistant', icon: MessageCircle },
    { name: 'Smart Reminder', icon: Bell },
  ]

  const [showLoginScreen, setShowLoginScreen] = useState(false)
  useEffect(() => {
    if (
      !Capacitor.isNativePlatform() ||
      showSplash ||
      showAppLockGuide ||
      showLoginScreen ||
      isProActive
    ) {
      return
    }
    let cancelled = false
    let sizeListener: { remove: () => Promise<void> } | undefined
  
    const startAdMob = async () => {
      try {
        let consentInfo = await AdMob.requestConsentInfo()
        setNotice(`AdMob consent: ${consentInfo.status} | Can request ads: ${consentInfo.canRequestAds}`)
  
        if (
          consentInfo.isConsentFormAvailable &&
          consentInfo.status === AdmobConsentStatus.REQUIRED
        ) {
          consentInfo = await AdMob.showConsentForm()
        }
  
        if (cancelled || !consentInfo.canRequestAds) return
  
        await AdMob.initialize()
  
        if (cancelled) return
  
        sizeListener = await AdMob.addListener(
          BannerAdPluginEvents.SizeChanged,
          (size) => {
            const content = document.querySelector<HTMLElement>('.page-content')
  
            if (content) {
              content.style.paddingBottom =
                size.height > 0 ? `${size.height + 24}px` : ''
            }
          }
        )
  
        await AdMob.showBanner({
          adId: 'ca-app-pub-3940256099942544/6300978111',
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 0
        })

        setNotice('AdMob test banner request completed.')
      } catch (error) {
        console.error('AdMob test banner error:', error)
        setNotice(`AdMob error: ${String(error)}`)
      }
    }
    void startAdMob()
  
    return () => {
      cancelled = true
  
      if (sizeListener) {
        void sizeListener.remove()
      }
  
      void AdMob.removeBanner().catch(error => {
        console.error('AdMob banner cleanup error:', error)
      })
  
      const content = document.querySelector<HTMLElement>('.page-content')
      if (content) content.style.paddingBottom = ''
    }
  }, [showSplash, showAppLockGuide, showLoginScreen, isProActive])
  const [loginMode, setLoginMode] = useState<'signin' | 'signup'>('signin')
  const [showPassword, setShowPassword] = useState(false) 
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null)
const [authEmail, setAuthEmail] = useState('')
const [authPassword, setAuthPassword] = useState('')
const [authName, setAuthName] = useState('')
const [authError, setAuthError] = useState('')
const [authLoading, setAuthLoading] = useState(false)

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    setCurrentUser(user)
  })

  return unsubscribe
}, [])
const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  setAuthError('')
  setAuthLoading(true)

  try {
    if (loginMode === 'signup') {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        authEmail.trim(),
        authPassword
      )

      if (authName.trim()) {
        await updateProfile(userCredential.user, {
          displayName: authName.trim()
        })
      }
    } else {
      await signInWithEmailAndPassword(
        auth,
        authEmail.trim(),
        authPassword
      )
    }

    setShowLoginScreen(false)
    setAuthPassword('')
    setNotice(
      loginMode === 'signup'
        ? 'Your NEXORA account has been created!'
        : 'Welcome back to NEXORA!'
    )
  } catch (error) {
    const code = (error as { code?: string }).code
    console.log('FIREBASE AUTH ERROR:', error)

    const messages: Record<string, string> = {
      'auth/email-already-in-use': 'This email is already registered.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/invalid-credential': 'Incorrect email or password.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/user-disabled': 'This account has been disabled.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Check your internet connection.'
    }

    setAuthError(
      messages[code || ''] || 'Authentication failed. Please try again.'
    )
  } finally {
    setAuthLoading(false)
  }
}

const handlePasswordReset = async () => {
  setAuthError('')

  if (!authEmail.trim()) {
    setAuthError('Enter your email address first.')
    return
  }

  try {
    await sendPasswordResetEmail(auth, authEmail.trim())
    setAuthError('Password reset email sent. Check your inbox.')
  } catch {
    setAuthError('Could not send reset email. Check your email address.')
  }
}

const handleLogout = async () => {
  try {
    await signOut(auth)
    setNotice('You have been signed out.')
  } catch {
    setNotice('Could not sign out. Please try again.')
  }
}
if (showSplash) {
  return (
    <div className="nexora-splash">
      <div className="splash-glow"></div>
      <div className="splash-content">
  <img
    src="/nexora-logo.svg"
    alt="NEXORA - Your Personal Intelligence System"
    className="splash-logo"
  />
</div>
    </div>
  )
}
if (showAppLockGuide) {
  return (
    <div className="login-screen">
      <div className="login-glow"></div>

      <div className="login-card">
        <img
          src="/nexora-logo.svg"
          alt="NEXORA"
          className="login-logo"
        />

        <span className="eyebrow">NEXORA // QUICK SETUP</span>

        <h1>Keep NEXORA Ready.</h1>

        <p>
          Some Android phones let you lock an app in the Recent Apps screen
          so it is less likely to be cleared accidentally.
        </p>

        <ol>
          <li>Open Android Recent Apps.</li>
          <li>Tap the NEXORA app icon or open its app menu.</li>
          <li>If available, choose Lock or tap the padlock icon.</li>
        </ol>

        <p>
          Steps vary by phone. If you cannot find this option, check your
          phone manufacturer's instructions.
        </p>

        <button
          type="button"
          className="primary-button login-submit"
          onClick={() => {
            localStorage.setItem('nexora-app-lock-guide-seen', 'true')
            setShowAppLockGuide(false)
          }}
        >
          GOT IT — CONTINUE
        </button>
      </div>
    </div>
  )
}
if (showLoginScreen) {
  return (
    <div className="login-screen">
      <div className="login-glow"></div>

      <div className="login-card">
        <img
          src="/nexora-logo.svg"
          alt="NEXORA"
          className="login-logo"
        />

        <span className="eyebrow">YOUR PERSONAL INTELLIGENCE SYSTEM</span>

        <h1>{loginMode === 'signin' ? 'Welcome Back.' : 'Create Your Account.'}</h1>
        <p>Enter your workspace and continue your journey.</p>

        <form onSubmit={handleAuthSubmit}>
        {authError && (
  <p className="login-error">{authError}</p>
)}
        
        {loginMode === 'signup' && (
  <input
    type="text"
    placeholder="Your name"
    value={authName}
    onChange={(e) => setAuthName(e.target.value)}
    required
  />
)}
        

<input
  type="email"
  placeholder="Email address"
  value={authEmail}
  onChange={(e) => setAuthEmail(e.target.value)}
  required
/>

<div className="login-password">
<input
  type={showPassword ? 'text' : 'password'}
  placeholder="Password"
  value={authPassword}
  onChange={(e) => setAuthPassword(e.target.value)}
  required
  minLength={6}
/>
<button type="button" onClick={() => setShowPassword(!showPassword)}>
  {showPassword ? 'HIDE' : 'SHOW'}
</button>
</div>

<button
  type="submit"
  className="primary-button login-submit"
  disabled={authLoading}
>
          {authLoading
  ? 'PLEASE WAIT...'
  : loginMode === 'signin'
    ? 'SIGN IN'
    : 'CREATE ACCOUNT'}
          </button>
          </form>

{loginMode === 'signin' && (
  <button
    type="button"
    className="login-switch"
    onClick={handlePasswordReset}
    disabled={authLoading}
  >
    Forgot Password?
  </button>
)}

        <button
          className="login-switch"
          onClick={() => setLoginMode(loginMode === 'signin' ? 'signup' : 'signin')}
        >
          {loginMode === 'signin'
            ? "New to NEXORA? Create an account"
            : 'Already have an account? Sign in'}
        </button>

        <button
          className="login-guest"
          onClick={() => setShowLoginScreen(false)}
        >
          CONTINUE AS GUEST →
        </button>

        <span className="login-footer">NEXORA · YOUR JOURNEY STARTS HERE</span>
      </div>
    </div>
  )
}

return (
    <div className="app-shell">

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand">
        <div className="brand-mark">
  <img src="/nexora-logo.svg" alt="NEXORA Logo" className="nexora-brand-logo" />
</div>
          <span>NEXORA</span>
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.name} className={`nav-item ${page === item.name ? 'active' : ''}`} onClick={() => navigate(item.name)}>
                <Icon size={19} /><span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        <div className="workspace-label tools-label">YOUR TOOLS</div>
        {features.filter(item =>
          !['AI Assistant', 'Smart Reminder'].includes(item.name)
        ).map(item => {
          const Icon = item.icon
          return (
            <button key={item.name} className={`nav-item ${page === item.name ? 'active' : ''}`} onClick={() => navigate(item.name)}>
              <Icon size={18} /><span>{item.name}</span>
            </button>
          )
        })}

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Crown size={20} />
            <strong>Upgrade your experience</strong>
            <span>Explore Nexora Pro</span>
            <button onClick={() => navigate('Nexora Pro')}>Explore Pro <ArrowUpRight size={14} /></button>
          </div>
          <button className="nav-item" onClick={() => navigate('Settings')}>
  <Settings size={18} /> Settings
</button>
<button
  className="profile-row"
  onClick={() => {
    if (!currentUser) setShowLoginScreen(true)
    else navigate('Settings')
  }}
  type="button"
>
  <div className="profile-avatar">
    <User size={18} />
  </div>
  <div>
    <strong>
      {currentUser?.displayName || 'My Workspace'}
    </strong>
    <span>
      {currentUser?.email || 'Sign in or create account'}
    </span>
  </div>
  <ChevronRight size={16} />
</button>
        </div>
      </aside>

      {menuOpen && <button className="mobile-overlay" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{page}</strong></div>
          <div className="top-actions">
            <button className="icon-button" onClick={() => navigate('Nexora Pro')} aria-label="Premium"><Crown size={18} /></button>
            <button className="icon-button" onClick={() => navigate('Smart Reminder')} aria-label="Notifications"><Bell size={19} /></button>
            <button
  className="top-avatar login-logo-button"
  onClick={() => {
    if (!currentUser) setShowLoginScreen(true)
    else navigate('Settings')
  }}
  type="button"
  title={currentUser ? currentUser.email || 'My Account' : 'Login or Sign Up'}
>
  <img src="/nexora-logo.svg" alt="NEXORA" className="nexora-top-logo" />
  <span>
    {currentUser
      ? (currentUser.displayName || currentUser.email || 'MY ACCOUNT')
      : 'LOGIN / SIGN UP'}
  </span>
</button>
          </div>
        </header>

        <div className="page-content">
          {notice && <div className="notice-banner">{notice}<button onClick={() => setNotice('')}><X size={15} /></button></div>}

          {page === 'Home' ? (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
                  <h1>Welcome to <span>Nexora.</span></h1>
                  <p>Your space to learn, plan, and move forward.</p>
                </div>
                <div className="date-chip"><Activity size={15} /> YOUR DAILY DASHBOARD</div>
              </section>

              <section className="hero-card">
                <div className="hero-content">
                  <div className="hero-tag"><Sparkles size={14} /> THE SHADOW SYSTEM</div>
                  <h2>ARISE.<br /><span>Become limitless.</span></h2>
                  <p>Train your focus. Complete your goals. Rise through the levels with NEXORA.</p>
                  <button className="hero-button" onClick={() => navigate('Streaks')}>View your level <ArrowUpRight size={17} /></button>
                </div>
                <div className="shadow-character shadow-upper-body">
  <div className="shadow-aura"></div>
  <div className="aura-ring"></div>
  <div className="shadow-head">
    <div className="shadow-hair"></div>
    <div className="shadow-eyes"></div>
  </div>
  <div className="shadow-neck"></div>
  <div className="shadow-armor">
    <div className="armor-core"></div>
    <div className="armor-shoulder left"></div>
    <div className="armor-shoulder right"></div>
  </div>
  <div className="shadow-cloak"></div>
</div>
                <div className="hero-decoration">NEXORA / SHADOW SYSTEM</div>
              </section>

              <section className="bubble-control-panel">
  <div>
    <strong>SHADOW ACCESS</strong>
    <p>Keep your system within reach. One tap. Instant access.</p>
  </div>

  <button
    className="secondary-button"
    onClick={toggleFloatingBubble}
  >
    {bubbleEnabled ? 'Turn OFF' : 'Turn ON'}
  </button>
</section>

              <section className="welcome-panel">
                <div className="welcome-user">
                  <div className="profile-avatar"><User size={22} /></div>
                  <div><strong>Good day, Hunter! 👑</strong><span>Let's make today productive.</span></div>
                </div>
                <div className="level-summary">
                  <div><span>YOUR LEVEL</span><strong>LVL {level}</strong></div>
                  <div><span>TOTAL XP</span><strong>{xp} XP</strong></div>
                  <div><span>NEXT LEVEL</span><strong>{100 - levelXp} XP</strong></div>
                </div>
                <div className="xp-track"><div style={{ width: `${levelXp}%` }} /></div>
                <div className="xp-caption">{levelXp} / 100 XP to Level {level + 1}</div>
              </section>

              <section className="stats-grid">
  <button className="stat-card" onClick={() => navigate('Routine Maker')}>
    <div className="stat-icon purple"><Target /></div>
    <div>
      <span>Active quests</span>
      <strong>{activeQuests} remaining</strong>
    </div>
    <ArrowUpRight size={16} />
  </button>

  <button className="stat-card" onClick={() => navigate('Smart Reminder')}>
    <div className="stat-icon blue"><Bell /></div>
    <div>
      <span>Reminders</span>
      <strong>{activeReminders} active</strong>
    </div>
    <ArrowUpRight size={16} />
  </button>

  <button className="stat-card" onClick={() => navigate('Streaks')}>
    <div className="stat-icon gold"><Zap /></div>
    <div>
      <span>Your progress</span>
      <strong>Level {level} · {xp} XP</strong>
    </div>
    <ArrowUpRight size={16} />
  </button>
</section>

              <section className="section-heading">
                <div><span className="eyebrow">DISCOVER</span><h2>Your tools</h2></div>
                <span className="section-caption">Everything in one place</span>
              </section>

              <section className="feature-grid">
                {features.map(item => {
                  const Icon = item.icon
                  return (
                    <button className="feature-card" key={item.name} onClick={() => navigate(item.name)}>
                      <div className={`feature-icon ${item.color}`}><Icon size={21} /></div>
                      <div className="feature-text"><strong>{item.name}</strong><span>{item.desc}</span></div>
                      <ChevronRight size={17} className="feature-arrow" />
                    </button>
                  )
                })}
              </section>

              <section className="reward-strip">
                <div><Gift size={23} /><strong>Next milestone: Level {Math.ceil(level / 10) * 10}</strong></div>
                <span>Reach Level 50 or 100 to unlock a 10-day Premium reward.</span>
                <button onClick={() => navigate('Streaks')}>View rewards <ArrowUpRight size={15} /></button>
              </section>

              <section className="bottom-prompt">
                <div className="prompt-icon"><Sparkles /></div>
                <div><strong>Need a hand with something?</strong><span>Nexo is ready when you are.</span></div>
                <button onClick={() => navigate('AI Assistant')}>Start a chat <ArrowUpRight size={16} /></button>
              </section>
            </>
          ) : (
            <section className="subpage">
              <button className="back-link" onClick={() => navigate('Home')}><ChevronRight size={15} className="back-chevron" /> Back to dashboard</button>
              {renderFeature(page)}
            </section>
          )}

          <footer className="footer"><span>© 2026 NEXORA</span><span>Built for your next step <Sparkles size={13} /></span></footer>
        </div>
      </main>
    </div>
  )
          }

export default App