
import { useEffect, useRef, useState, type FormEvent } from 'react'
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
  getRedirectResult,
  signInWithRedirect,
  updateProfile,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
  type User as FirebaseUser
} from 'firebase/auth'

import { FirebaseAuthentication } from '@capacitor-firebase/authentication'

import { auth } from './firebase'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Capacitor } from '@capacitor/core'

const API_URL = 'https://nexora-app.karngaurav503.workers.dev'

const features = [
  { name: 'AI Assistant', desc: 'Chat with Nexo', icon: MessageCircle, color: 'purple' },
  { name: 'Homework Help', desc: 'Get step-by-step help', icon: BookOpen, color: 'pink' },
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
  commitments: string
  freeTime: string
  goals: string
  dayType: string
}
function App() {
  const [showSplash, setShowSplash] = useState(true)

useEffect(() => {
  const timer = setTimeout(() => {
    setShowSplash(false)
  }, 2500)

  return () => clearTimeout(timer)
}, [])
  const [page, setPage] = useState('Home')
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
  tutorCountry === 'India' ? 'Class' :
  tutorCountry === 'United Kingdom' || tutorCountry === 'Australia'
    ? 'Year' : 'Grade'
  const prompts: Record<string, string> = {
    'AI Tutor': `
Teach this topic to a Class ${tutorClass} student.
Subject: ${tutorSubject}
Topic: ${academicInput}
Level: ${tutorLevel}

Explain from basics, step by step, using simple language.
Include examples, important points and a short recap.
Use age-appropriate teaching.
`,
'Homework Help': `
Help the student solve this homework question:
${academicInput}

First, identify what the question is asking.
Then provide:
1. A clear step-by-step solution.
2. Simple explanations for every step.
3. Important formulas or concepts, if needed.
4. The final answer clearly highlighted.
5. A short explanation to help the student understand the concept.

Use age-appropriate language.
Do not invent missing information.
`,
    'Deep Solve': `
Solve this academic question step by step:
${academicInput}

Explain the method, formulas, calculations and final answer.
Do not skip important reasoning.
`,

    'Challenge Mode': `
Create a practice challenge about:
${academicInput}

Generate 5 age-appropriate questions.
Give four options for each MCQ.
Do not reveal answers immediately.
`,

    'Exam Simulator': `
Create a mini exam on:
${academicInput}

Generate 10 questions with marks and difficulty levels.
Provide the answer key separately at the end.
`,

    'Weakness Detector': `
Analyze the student's academic difficulties:
${academicInput}

Identify possible weak concepts, explain why they may be difficult,
and suggest a practical improvement plan with practice priorities.
Do not assume mistakes that were not provided.
`,

    'Skill Development': `
Create a skill-development lesson based on:
${academicInput}

Include a practical activity, a beginner-friendly explanation,
a challenge and a way to measure progress.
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
      throw new Error(data.error || 'Academic request failed.')
    }

    const result = data.reply || data.response || data.message || ''

    if (!result) {
      throw new Error('The AI returned an empty response.')
    }

    setAcademicResult(result)
    saveAcademicProgress(module, academicInput)

  } catch (error) {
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
const activeReminderIds = useRef<number[]>([])
const [speakingReminderIds, setSpeakingReminderIds] = useState<number[]>([])
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('nexora-reminders') || '[]')
    } catch {
      return []
    }
  })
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
    commitments: '',
    freeTime: '',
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
  const [completedRoutineIds, setCompletedRoutineIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('nexora-routine-completed') || '[]')
    } catch {
      return []
    }
  })
  
  const [editingRoutineIds, setEditingRoutineIds] = useState<number[]>([])
  
  useEffect(() => {
    localStorage.setItem(
      'nexora-routine-completed',
      JSON.stringify(completedRoutineIds)
    )
  }, [completedRoutineIds])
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

const startReminderVoice = (text: string, ids: number[]) => {
  reminderVoiceActive.current = true
  activeReminderIds.current = ids
  setSpeakingReminderIds(ids)

  const sayAgain = async () => {
    if (!reminderVoiceActive.current) return

    try {
      await TextToSpeech.speak({
        text,
        lang: 'en-IN',
        rate: 1.08,
        pitch: 1.15,
        volume: 1,
      })

      if (reminderVoiceActive.current) {
        window.setTimeout(sayAgain, 1000)
      }
    } catch (error) {
      console.error('Reminder voice error:', error)
      reminderVoiceActive.current = false
      setNotice('Reminder voice playback failed.')
    }
  }

  void TextToSpeech.stop().then(() => sayAgain())
}

const stopReminderVoice = () => {
  reminderVoiceActive.current = false
  void TextToSpeech.stop()

  const ids = activeReminderIds.current
  activeReminderIds.current = []

  setSpeakingReminderIds([])
  

  setNotice('Reminder voice stopped.')
}
  useEffect(() => {
    let active = true
    let repeatTimer: number | undefined
  
    const checkRoutineAlerts = () => {
      if (!active || !('speechSynthesis' in window)) return
  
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

      repeatTimer = window.setInterval(() => {
        void speakAlert()
      }, 10000)
    }

    checkRoutineAlerts()
  
    const timer = window.setInterval(checkRoutineAlerts, 15000)
  
    return () => {
      active = false
      window.clearInterval(timer)
      if (repeatTimer) window.clearInterval(repeatTimer)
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
    await cancelRoutineNotification(id)
  
    const praiseMessages = [
      'Excellent work! Quest completed.',
      'Amazing! You are making progress.',
      'Well done! Another mission cleared.',
      'Outstanding! Keep your momentum going.',
      'Great job! You earned your XP.',
      'Victory! You stayed disciplined.'
    ]
  
    const message =
      praiseMessages[completedRoutineIds.length % praiseMessages.length]
  
    const remainingTasks = routineTasks.filter(item => item.id !== id)
  
    addXP(10)
updateDailyStreak()

setRoutineTasks(remainingTasks)
    setCompletedRoutineIds([])
  
    if (remainingTasks.length === 0) {
      setNotice('LEGENDARY! Your entire routine is completed. +10 XP')
    } else {
      setNotice(`${message} +10 XP`)
    }
  
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
  
      const speech = new SpeechSynthesisUtterance(
        remainingTasks.length === 0
          ? 'Legendary! Your entire routine is completed. You did an amazing job!'
          : message
      )
  
      speech.rate = 1
      speech.pitch = 1.05
      window.speechSynthesis.speak(speech)
    }
  }
  
  
  const toggleRoutineEdit = async (id: number) => {
    const task = routineTasks.find(item => item.id === id)
    if (!task) return
  
    const isCurrentlyEditing = editingRoutineIds.includes(id)
  
    if (isCurrentlyEditing) {
      await cancelRoutineNotification(id)
      await scheduleRoutineNotification(task)
      setNotice('Routine task updated successfully!')
    }
  
    setEditingRoutineIds(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    )
  }
  const generateRoutine = async () => {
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
  Fixed commitments: ${routineProfile.commitments}
  Available free time: ${routineProfile.freeTime}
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
        body: JSON.stringify({ message: prompt })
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
  
      const sorted = parsed
        .map((item, index) => ({
          id: Date.now() + index,
          time: item.time,
          title: item.title,
          description: item.description
        }))
        .sort((a, b) => a.time.localeCompare(b.time))
  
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
        body: JSON.stringify({ message: text })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(
          `${data.error || 'Assistant request failed'} — ${data.details || `HTTP ${response.status}`}`
        )
      }

      const reply = data.reply || data.response || data.message ||
        'I received your message, but the server returned no reply.'
      setChat(prev => [...prev, { role: 'assistant', text: reply }])
    } catch (error) {
      console.error('NEXORA AI ERROR:', error)

      setChat(prev => [...prev, {
        role: 'assistant',
        text: error instanceof Error
          ? `AI Error: ${error.message}`
          : 'Unknown AI connection error.'
      }])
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
  
      const exactStatus =
        await LocalNotifications.checkExactNotificationSetting()
  
      console.log('EXACT ALARM STATUS:', exactStatus)
  
      if (exactStatus.exactAlarm !== true) {
        setNotice('Please enable Alarms & reminders for NEXORA.')
        await LocalNotifications.changeExactNotificationSetting()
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

const scheduleReminderNotification = async (reminder: Reminder) => {
  try {
    if (reminder.done) return
    if (!Capacitor.isNativePlatform()) return

    const hasPermission = await requestReminderPermission()
    if (!hasPermission) return

    const [hours, minutes] = reminder.time.split(':').map(Number)

    const result = await LocalNotifications.schedule({
      notifications: [
        {
          id: getReminderNotificationId(reminder.id),
          title: 'NEXORA Reminder',
          body: reminder.title,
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

    console.log('REMINDER SCHEDULE RESULT:', result)
    console.log('PENDING REMINDERS:', await LocalNotifications.getPending())
  } catch (error) {
    console.error('Reminder scheduling error:', error)
    setNotice('Could not schedule notification.')
  }
}

const cancelReminderNotification = async (id: number) => {
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: getReminderNotificationId(id) }]
    })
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
    if (reminders.length === 0) return
  
    const restoreReminders = async () => {
      const hasPermission = await requestReminderPermission()
      if (!hasPermission) return
  
      for (const reminder of reminders) {
        if (!reminder.done) {
          await scheduleReminderNotification(reminder)
        }
      }
    }
  
    void restoreReminders()
  }, [])
  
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

      setReminders(prev =>
        prev.map(item =>
          item.id === editingReminderId ? updated : item
        )
      )

      if (editingReminderId !== null) {
        await cancelReminderNotification(editingReminderId)
      }
      await scheduleReminderNotification(updated)

      setNotice('Reminder updated successfully.')
    } else {
      const newItem = {
        id: Date.now(),
        title: newReminder.trim(),
        time: reminderTime,
        done: false
      }

      setReminders(prev => [...prev, newItem])
      await scheduleReminderNotification(newItem)

      setNotice('Reminder added successfully.')
    }

    setNewReminder('')
    setReminderTime('18:00')
    setEditingReminderId(null)
    setShowReminderForm(false)
  }

  const toggleReminder = async (id: number) => {
    const reminder = reminders.find(item => item.id === id)

    if (!reminder) return

    if (!reminder.done) {
      addXP(10)
      updateDailyStreak()
      setReminders(prev =>
        prev.map(item =>
          item.id === id ? { ...item, done: true } : item
        )
      )

      await cancelReminderNotification(id)
    } else {
      const updated = { ...reminder, done: false }

      setReminders(prev =>
        prev.map(item =>
          item.id === id ? updated : item
        )
      )

      await scheduleReminderNotification(updated)
    }
  }
  const removeReminder = async (id: number) => {
    await cancelReminderNotification(id)

    setReminders(prev => prev.filter(item => item.id !== id))

    setNotice('Reminder deleted successfully.')
  }

  const renderFeature = (name: string) => {
    switch (name) {

      case 'AI Assistant':
        return (
          <div className="feature-panel nexo-chat-panel">
            <span className="eyebrow">NEXORA // PERSONAL AI</span>
            <h1>Meet Nexo.</h1>
            <p>Your personal AI companion. Ask anything and let's figure it out.</p>

            <div className="nexo-chat-window">
            <div className="nexo-chat-header">
  <div className="nexo-avatar">
    <img src="/nexora-logo.svg" alt="NEXORA" />
  </div>

  <strong>Nexo AI</strong>
  <span>Personal Assistant</span>
  <span className="nexo-online">● ONLINE</span>
</div>

              <div className="nexo-chat-messages">
                {chat.map((item, index) => (
                  <div
                    key={index}
                    className={`nexo-message ${item.role === 'user' ? 'user-message' : 'assistant-message'}`}
                  >
                    {item.text}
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
              <span className="nexo-chat-note">Nexo AI can make mistakes. Verify important information.</span>
            </div>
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
                <div className="academic-result-content">{academicResult}</div>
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
                <button className={`check-circle ${item.done ? 'checked' : ''}`} onClick={() => toggleReminder(item.id)}>
                  {item.done && <Check size={14} />}
                </button>
                <div className="reminder-info"><strong>{item.title}</strong><span><Clock size={13} /> {item.time}</span></div>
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
                <button className="remove-button" onClick={() => removeReminder(item.id)}><X size={16} /></button>
                {speakingReminderIds.includes(item.id) ? (
  <button className="primary-button" onClick={stopReminderVoice}>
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
  Complete a reminder to earn 10 XP. Reminders are saved on this device. Active voice alerts repeat until stopped.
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
                          setClaimedRewards(previous => {
                            const updated = [...previous, item.name]
                          
                            if (item.name.startsWith('NEXORA Pro - 3 Days')) {
                              activateProReward()
                            }
                          
                            localStorage.setItem(
                              'nexora-claimed-rewards',
                              JSON.stringify(updated)
                            )
                          
                            return updated
                          })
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
case 'Homework Help':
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

        <div className="routine-field">
          <label>FIXED COMMITMENTS</label>
          <textarea
            placeholder="School, college, work, coaching..."
            value={routineProfile.commitments}
            onChange={e => setRoutineProfile(prev => ({
              ...prev, commitments: e.target.value
            }))}
          />
        </div>

        <div className="routine-field">
          <label>AVAILABLE FREE TIME</label>
          <textarea
            placeholder="Afternoon 3–5 PM, evening 7–9 PM..."
            value={routineProfile.freeTime}
            onChange={e => setRoutineProfile(prev => ({
              ...prev, freeTime: e.target.value
            }))}
          />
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
          onClick={generateRoutine}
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
              onClick={generateRoutine}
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
                    <Check size={15} /> COMPLETE +10 XP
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
            <li>15 AI requests per day</li>
            <li>AI Assistant and Homework Help</li>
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
            <li>Higher AI usage limits</li>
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
      <p>✓ 150 AI requests / day</p>
      <p>✓ 100 Smart Reminders / month</p>
      <p>✓ Premium themes</p>
      <p>✓ Advanced tools</p>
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
      <p>✓ 300 AI requests / day</p>
      <p>✓ 200 Smart Reminders / month</p>
      <p>✓ Premium themes</p>
      <p>✓ Advanced tools</p>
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
useEffect(() => {
  if (Capacitor.isNativePlatform()) return

  getRedirectResult(auth)
    .then(result => {
      if (result?.user) {
        setShowLoginScreen(false)
        setNotice('Welcome to NEXORA!')
      }
    })
    .catch(error => {
      console.error('Google redirect error:', error)
      setAuthError('Google sign-in failed. Please try again.')
    })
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


const handleGoogleLogin = async () => {
  setAuthError('')
  setAuthLoading(true)

  try {
    if (Capacitor.isNativePlatform()) {
      const result = await FirebaseAuthentication.signInWithGoogle({
        skipNativeAuth: true
      })

      const idToken = result.credential?.idToken
      const accessToken = result.credential?.accessToken

      if (!idToken) {
        throw new Error('Google sign-in did not return an ID token.')
      }

      const credential = GoogleAuthProvider.credential(
        idToken,
        accessToken
      )

      await signInWithCredential(auth, credential)
      setShowLoginScreen(false)
      setNotice('Welcome to NEXORA!')
    } else {
      await signInWithRedirect(auth, new GoogleAuthProvider())
    }
  } catch (error) {
    const authErr = error as { code?: string; message?: string }
    console.error('Google login error:', error)
    setAuthError(
      `${authErr.code || 'unknown'}: ${authErr.message || 'Google login failed.'}`
    )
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

        <div className="login-divider"><span>OR</span></div>

        <button
  className="secondary-button login-google"
  onClick={handleGoogleLogin}
>
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/>
    <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/>
    <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"/>
    <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3c1.6-4.8 6.1-8.3 11.4-8.3z"/>
  </svg>
  <span>Continue with Google</span>
</button>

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