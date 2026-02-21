'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent, uploadFiles, type AIAgentResponse } from '@/lib/aiAgent'
import { HiOutlineHome, HiOutlineUser, HiOutlineSearch, HiOutlineDocumentText, HiOutlineClipboardList, HiOutlineBriefcase, HiOutlineLocationMarker, HiOutlineClock, HiOutlineCalendar, HiOutlineStar, HiOutlineChevronRight, HiOutlineChevronDown, HiOutlinePaperAirplane, HiOutlineRefresh, HiOutlineDownload, HiOutlineClipboardCopy, HiOutlinePencil, HiOutlineCheck, HiOutlineX, HiOutlineAcademicCap, HiOutlineLightBulb, HiOutlineExternalLink, HiOutlineMenu, HiOutlineFilter, HiOutlineUpload, HiOutlineCloudUpload } from 'react-icons/hi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Skeleton } from '@/components/ui/skeleton'

// ============================================================
// CONSTANTS
// ============================================================
const SEARCH_AGENT_ID = '6999620a730bbd74d53e8a47'
const DRAFTER_AGENT_ID = '6999620a72a2e3b0eaab9791'

// ============================================================
// TYPES
// ============================================================
interface CertificationFile {
  fileName: string
  assetId: string
}

interface StudentProfile {
  name: string
  university: string
  college: string
  degree: string
  currentYear: string
  department: string
  cgpa: string
  tenthPercentage: string
  twelfthPercentage: string
  resume: string
  resumeAssetId: string
  resumeFileName: string
  skills: string
  certifications: string
  certificationFiles: CertificationFile[]
  careerGoals: string
  preferredDomain: string
  locationPreference: string
  duration: string
  paidPreference: string
  preferredIndustries: string
}

interface Internship {
  company: string
  role: string
  location: string
  duration: string
  matchScore: number
  matchReasoning: string
  requirements: string[]
  deadline: string
  applicationLink: string
  description: string
}

interface ApplicationDraft {
  id: string
  internship: Internship
  coverLetter: string
  fitSummary: string
  talkingPoints: string[]
  suggestions: string[]
  targetCompany: string
  targetRole: string
  status: 'Drafted' | 'Approved' | 'Submitted'
  dateCreated: string
  versions: string[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

type ScreenType = 'dashboard' | 'profile' | 'search' | 'draft' | 'tracker'

// ============================================================
// DEFAULT STATE
// ============================================================
const defaultProfile: StudentProfile = {
  name: '',
  university: '',
  college: '',
  degree: '',
  currentYear: '',
  department: '',
  cgpa: '',
  tenthPercentage: '',
  twelfthPercentage: '',
  resume: '',
  resumeAssetId: '',
  resumeFileName: '',
  skills: '',
  certifications: '',
  certificationFiles: [],
  careerGoals: '',
  preferredDomain: '',
  locationPreference: 'remote',
  duration: '3 months',
  paidPreference: 'paid',
  preferredIndustries: '',
}

const SAMPLE_INTERNSHIPS: Internship[] = [
  {
    company: 'TechVault Inc.',
    role: 'Software Engineering Intern',
    location: 'San Francisco, CA (Hybrid)',
    duration: '12 weeks',
    matchScore: 92,
    matchReasoning: 'Strong alignment with your full-stack development skills and interest in cloud computing. The company uses React and Node.js extensively, matching your tech stack.',
    requirements: ['JavaScript/TypeScript proficiency', 'React experience', 'Git version control', 'Currently enrolled in CS program'],
    deadline: '2026-03-15',
    applicationLink: 'https://example.com/apply/techvault',
    description: 'Join our engineering team to build scalable web applications. You will work alongside senior engineers on real product features, participate in code reviews, and gain experience in agile development.'
  },
  {
    company: 'DataStream Analytics',
    role: 'Data Science Intern',
    location: 'Remote',
    duration: '10 weeks',
    matchScore: 78,
    matchReasoning: 'Your Python skills and statistics coursework align well. The machine learning focus matches your career goals in AI.',
    requirements: ['Python proficiency', 'Statistics knowledge', 'Familiarity with pandas/numpy', 'Strong analytical skills'],
    deadline: '2026-04-01',
    applicationLink: 'https://example.com/apply/datastream',
    description: 'Work on real-world data analysis projects, build predictive models, and contribute to our analytics platform. Mentorship from senior data scientists included.'
  },
  {
    company: 'GreenLeaf Solutions',
    role: 'UX Research Intern',
    location: 'Austin, TX (On-site)',
    duration: '8 weeks',
    matchScore: 65,
    matchReasoning: 'Your interest in human-computer interaction and design thinking coursework are relevant. Some overlap with your UX portfolio projects.',
    requirements: ['UX research methods knowledge', 'Survey design experience', 'Figma proficiency', 'Excellent communication'],
    deadline: '2026-03-25',
    applicationLink: 'https://example.com/apply/greenleaf',
    description: 'Conduct user research studies, analyze usability data, and help shape product design decisions. Collaborate with designers and product managers.'
  }
]

const SAMPLE_APPLICATIONS: ApplicationDraft[] = [
  {
    id: 'sample-1',
    internship: SAMPLE_INTERNSHIPS[0],
    coverLetter: 'Dear Hiring Manager,\n\nI am writing to express my strong interest in the Software Engineering Intern position at TechVault Inc. As a Computer Science student with extensive experience in React and Node.js, I am excited about the opportunity to contribute to your engineering team.\n\nDuring my studies, I have developed several full-stack applications and have a solid understanding of agile methodologies...',
    fitSummary: 'Strong technical match with 3+ relevant projects. Your cloud computing interest aligns perfectly with TechVault\'s infrastructure focus.',
    talkingPoints: ['Built 3 full-stack applications using React and Node.js', 'Experience with cloud platforms (AWS, GCP)', 'Led a team of 4 in a hackathon project'],
    suggestions: ['Mention your open-source contributions', 'Highlight your cloud certification progress', 'Reference the company\'s recent product launch'],
    targetCompany: 'TechVault Inc.',
    targetRole: 'Software Engineering Intern',
    status: 'Approved',
    dateCreated: '2026-02-18',
    versions: []
  },
  {
    id: 'sample-2',
    internship: SAMPLE_INTERNSHIPS[1],
    coverLetter: 'Dear DataStream Analytics Team,\n\nI am eager to apply for the Data Science Intern role. With a strong foundation in Python and statistics, combined with hands-on experience in machine learning projects, I believe I can make meaningful contributions to your analytics platform...',
    fitSummary: 'Good analytical foundation with relevant coursework in machine learning and data visualization.',
    talkingPoints: ['Completed ML coursework with A grade', 'Built a sentiment analysis tool using Python', 'Experience with data visualization dashboards'],
    suggestions: ['Add more detail about your ML project outcomes', 'Mention specific statistical methods you know', 'Include a link to your data portfolio'],
    targetCompany: 'DataStream Analytics',
    targetRole: 'Data Science Intern',
    status: 'Drafted',
    dateCreated: '2026-02-19',
    versions: []
  }
]

const INDIAN_COLLEGES: string[] = [
  'IIT Bombay', 'IIT Delhi', 'IIT Madras', 'IIT Kanpur', 'IIT Kharagpur',
  'IIT Roorkee', 'IIT Guwahati', 'IIT Hyderabad', 'IIT BHU Varanasi', 'IIT Indore',
  'IIT Dhanbad (ISM)', 'IIT Mandi', 'IIT Jodhpur', 'IIT Patna', 'IIT Bhubaneswar',
  'IIT Ropar', 'IIT Gandhinagar', 'IIT Tirupati', 'IIT Palakkad', 'IIT Dharwad',
  'IIT Jammu', 'IIT Goa', 'IIT Bhilai',
  'NIT Trichy', 'NIT Surathkal', 'NIT Warangal', 'NIT Calicut', 'NIT Rourkela',
  'NIT Allahabad (MNNIT)', 'NIT Jaipur (MNIT)', 'NIT Nagpur (VNIT)', 'NIT Kurukshetra',
  'NIT Durgapur', 'NIT Surat (SVNIT)', 'NIT Hamirpur', 'NIT Bhopal (MANIT)',
  'NIT Silchar', 'NIT Srinagar', 'NIT Jalandhar', 'NIT Raipur', 'NIT Patna',
  'NIT Agartala', 'NIT Goa', 'NIT Delhi', 'NIT Meghalaya', 'NIT Manipur',
  'NIT Mizoram', 'NIT Nagaland', 'NIT Sikkim', 'NIT Arunachal Pradesh', 'NIT Uttarakhand',
  'NIT Puducherry', 'NIT Andhra Pradesh',
  'BITS Pilani', 'BITS Goa', 'BITS Hyderabad',
  'IIIT Hyderabad', 'IIIT Bangalore', 'IIIT Allahabad', 'IIIT Delhi', 'IIIT Lucknow',
  'IIIT Kottayam', 'IIIT Sri City', 'IIIT Gwalior', 'IIIT Jabalpur', 'IIIT Kancheepuram',
  'VIT Vellore', 'VIT Chennai', 'VIT Bhopal', 'VIT AP',
  'SRM Institute Chennai', 'SRM AP', 'SRM NCR',
  'Manipal Institute of Technology',
  'Thapar Institute Patiala',
  'PSG College of Technology',
  'College of Engineering Pune (COEP)',
  'Jadavpur University',
  'Anna University',
  'Delhi Technological University (DTU)',
  'Netaji Subhas University of Technology (NSUT)',
  'IIIT Delhi (Indraprastha)',
  'PEC Chandigarh',
  'Amity University', 'LPU Jalandhar', 'Chandigarh University',
  'Shiv Nadar University', 'Ashoka University', 'FLAME University',
  'Christ University Bangalore', 'St. Xavier\'s Mumbai', 'Loyola College Chennai',
  'Presidency University Kolkata', 'Hindu College Delhi', 'St. Stephen\'s College Delhi',
  'Lady Shri Ram College Delhi', 'Miranda House Delhi',
  'Symbiosis International University', 'NMIMS Mumbai',
  'DA-IICT Gandhinagar', 'DAIICT',
  'LNMIIT Jaipur', 'IIITM Gwalior',
  'BMS College of Engineering Bangalore', 'RV College of Engineering Bangalore',
  'PES University Bangalore', 'MS Ramaiah Institute Bangalore',
  'Other'
]

// ============================================================
// HELPER: Markdown Renderer
// ============================================================
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// HELPER: Score color
// ============================================================
function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-emerald-500 text-white'
  if (score >= 60) return 'bg-amber-500 text-white'
  return 'bg-red-500 text-white'
}

function getScoreBorder(score: number): string {
  if (score >= 80) return 'border-emerald-300'
  if (score >= 60) return 'border-amber-300'
  return 'border-red-300'
}

// ============================================================
// HELPER: Profile Completeness
// ============================================================
function calcProfileCompleteness(profile: StudentProfile): number {
  const fields: (keyof StudentProfile)[] = ['name', 'college', 'degree', 'currentYear', 'department', 'cgpa', 'resume', 'skills', 'careerGoals', 'preferredDomain']
  const filled = fields.filter(f => {
    const val = profile[f]
    if (typeof val === 'string') return val.trim().length > 0
    return false
  }).length
  return Math.round((filled / fields.length) * 100)
}

// ============================================================
// HELPER: Status badge styles
// ============================================================
function getStatusBadge(status: string) {
  switch (status) {
    case 'Drafted':
      return <Badge variant="outline" className="border-amber-400 text-amber-700 bg-amber-50">{status}</Badge>
    case 'Approved':
      return <Badge variant="outline" className="border-emerald-400 text-emerald-700 bg-emerald-50">{status}</Badge>
    case 'Submitted':
      return <Badge variant="outline" className="border-blue-400 text-blue-700 bg-blue-50">{status}</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

// ============================================================
// HELPER: Generate unique ID
// ============================================================
function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SKELETON LOADER FOR INTERNSHIP CARDS
// ============================================================
function InternshipSkeleton() {
  return (
    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-56" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </CardContent>
    </Card>
  )
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function Page() {
  // ---- Navigation State ----
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // ---- Profile State ----
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile)
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})

  // ---- Section collapse state ----
  const [personalOpen, setPersonalOpen] = useState(true)
  const [resumeOpen, setResumeOpen] = useState(true)
  const [skillsOpen, setSkillsOpen] = useState(true)
  const [goalsOpen, setGoalsOpen] = useState(true)
  const [prefsOpen, setPrefsOpen] = useState(true)

  // ---- Search State ----
  const [internships, setInternships] = useState<Internship[]>([])
  const [searchSummary, setSearchSummary] = useState('')
  const [searchCriteria, setSearchCriteria] = useState('')
  const [totalFound, setTotalFound] = useState(0)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [expandedInternship, setExpandedInternship] = useState<number | null>(null)

  // ---- Chat State ----
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // ---- Draft State ----
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null)
  const [draftLoading, setDraftLoading] = useState(false)
  const [draftError, setDraftError] = useState('')
  const [currentDraft, setCurrentDraft] = useState<ApplicationDraft | null>(null)
  const [editableCoverLetter, setEditableCoverLetter] = useState('')
  const [copySuccess, setCopySuccess] = useState(false)

  // ---- Applications State ----
  const [applications, setApplications] = useState<ApplicationDraft[]>([])
  const [filterStatus, setFilterStatus] = useState<string>('All')

  // ---- Agent Status ----
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ---- Inline Status Messages ----
  const [statusMessage, setStatusMessage] = useState('')

  // ---- Resume Upload State ----
  const [resumeUploading, setResumeUploading] = useState(false)
  const [resumeUploadError, setResumeUploadError] = useState('')
  const resumeFileInputRef = useRef<HTMLInputElement>(null)

  // ---- Certification Upload State ----
  const [certUploading, setCertUploading] = useState(false)
  const [certUploadError, setCertUploadError] = useState('')
  const certFileInputRef = useRef<HTMLInputElement>(null)

  // ---- College Autocomplete State ----
  const [collegeSearch, setCollegeSearch] = useState('')
  const [showCollegeSuggestions, setShowCollegeSuggestions] = useState(false)
  const collegeInputRef = useRef<HTMLDivElement>(null)

  // ============================================================
  // LOAD FROM LOCALSTORAGE
  // ============================================================
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('internai_profile')
      if (savedProfile) setProfile(JSON.parse(savedProfile))

      const savedInternships = localStorage.getItem('internai_internships')
      if (savedInternships) setInternships(JSON.parse(savedInternships))

      const savedApps = localStorage.getItem('internai_applications')
      if (savedApps) setApplications(JSON.parse(savedApps))

      const savedChat = localStorage.getItem('internai_chat')
      if (savedChat) setChatMessages(JSON.parse(savedChat))
    } catch {
      // Silently handle corrupted localStorage
    }
  }, [])

  // ============================================================
  // SAVE TO LOCALSTORAGE
  // ============================================================
  useEffect(() => {
    try {
      localStorage.setItem('internai_profile', JSON.stringify(profile))
    } catch { /* ignore */ }
  }, [profile])

  useEffect(() => {
    try {
      localStorage.setItem('internai_internships', JSON.stringify(internships))
    } catch { /* ignore */ }
  }, [internships])

  useEffect(() => {
    try {
      localStorage.setItem('internai_applications', JSON.stringify(applications))
    } catch { /* ignore */ }
  }, [applications])

  useEffect(() => {
    try {
      localStorage.setItem('internai_chat', JSON.stringify(chatMessages))
    } catch { /* ignore */ }
  }, [chatMessages])

  // ---- Scroll chat ----
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // ---- Sync collegeSearch with profile.college on load ----
  useEffect(() => {
    if (profile.college && !collegeSearch) {
      setCollegeSearch(profile.college)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.college])

  // ---- Close college dropdown on click outside ----
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (collegeInputRef.current && !collegeInputRef.current.contains(e.target as Node)) {
        setShowCollegeSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // ---- Resume Upload Handler ----
  const handleResumeUpload = useCallback(async (file: File) => {
    setResumeUploading(true)
    setResumeUploadError('')
    try {
      const result = await uploadFiles(file)
      if (result && Array.isArray(result.asset_ids) && result.asset_ids.length > 0) {
        setProfile(prev => ({ ...prev, resumeAssetId: result.asset_ids[0], resumeFileName: file.name }))
        setProfileSaved(false)
      } else {
        setResumeUploadError('Upload failed. Please try again.')
      }
    } catch {
      setResumeUploadError('Upload failed. Please try again.')
    } finally {
      setResumeUploading(false)
    }
  }, [])

  const handleRemoveResume = useCallback(() => {
    setProfile(prev => ({ ...prev, resumeAssetId: '', resumeFileName: '' }))
    setProfileSaved(false)
    if (resumeFileInputRef.current) {
      resumeFileInputRef.current.value = ''
    }
  }, [])

  // ---- Certification Upload Handler ----
  const handleCertUpload = useCallback(async (files: FileList) => {
    setCertUploading(true)
    setCertUploadError('')
    try {
      const newCertFiles: CertificationFile[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const result = await uploadFiles(file)
        if (result && Array.isArray(result.asset_ids) && result.asset_ids.length > 0) {
          newCertFiles.push({ fileName: file.name, assetId: result.asset_ids[0] })
        }
      }
      if (newCertFiles.length > 0) {
        setProfile(prev => ({
          ...prev,
          certificationFiles: [...(Array.isArray(prev.certificationFiles) ? prev.certificationFiles : []), ...newCertFiles]
        }))
        setProfileSaved(false)
      } else {
        setCertUploadError('Upload failed. Please try again.')
      }
    } catch {
      setCertUploadError('Upload failed. Please try again.')
    } finally {
      setCertUploading(false)
      if (certFileInputRef.current) {
        certFileInputRef.current.value = ''
      }
    }
  }, [])

  const handleRemoveCertFile = useCallback((assetId: string) => {
    setProfile(prev => ({
      ...prev,
      certificationFiles: Array.isArray(prev.certificationFiles) ? prev.certificationFiles.filter(f => f.assetId !== assetId) : []
    }))
    setProfileSaved(false)
  }, [])

  // ---- College Autocomplete Filtered ----
  const filteredColleges = collegeSearch.trim().length > 0
    ? INDIAN_COLLEGES.filter(c => c.toLowerCase().includes(collegeSearch.toLowerCase())).slice(0, 8)
    : []

  // ============================================================
  // COMPUTED VALUES
  // ============================================================
  const profileCompleteness = calcProfileCompleteness(profile)
  const displayInternships = sampleDataOn && internships.length === 0 ? SAMPLE_INTERNSHIPS : internships
  const displayApplications = sampleDataOn && applications.length === 0 ? SAMPLE_APPLICATIONS : applications

  const filteredApplications = displayApplications.filter(app => {
    if (filterStatus === 'All') return true
    return app.status === filterStatus
  })

  const upcomingDeadlines = displayInternships
    .filter(i => i.deadline)
    .sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
    .slice(0, 3)

  const skills = (profile.skills ?? '').split(',').map(s => s.trim()).filter(Boolean)

  // ============================================================
  // PROFILE HANDLERS
  // ============================================================
  const updateProfile = useCallback((field: string, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }))
    setProfileSaved(false)
    if (profileErrors[field]) {
      setProfileErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }, [profileErrors])

  const saveProfile = useCallback(() => {
    const errors: Record<string, string> = {}
    if (!profile.name.trim()) errors.name = 'Name is required'
    if (!profile.college.trim()) errors.college = 'College is required'
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors)
      return
    }
    setProfileErrors({})
    setProfileSaved(true)
    setStatusMessage('Profile saved successfully')
    setTimeout(() => setStatusMessage(''), 3000)
  }, [profile])

  // ============================================================
  // SEARCH HANDLER
  // ============================================================
  const handleSearch = useCallback(async () => {
    setSearchLoading(true)
    setSearchError('')
    setActiveAgentId(SEARCH_AGENT_ID)

    const message = `Find internship opportunities for a student with the following profile:
Name: ${profile.name || 'Not specified'}
College: ${profile.college || 'Not specified'}
University: ${profile.university || 'Not specified'}
Degree: ${profile.degree || 'Not specified'}
Current Year: ${profile.currentYear || 'Not specified'}
Branch/Department: ${profile.department || 'Not specified'}
CGPA: ${profile.cgpa || 'Not specified'}
10th Percentage: ${profile.tenthPercentage || 'Not specified'}
12th Percentage: ${profile.twelfthPercentage || 'Not specified'}
Skills: ${profile.skills || 'Not specified'}
Career Goals: ${profile.careerGoals || 'Not specified'}
Preferred Domain: ${profile.preferredDomain || 'Not specified'}
Location Preference: ${profile.locationPreference || 'Remote'}
Duration: ${profile.duration || '3 months'}
Paid/Unpaid: ${profile.paidPreference || 'Paid'}
Preferred Industries: ${profile.preferredIndustries || 'Any'}
Resume Summary: ${profile.resume ? profile.resume.substring(0, 500) : 'Not provided'}`

    try {
      const result = await callAIAgent(message, SEARCH_AGENT_ID)
      if (result.success) {
        const responseData = result.response?.result || result.response || {}
        const foundInternships = Array.isArray(responseData?.internships)
          ? responseData.internships
          : Array.isArray((responseData as any)?.result?.internships)
            ? (responseData as any).result.internships
            : []

        const parsedInternships: Internship[] = foundInternships.map((item: any) => ({
          company: item?.company ?? 'Unknown Company',
          role: item?.role ?? 'Unknown Role',
          location: item?.location ?? 'Not specified',
          duration: item?.duration ?? 'Not specified',
          matchScore: typeof item?.matchScore === 'number' ? item.matchScore : 0,
          matchReasoning: item?.matchReasoning ?? '',
          requirements: Array.isArray(item?.requirements) ? item.requirements : [],
          deadline: item?.deadline ?? '',
          applicationLink: item?.applicationLink ?? '',
          description: item?.description ?? '',
        }))

        setInternships(parsedInternships)
        setSearchSummary(responseData?.summary ?? (responseData as any)?.result?.summary ?? '')
        setSearchCriteria(responseData?.searchCriteria ?? (responseData as any)?.result?.searchCriteria ?? '')
        setTotalFound(typeof responseData?.totalFound === 'number' ? responseData.totalFound : (typeof (responseData as any)?.result?.totalFound === 'number' ? (responseData as any).result.totalFound : parsedInternships.length))
      } else {
        setSearchError(result.error || 'Failed to search for internships. Please try again.')
      }
    } catch (err) {
      setSearchError('An unexpected error occurred. Please try again.')
    } finally {
      setSearchLoading(false)
      setActiveAgentId(null)
    }
  }, [profile])

  // ============================================================
  // CHAT HANDLER
  // ============================================================
  const handleSendChat = useCallback(async () => {
    if (!chatInput.trim()) return
    const userMsg: ChatMessage = { role: 'user', content: chatInput.trim(), timestamp: new Date().toISOString() }
    setChatMessages(prev => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)
    setActiveAgentId(SEARCH_AGENT_ID)

    try {
      const result = await callAIAgent(userMsg.content, SEARCH_AGENT_ID)
      if (result.success) {
        const responseData = result.response?.result || result.response || {}
        const text = responseData?.summary ?? responseData?.text ?? result.response?.message ?? JSON.stringify(responseData)

        // If the response also has internships, update those
        const foundInternships = Array.isArray(responseData?.internships) ? responseData.internships : []
        if (foundInternships.length > 0) {
          const parsedInternships: Internship[] = foundInternships.map((item: any) => ({
            company: item?.company ?? 'Unknown Company',
            role: item?.role ?? 'Unknown Role',
            location: item?.location ?? 'Not specified',
            duration: item?.duration ?? 'Not specified',
            matchScore: typeof item?.matchScore === 'number' ? item.matchScore : 0,
            matchReasoning: item?.matchReasoning ?? '',
            requirements: Array.isArray(item?.requirements) ? item.requirements : [],
            deadline: item?.deadline ?? '',
            applicationLink: item?.applicationLink ?? '',
            description: item?.description ?? '',
          }))
          setInternships(parsedInternships)
          setTotalFound(typeof responseData?.totalFound === 'number' ? responseData.totalFound : parsedInternships.length)
        }

        const assistantMsg: ChatMessage = { role: 'assistant', content: typeof text === 'string' ? text : JSON.stringify(text), timestamp: new Date().toISOString() }
        setChatMessages(prev => [...prev, assistantMsg])
      } else {
        const errorMsg: ChatMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date().toISOString() }
        setChatMessages(prev => [...prev, errorMsg])
      }
    } catch {
      const errorMsg: ChatMessage = { role: 'assistant', content: 'Network error occurred. Please try again.', timestamp: new Date().toISOString() }
      setChatMessages(prev => [...prev, errorMsg])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }, [chatInput])

  // ============================================================
  // DRAFT HANDLER
  // ============================================================
  const handleDraftApplication = useCallback(async (internship: Internship) => {
    setSelectedInternship(internship)
    setCurrentScreen('draft')
    setDraftLoading(true)
    setDraftError('')
    setActiveAgentId(DRAFTER_AGENT_ID)

    const message = `Draft an application for the following internship:
Company: ${internship.company}
Role: ${internship.role}
Location: ${internship.location}
Duration: ${internship.duration}
Description: ${internship.description}
Requirements: ${Array.isArray(internship.requirements) ? internship.requirements.join(', ') : 'Not specified'}

Student Profile:
Name: ${profile.name || 'Student'}
College: ${profile.college || 'Not specified'}
University: ${profile.university || 'Not specified'}
Degree: ${profile.degree || 'Not specified'}
Current Year: ${profile.currentYear || 'Not specified'}
Branch/Department: ${profile.department || 'Not specified'}
CGPA: ${profile.cgpa || 'Not specified'}
Skills: ${profile.skills || 'Not specified'}
Career Goals: ${profile.careerGoals || 'Not specified'}
Resume: ${profile.resume ? profile.resume.substring(0, 800) : 'Not provided'}`

    try {
      const result = await callAIAgent(message, DRAFTER_AGENT_ID)
      if (result.success) {
        const responseData = result.response?.result || result.response || {}
        const coverLetter = responseData?.coverLetter ?? (responseData as any)?.result?.coverLetter ?? ''
        const fitSummary = responseData?.fitSummary ?? (responseData as any)?.result?.fitSummary ?? ''
        const talkingPoints = Array.isArray(responseData?.talkingPoints) ? responseData.talkingPoints : (Array.isArray((responseData as any)?.result?.talkingPoints) ? (responseData as any).result.talkingPoints : [])
        const suggestions = Array.isArray(responseData?.suggestions) ? responseData.suggestions : (Array.isArray((responseData as any)?.result?.suggestions) ? (responseData as any).result.suggestions : [])
        const targetCompany = responseData?.targetCompany ?? (responseData as any)?.result?.targetCompany ?? internship.company
        const targetRole = responseData?.targetRole ?? (responseData as any)?.result?.targetRole ?? internship.role

        const draft: ApplicationDraft = {
          id: generateId(),
          internship,
          coverLetter,
          fitSummary,
          talkingPoints,
          suggestions,
          targetCompany,
          targetRole,
          status: 'Drafted',
          dateCreated: new Date().toISOString().split('T')[0],
          versions: [coverLetter],
        }
        setCurrentDraft(draft)
        setEditableCoverLetter(coverLetter)
      } else {
        setDraftError(result.error || 'Failed to generate application draft. Please try again.')
      }
    } catch {
      setDraftError('An unexpected error occurred while generating the draft.')
    } finally {
      setDraftLoading(false)
      setActiveAgentId(null)
    }
  }, [profile])

  // ============================================================
  // REGENERATE HANDLER
  // ============================================================
  const handleRegenerate = useCallback(async () => {
    if (!selectedInternship) return
    setDraftLoading(true)
    setDraftError('')
    setActiveAgentId(DRAFTER_AGENT_ID)

    const message = `Please regenerate the application draft with a different approach for:
Company: ${selectedInternship.company}
Role: ${selectedInternship.role}
Description: ${selectedInternship.description}
Requirements: ${Array.isArray(selectedInternship.requirements) ? selectedInternship.requirements.join(', ') : 'Not specified'}

Student: ${profile.name || 'Student'}, ${profile.college || ''}, ${profile.degree || ''}, ${profile.department || ''}
Skills: ${profile.skills || 'Not specified'}
Goals: ${profile.careerGoals || 'Not specified'}`

    try {
      const result = await callAIAgent(message, DRAFTER_AGENT_ID)
      if (result.success) {
        const responseData = result.response?.result || result.response || {}
        const coverLetter = responseData?.coverLetter ?? (responseData as any)?.result?.coverLetter ?? ''
        const fitSummary = responseData?.fitSummary ?? (responseData as any)?.result?.fitSummary ?? ''
        const talkingPoints = Array.isArray(responseData?.talkingPoints) ? responseData.talkingPoints : []
        const suggestions = Array.isArray(responseData?.suggestions) ? responseData.suggestions : []

        if (currentDraft) {
          const updated: ApplicationDraft = {
            ...currentDraft,
            coverLetter,
            fitSummary,
            talkingPoints,
            suggestions,
            versions: [...currentDraft.versions, coverLetter],
          }
          setCurrentDraft(updated)
          setEditableCoverLetter(coverLetter)
        }
      } else {
        setDraftError(result.error || 'Failed to regenerate draft.')
      }
    } catch {
      setDraftError('An unexpected error occurred.')
    } finally {
      setDraftLoading(false)
      setActiveAgentId(null)
    }
  }, [selectedInternship, profile, currentDraft])

  // ============================================================
  // APPROVE & COPY
  // ============================================================
  const handleApproveAndCopy = useCallback(async () => {
    if (!currentDraft) return
    try {
      await navigator.clipboard.writeText(editableCoverLetter)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 3000)
    } catch {
      // fallback
    }
    const approved: ApplicationDraft = { ...currentDraft, coverLetter: editableCoverLetter, status: 'Approved' }
    setCurrentDraft(approved)
    setApplications(prev => {
      const exists = prev.findIndex(a => a.id === approved.id)
      if (exists >= 0) {
        const updated = [...prev]
        updated[exists] = approved
        return updated
      }
      return [...prev, approved]
    })
    setStatusMessage('Application approved and copied to clipboard!')
    setTimeout(() => setStatusMessage(''), 3000)
  }, [currentDraft, editableCoverLetter])

  // ============================================================
  // DOWNLOAD AS TEXT
  // ============================================================
  const handleDownload = useCallback(() => {
    if (!editableCoverLetter) return
    const blob = new Blob([editableCoverLetter], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cover-letter-${currentDraft?.targetCompany?.replace(/\s+/g, '-') || 'draft'}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [editableCoverLetter, currentDraft])

  // ============================================================
  // UPDATE APPLICATION STATUS
  // ============================================================
  const updateAppStatus = useCallback((appId: string, newStatus: 'Drafted' | 'Approved' | 'Submitted') => {
    setApplications(prev => prev.map(app => app.id === appId ? { ...app, status: newStatus } : app))
  }, [])

  // ============================================================
  // NAV ITEMS
  // ============================================================
  const navItems: { key: ScreenType; label: string; icon: React.ReactNode; hidden?: boolean }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <HiOutlineHome className="w-5 h-5" /> },
    { key: 'profile', label: 'Profile', icon: <HiOutlineUser className="w-5 h-5" /> },
    { key: 'search', label: 'Search & Match', icon: <HiOutlineSearch className="w-5 h-5" /> },
    { key: 'draft', label: 'Application Draft', icon: <HiOutlineDocumentText className="w-5 h-5" />, hidden: !selectedInternship && !currentDraft },
    { key: 'tracker', label: 'Applications', icon: <HiOutlineClipboardList className="w-5 h-5" /> },
  ]

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] text-foreground font-sans leading-relaxed">
        {/* ---- Mobile Header ---- */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-white/20 backdrop-blur-[16px] bg-white/75 sticky top-0 z-50">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <HiOutlineMenu className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold tracking-tight text-primary">InternAI</h1>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-mobile" className="text-xs text-muted-foreground">Sample</Label>
            <Switch id="sample-mobile" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
          </div>
        </div>

        <div className="flex min-h-screen">
          {/* ============================================================ */}
          {/* SIDEBAR */}
          {/* ============================================================ */}
          <aside className={`fixed md:sticky top-0 left-0 h-screen z-40 w-64 flex-shrink-0 border-r border-white/20 backdrop-blur-[16px] bg-white/75 shadow-lg transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                  <HiOutlineAcademicCap className="w-5 h-5 text-primary-foreground" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">InternAI</h1>
              </div>
              <p className="text-xs text-muted-foreground ml-12">Smart Internship Assistant</p>
            </div>

            <Separator className="mx-4 bg-border/50" />

            <nav className="p-4 space-y-1">
              {navItems.filter(n => !n.hidden).map(item => (
                <button
                  key={item.key}
                  onClick={() => { setCurrentScreen(item.key); setSidebarOpen(false) }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${currentScreen === item.key ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            <Separator className="mx-4 bg-border/50" />

            {/* Profile summary in sidebar */}
            <div className="p-4">
              <div className="p-3 rounded-xl bg-secondary/50 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <HiOutlineUser className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{profile.name || 'Set up profile'}</p>
                    <p className="text-xs text-muted-foreground truncate">{profile.college || 'College not set'}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Profile</span>
                    <span>{profileCompleteness}%</span>
                  </div>
                  <Progress value={profileCompleteness} className="h-1.5" />
                </div>
              </div>
            </div>

            {/* Sample data toggle (desktop) */}
            <div className="hidden md:block p-4">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-secondary/30">
                <Label htmlFor="sample-desktop" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-desktop" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>
            </div>

            {/* Agent Status */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/15">
              <p className="text-xs font-medium text-muted-foreground mb-2">AI Agents</p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === SEARCH_AGENT_ID ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className={activeAgentId === SEARCH_AGENT_ID ? 'text-foreground font-medium' : 'text-muted-foreground'}>Search Agent</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === DRAFTER_AGENT_ID ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className={activeAgentId === DRAFTER_AGENT_ID ? 'text-foreground font-medium' : 'text-muted-foreground'}>Drafter Agent</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Overlay for mobile */}
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
          )}

          {/* ============================================================ */}
          {/* MAIN CONTENT */}
          {/* ============================================================ */}
          <main className="flex-1 min-w-0 overflow-y-auto">
            {/* Status message bar */}
            {statusMessage && (
              <div className="sticky top-0 z-20 px-4 py-2 bg-primary/10 border-b border-primary/20 text-sm text-primary font-medium flex items-center gap-2">
                <HiOutlineCheck className="w-4 h-4" />
                {statusMessage}
              </div>
            )}

            <div className="p-4 md:p-8 max-w-7xl mx-auto">
              {/* ======================================================== */}
              {/* SCREEN 1: DASHBOARD */}
              {/* ======================================================== */}
              {currentScreen === 'dashboard' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
                    <p className="text-muted-foreground text-sm mt-1">Welcome back{profile.name ? `, ${profile.name}` : ''}. Here is your internship search overview.</p>
                  </div>

                  {/* Stat Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Internships Found</p>
                            <p className="text-3xl font-bold mt-1">{displayInternships.length}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <HiOutlineBriefcase className="w-5 h-5 text-primary" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Apps Drafted</p>
                            <p className="text-3xl font-bold mt-1">{displayApplications.length}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                            <HiOutlineDocumentText className="w-5 h-5 text-emerald-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Upcoming Deadlines</p>
                            <p className="text-3xl font-bold mt-1">{upcomingDeadlines.length}</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                            <HiOutlineCalendar className="w-5 h-5 text-amber-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Profile</p>
                            <p className="text-3xl font-bold mt-1">{profileCompleteness}%</p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <HiOutlineUser className="w-5 h-5 text-blue-600" />
                          </div>
                        </div>
                        <Progress value={profileCompleteness} className="h-1.5 mt-3" />
                      </CardContent>
                    </Card>
                  </div>

                  {/* Profile completeness prompt */}
                  {profileCompleteness < 70 && (
                    <Card className="border border-amber-200/50 backdrop-blur-[16px] bg-amber-50/50 shadow-md">
                      <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <HiOutlineLightBulb className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold">Complete your profile for better matches</p>
                          <p className="text-xs text-muted-foreground mt-0.5">A complete profile helps our AI find the most relevant internships for you.</p>
                        </div>
                        <Button size="sm" variant="outline" className="flex-shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100" onClick={() => setCurrentScreen('profile')}>
                          Complete Profile
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Internships */}
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <HiOutlineBriefcase className="w-4 h-4 text-primary" />
                          Recent Matches
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {displayInternships.length === 0 ? (
                          <div className="text-center py-6">
                            <HiOutlineSearch className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No internships found yet</p>
                            <Button size="sm" className="mt-3" onClick={() => setCurrentScreen('search')}>
                              <HiOutlineSearch className="w-4 h-4 mr-1" />
                              Find Internships
                            </Button>
                          </div>
                        ) : (
                          displayInternships.slice(0, 5).map((intern, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors cursor-pointer" onClick={() => { setCurrentScreen('search'); setExpandedInternship(idx) }}>
                              <div className={`w-8 h-8 rounded-lg ${getScoreColor(intern.matchScore)} flex items-center justify-center text-xs font-bold`}>
                                {intern.matchScore}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{intern.role}</p>
                                <p className="text-xs text-muted-foreground truncate">{intern.company} -- {intern.location}</p>
                              </div>
                              <HiOutlineChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            </div>
                          ))
                        )}
                      </CardContent>
                    </Card>

                    {/* Recent Applications */}
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <HiOutlineDocumentText className="w-4 h-4 text-primary" />
                          Recent Applications
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {displayApplications.length === 0 ? (
                          <div className="text-center py-6">
                            <HiOutlineDocumentText className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">No applications drafted yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Find internships and draft your first application</p>
                          </div>
                        ) : (
                          displayApplications.slice(0, 5).map((app, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{app.targetRole}</p>
                                <p className="text-xs text-muted-foreground truncate">{app.targetCompany} -- {app.dateCreated}</p>
                              </div>
                              {getStatusBadge(app.status)}
                            </div>
                          ))
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Quick Action */}
                  <div className="flex justify-center">
                    <Button size="lg" className="shadow-lg shadow-primary/20" onClick={() => setCurrentScreen('search')}>
                      <HiOutlineSearch className="w-5 h-5 mr-2" />
                      Find New Internships
                    </Button>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* SCREEN 2: PROFILE */}
              {/* ======================================================== */}
              {currentScreen === 'profile' && (
                <div className="space-y-6 max-w-3xl mx-auto">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Student Profile</h2>
                    <p className="text-muted-foreground text-sm mt-1">Complete your profile for more accurate internship matches.</p>
                  </div>

                  {/* Progress bar */}
                  <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Profile Completeness</span>
                        <span className="text-sm font-bold text-primary">{profileCompleteness}%</span>
                      </div>
                      <Progress value={profileCompleteness} className="h-2" />
                    </CardContent>
                  </Card>

                  {/* Personal Info */}
                  <Collapsible open={personalOpen} onOpenChange={setPersonalOpen}>
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                              <HiOutlineUser className="w-4 h-4 text-primary" />
                              Personal Information
                            </CardTitle>
                            <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${personalOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="space-y-4 pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Row 1: Full Name, College */}
                            <div className="space-y-1.5">
                              <Label htmlFor="name" className="text-xs font-medium">Full Name *</Label>
                              <Input id="name" placeholder="Rahul Sharma" value={profile.name} onChange={(e) => updateProfile('name', e.target.value)} className="bg-white/50" />
                              {profileErrors.name && <p className="text-xs text-destructive">{profileErrors.name}</p>}
                            </div>
                            <div className="space-y-1.5 relative" ref={collegeInputRef}>
                              <Label htmlFor="college" className="text-xs font-medium">College *</Label>
                              <Input
                                id="college"
                                placeholder="Search college..."
                                value={collegeSearch}
                                onChange={(e) => {
                                  setCollegeSearch(e.target.value)
                                  updateProfile('college', e.target.value)
                                  setShowCollegeSuggestions(true)
                                }}
                                onFocus={() => { if (collegeSearch.trim().length > 0) setShowCollegeSuggestions(true) }}
                                className="bg-white/50"
                                autoComplete="off"
                              />
                              {showCollegeSuggestions && filteredColleges.length > 0 && (
                                <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                  {filteredColleges.map((c, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors"
                                      onClick={() => {
                                        setCollegeSearch(c)
                                        updateProfile('college', c)
                                        setShowCollegeSuggestions(false)
                                      }}
                                    >
                                      {c}
                                    </button>
                                  ))}
                                </div>
                              )}
                              {profileErrors.college && <p className="text-xs text-destructive">{profileErrors.college}</p>}
                            </div>

                            {/* Row 2: Degree, Branch/Department */}
                            <div className="space-y-1.5">
                              <Label htmlFor="degree" className="text-xs font-medium">Degree</Label>
                              <Select value={profile.degree} onValueChange={(v) => updateProfile('degree', v)}>
                                <SelectTrigger className="bg-white/50">
                                  <SelectValue placeholder="Select degree" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="B.Tech">B.Tech</SelectItem>
                                  <SelectItem value="B.E.">B.E.</SelectItem>
                                  <SelectItem value="B.Sc">B.Sc</SelectItem>
                                  <SelectItem value="BCA">BCA</SelectItem>
                                  <SelectItem value="B.Com">B.Com</SelectItem>
                                  <SelectItem value="BBA">BBA</SelectItem>
                                  <SelectItem value="BA">BA</SelectItem>
                                  <SelectItem value="B.Des">B.Des</SelectItem>
                                  <SelectItem value="M.Tech">M.Tech</SelectItem>
                                  <SelectItem value="M.E.">M.E.</SelectItem>
                                  <SelectItem value="MCA">MCA</SelectItem>
                                  <SelectItem value="M.Sc">M.Sc</SelectItem>
                                  <SelectItem value="MBA">MBA</SelectItem>
                                  <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="department" className="text-xs font-medium">Branch / Department</Label>
                              <Input id="department" placeholder="Computer Science and Engineering" value={profile.department} onChange={(e) => updateProfile('department', e.target.value)} className="bg-white/50" />
                            </div>

                            {/* Row 3: Current Year, CGPA */}
                            <div className="space-y-1.5">
                              <Label htmlFor="currentYear" className="text-xs font-medium">Current Year</Label>
                              <Select value={profile.currentYear} onValueChange={(v) => updateProfile('currentYear', v)}>
                                <SelectTrigger className="bg-white/50">
                                  <SelectValue placeholder="Select year" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1st Year">1st Year</SelectItem>
                                  <SelectItem value="2nd Year">2nd Year</SelectItem>
                                  <SelectItem value="3rd Year">3rd Year</SelectItem>
                                  <SelectItem value="4th Year">4th Year</SelectItem>
                                  <SelectItem value="5th Year (Integrated)">5th Year (Integrated)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="cgpa" className="text-xs font-medium">CGPA (out of 10)</Label>
                              <Input id="cgpa" placeholder="8.5" value={profile.cgpa} onChange={(e) => updateProfile('cgpa', e.target.value)} className="bg-white/50" />
                            </div>

                            {/* Row 4: 10th Percentage, 12th Percentage */}
                            <div className="space-y-1.5">
                              <Label htmlFor="tenthPercentage" className="text-xs font-medium">10th Percentage/CGPA</Label>
                              <Input id="tenthPercentage" placeholder="92.5% or 9.4 CGPA" value={profile.tenthPercentage} onChange={(e) => updateProfile('tenthPercentage', e.target.value)} className="bg-white/50" />
                            </div>
                            <div className="space-y-1.5">
                              <Label htmlFor="twelfthPercentage" className="text-xs font-medium">12th Percentage/CGPA</Label>
                              <Input id="twelfthPercentage" placeholder="89.2% or 8.8 CGPA" value={profile.twelfthPercentage} onChange={(e) => updateProfile('twelfthPercentage', e.target.value)} className="bg-white/50" />
                            </div>
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>

                  {/* Resume */}
                  <Collapsible open={resumeOpen} onOpenChange={setResumeOpen}>
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                              <HiOutlineDocumentText className="w-4 h-4 text-primary" />
                              Resume
                            </CardTitle>
                            <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${resumeOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0 space-y-4">
                          {/* File Upload Area */}
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Upload Resume (PDF/DOC/DOCX)</Label>
                            <input
                              ref={resumeFileInputRef}
                              type="file"
                              accept=".pdf,.doc,.docx"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) handleResumeUpload(file)
                              }}
                            />
                            {profile.resumeFileName ? (
                              <div className="flex items-center gap-3 p-3 rounded-xl border border-emerald-300 bg-emerald-50/50">
                                <HiOutlineDocumentText className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{profile.resumeFileName}</p>
                                  <p className="text-xs text-emerald-600">Uploaded successfully</p>
                                </div>
                                <button
                                  onClick={handleRemoveResume}
                                  className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors flex-shrink-0"
                                  title="Remove file"
                                >
                                  <HiOutlineX className="w-4 h-4 text-destructive" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => resumeFileInputRef.current?.click()}
                                disabled={resumeUploading}
                                className="w-full border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {resumeUploading ? (
                                  <div className="flex flex-col items-center gap-2">
                                    <HiOutlineRefresh className="w-8 h-8 text-primary animate-spin" />
                                    <p className="text-sm text-muted-foreground">Uploading...</p>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center gap-2">
                                    <HiOutlineCloudUpload className="w-8 h-8 text-muted-foreground/50" />
                                    <p className="text-sm text-muted-foreground">Click to browse or drag and drop</p>
                                    <p className="text-xs text-muted-foreground/70">PDF, DOC, DOCX</p>
                                  </div>
                                )}
                              </button>
                            )}
                            {resumeUploadError && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <HiOutlineX className="w-3 h-3" /> {resumeUploadError}
                              </p>
                            )}
                          </div>

                          <Separator />

                          {/* Text Area */}
                          <div className="space-y-1.5">
                            <Label htmlFor="resume" className="text-xs font-medium">Or paste resume text</Label>
                            <Textarea id="resume" placeholder="Paste your resume text here..." value={profile.resume} onChange={(e) => updateProfile('resume', e.target.value)} className="min-h-[200px] bg-white/50 text-sm" />
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>

                  {/* Skills & Certifications */}
                  <Collapsible open={skillsOpen} onOpenChange={setSkillsOpen}>
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                              <HiOutlineStar className="w-4 h-4 text-primary" />
                              Skills & Certifications
                            </CardTitle>
                            <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${skillsOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="space-y-4 pt-0">
                          <div className="space-y-1.5">
                            <Label htmlFor="skills" className="text-xs font-medium">Skills (comma-separated)</Label>
                            <Input id="skills" placeholder="JavaScript, Python, React, Machine Learning" value={profile.skills} onChange={(e) => updateProfile('skills', e.target.value)} className="bg-white/50" />
                            {skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {skills.map((skill, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          <Separator />

                          <div className="space-y-1.5">
                            <Label htmlFor="certifications" className="text-xs font-medium">Certifications (comma-separated)</Label>
                            <Input id="certifications" placeholder="AWS Cloud Practitioner, Google Analytics" value={profile.certifications} onChange={(e) => updateProfile('certifications', e.target.value)} className="bg-white/50" />
                          </div>

                          {/* Certification File Upload */}
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Upload Certificates (PDF/Image)</Label>
                            <input
                              ref={certFileInputRef}
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                const files = e.target.files
                                if (files && files.length > 0) handleCertUpload(files)
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => certFileInputRef.current?.click()}
                              disabled={certUploading}
                              className="w-full border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {certUploading ? (
                                <div className="flex flex-col items-center gap-2">
                                  <HiOutlineRefresh className="w-6 h-6 text-primary animate-spin" />
                                  <p className="text-sm text-muted-foreground">Uploading...</p>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center gap-2">
                                  <HiOutlineUpload className="w-6 h-6 text-muted-foreground/50" />
                                  <p className="text-sm text-muted-foreground">Click to upload certificates</p>
                                  <p className="text-xs text-muted-foreground/70">PDF, PNG, JPG, JPEG (multiple allowed)</p>
                                </div>
                              )}
                            </button>
                            {certUploadError && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <HiOutlineX className="w-3 h-3" /> {certUploadError}
                              </p>
                            )}
                            {/* Uploaded cert files list */}
                            {Array.isArray(profile.certificationFiles) && profile.certificationFiles.length > 0 && (
                              <div className="space-y-1.5 mt-2">
                                {profile.certificationFiles.map((certFile) => (
                                  <div key={certFile.assetId} className="flex items-center gap-2 p-2 rounded-lg border border-emerald-200 bg-emerald-50/30">
                                    <HiOutlineDocumentText className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    <span className="text-xs font-medium truncate flex-1">{certFile.fileName}</span>
                                    <button
                                      onClick={() => handleRemoveCertFile(certFile.assetId)}
                                      className="p-1 rounded hover:bg-destructive/10 transition-colors flex-shrink-0"
                                      title="Remove file"
                                    >
                                      <HiOutlineX className="w-3.5 h-3.5 text-destructive" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>

                  {/* Career Goals */}
                  <Collapsible open={goalsOpen} onOpenChange={setGoalsOpen}>
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                              <HiOutlineLightBulb className="w-4 h-4 text-primary" />
                              Career Goals
                            </CardTitle>
                            <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${goalsOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="space-y-4 pt-0">
                          <div className="space-y-1.5">
                            <Label htmlFor="careerGoals" className="text-xs font-medium">Career Goals</Label>
                            <Textarea id="careerGoals" placeholder="Describe your career aspirations..." value={profile.careerGoals} onChange={(e) => updateProfile('careerGoals', e.target.value)} className="min-h-[100px] bg-white/50 text-sm" />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="preferredDomain" className="text-xs font-medium">Preferred Domain</Label>
                            <Select value={profile.preferredDomain} onValueChange={(v) => updateProfile('preferredDomain', v)}>
                              <SelectTrigger className="bg-white/50">
                                <SelectValue placeholder="Select domain" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Software Engineering">Software Engineering</SelectItem>
                                <SelectItem value="Data Science">Data Science</SelectItem>
                                <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                                <SelectItem value="Product Management">Product Management</SelectItem>
                                <SelectItem value="UX Design">UX Design</SelectItem>
                                <SelectItem value="Marketing">Marketing</SelectItem>
                                <SelectItem value="Finance">Finance</SelectItem>
                                <SelectItem value="Consulting">Consulting</SelectItem>
                                <SelectItem value="Research">Research</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>

                  {/* Internship Preferences */}
                  <Collapsible open={prefsOpen} onOpenChange={setPrefsOpen}>
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/30 transition-colors pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                              <HiOutlineBriefcase className="w-4 h-4 text-primary" />
                              Internship Preferences
                            </CardTitle>
                            <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${prefsOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="space-y-4 pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs font-medium">Location Type</Label>
                              <Select value={profile.locationPreference} onValueChange={(v) => updateProfile('locationPreference', v)}>
                                <SelectTrigger className="bg-white/50">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="remote">Remote</SelectItem>
                                  <SelectItem value="on-site">On-site</SelectItem>
                                  <SelectItem value="hybrid">Hybrid</SelectItem>
                                  <SelectItem value="any">Any</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-medium">Duration</Label>
                              <Select value={profile.duration} onValueChange={(v) => updateProfile('duration', v)}>
                                <SelectTrigger className="bg-white/50">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1 month">1 month</SelectItem>
                                  <SelectItem value="2 months">2 months</SelectItem>
                                  <SelectItem value="3 months">3 months</SelectItem>
                                  <SelectItem value="6 months">6 months</SelectItem>
                                  <SelectItem value="12 months">12 months</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-medium">Compensation</Label>
                              <Select value={profile.paidPreference} onValueChange={(v) => updateProfile('paidPreference', v)}>
                                <SelectTrigger className="bg-white/50">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="paid">Paid Only</SelectItem>
                                  <SelectItem value="unpaid">Unpaid OK</SelectItem>
                                  <SelectItem value="any">Any</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="industries" className="text-xs font-medium">Preferred Industries (comma-separated)</Label>
                            <Input id="industries" placeholder="Technology, Healthcare, Finance" value={profile.preferredIndustries} onChange={(e) => updateProfile('preferredIndustries', e.target.value)} className="bg-white/50" />
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>

                  {/* Save button */}
                  <div className="flex items-center justify-between">
                    <div>
                      {profileSaved && (
                        <span className="text-sm text-primary font-medium flex items-center gap-1">
                          <HiOutlineCheck className="w-4 h-4" /> Profile saved
                        </span>
                      )}
                    </div>
                    <Button size="lg" onClick={saveProfile} className="shadow-lg shadow-primary/20">
                      Save Profile
                    </Button>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* SCREEN 3: SEARCH & MATCH */}
              {/* ======================================================== */}
              {currentScreen === 'search' && (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">Search & Match</h2>
                      <p className="text-muted-foreground text-sm mt-1">Find internships tailored to your profile and preferences.</p>
                    </div>
                    <Button onClick={handleSearch} disabled={searchLoading} className="shadow-lg shadow-primary/20">
                      {searchLoading ? (
                        <>
                          <HiOutlineRefresh className="w-4 h-4 mr-2 animate-spin" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <HiOutlineSearch className="w-4 h-4 mr-2" />
                          Find Internships
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Active filters summary */}
                  <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-sm">
                    <CardContent className="p-3 flex flex-wrap items-center gap-2">
                      <HiOutlineFilter className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground font-medium">Active Filters:</span>
                      {profile.preferredDomain && <Badge variant="secondary" className="text-xs">{profile.preferredDomain}</Badge>}
                      {profile.locationPreference && <Badge variant="secondary" className="text-xs capitalize">{profile.locationPreference}</Badge>}
                      {profile.duration && <Badge variant="secondary" className="text-xs">{profile.duration}</Badge>}
                      {profile.paidPreference && <Badge variant="secondary" className="text-xs capitalize">{profile.paidPreference}</Badge>}
                      {skills.length > 0 && <Badge variant="secondary" className="text-xs">{skills.length} skills</Badge>}
                      {!profile.preferredDomain && !profile.skills && (
                        <span className="text-xs text-muted-foreground italic">
                          No filters set.{' '}
                          <button className="text-primary underline" onClick={() => setCurrentScreen('profile')}>Complete profile</button>
                          {' '}for better results.
                        </span>
                      )}
                    </CardContent>
                  </Card>

                  {searchError && (
                    <Card className="border border-destructive/30 bg-destructive/5">
                      <CardContent className="p-4 flex items-center gap-3">
                        <HiOutlineX className="w-5 h-5 text-destructive flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-destructive font-medium">{searchError}</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={handleSearch}>Retry</Button>
                      </CardContent>
                    </Card>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* LEFT: Results (60%) */}
                    <div className="lg:col-span-3 space-y-4">
                      {searchSummary && (
                        <Card className="border border-primary/20 bg-primary/5">
                          <CardContent className="p-4">
                            <p className="text-sm">{renderMarkdown(searchSummary)}</p>
                            {totalFound > 0 && <p className="text-xs text-muted-foreground mt-2">{totalFound} internships found{searchCriteria ? ` -- Criteria: ${searchCriteria}` : ''}</p>}
                          </CardContent>
                        </Card>
                      )}

                      {searchLoading ? (
                        <div className="space-y-4">
                          <InternshipSkeleton />
                          <InternshipSkeleton />
                          <InternshipSkeleton />
                        </div>
                      ) : displayInternships.length === 0 ? (
                        <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                          <CardContent className="p-10 text-center">
                            <HiOutlineSearch className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                            <p className="text-sm font-medium">No internships yet</p>
                            <p className="text-xs text-muted-foreground mt-1">Click "Find Internships" to search based on your profile, or use the chat to refine your search.</p>
                          </CardContent>
                        </Card>
                      ) : (
                        <ScrollArea className="h-[calc(100vh-260px)]">
                          <div className="space-y-4 pr-2">
                            {displayInternships.map((intern, idx) => (
                              <Card key={idx} className={`border backdrop-blur-[16px] bg-white/75 shadow-md transition-all duration-200 hover:shadow-lg ${expandedInternship === idx ? `border-primary/30 ${getScoreBorder(intern.matchScore)}` : 'border-white/20'}`}>
                                <CardContent className="p-5">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-sm font-bold">{intern.role}</h3>
                                        <Badge className={`text-xs ${getScoreColor(intern.matchScore)}`}>
                                          {intern.matchScore}% match
                                        </Badge>
                                      </div>
                                      <p className="text-sm font-medium text-primary mt-0.5">{intern.company}</p>
                                    </div>
                                    <button onClick={() => setExpandedInternship(expandedInternship === idx ? null : idx)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors flex-shrink-0">
                                      <HiOutlineChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${expandedInternship === idx ? 'rotate-180' : ''}`} />
                                    </button>
                                  </div>

                                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <HiOutlineLocationMarker className="w-3.5 h-3.5" />
                                      {intern.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <HiOutlineClock className="w-3.5 h-3.5" />
                                      {intern.duration}
                                    </span>
                                    {intern.deadline && (
                                      <span className="flex items-center gap-1">
                                        <HiOutlineCalendar className="w-3.5 h-3.5" />
                                        Deadline: {intern.deadline}
                                      </span>
                                    )}
                                  </div>

                                  {expandedInternship === idx && (
                                    <div className="mt-4 space-y-4 border-t border-border/50 pt-4">
                                      {intern.description && (
                                        <div>
                                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Description</p>
                                          <div className="text-sm">{renderMarkdown(intern.description)}</div>
                                        </div>
                                      )}

                                      {Array.isArray(intern.requirements) && intern.requirements.length > 0 && (
                                        <div>
                                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Requirements</p>
                                          <div className="flex flex-wrap gap-1.5">
                                            {intern.requirements.map((req, rIdx) => (
                                              <Badge key={rIdx} variant="outline" className="text-xs font-normal">{req}</Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {intern.matchReasoning && (
                                        <div>
                                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Why It Matches</p>
                                          <p className="text-sm text-muted-foreground">{intern.matchReasoning}</p>
                                        </div>
                                      )}

                                      <div className="flex flex-wrap gap-2 pt-2">
                                        <Button size="sm" onClick={() => handleDraftApplication(intern)}>
                                          <HiOutlinePencil className="w-3.5 h-3.5 mr-1" />
                                          Draft Application
                                        </Button>
                                        {intern.applicationLink && (
                                          <Button size="sm" variant="outline" asChild>
                                            <a href={intern.applicationLink} target="_blank" rel="noopener noreferrer">
                                              <HiOutlineExternalLink className="w-3.5 h-3.5 mr-1" />
                                              Apply Direct
                                            </a>
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </div>

                    {/* RIGHT: Chat (40%) */}
                    <div className="lg:col-span-2">
                      <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md h-[calc(100vh-260px)] flex flex-col">
                        <CardHeader className="pb-2 flex-shrink-0">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <HiOutlineSearch className="w-4 h-4 text-primary" />
                            Search Assistant
                          </CardTitle>
                          <CardDescription className="text-xs">Refine your search with natural language</CardDescription>
                        </CardHeader>
                        <Separator />
                        <ScrollArea className="flex-1 p-4">
                          <div className="space-y-3">
                            {chatMessages.length === 0 && (
                              <div className="text-center py-8">
                                <HiOutlineSearch className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                <p className="text-xs text-muted-foreground">Ask me to find specific types of internships, refine results, or get more details.</p>
                                <div className="mt-3 space-y-1.5">
                                  {['Find remote AI internships', 'Show me paid summer positions', 'Any startups hiring interns?'].map((suggestion, idx) => (
                                    <button key={idx} onClick={() => { setChatInput(suggestion) }} className="block w-full text-xs text-left px-3 py-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors text-muted-foreground">
                                      {suggestion}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                            {chatMessages.map((msg, idx) => (
                              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-secondary text-secondary-foreground rounded-bl-md'}`}>
                                  {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
                                </div>
                              </div>
                            ))}
                            {chatLoading && (
                              <div className="flex justify-start">
                                <div className="bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
                                  <div className="flex gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" />
                                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                                  </div>
                                </div>
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>
                        </ScrollArea>
                        <Separator />
                        <div className="p-3 flex gap-2 flex-shrink-0">
                          <Input
                            placeholder="Type a message..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat() } }}
                            disabled={chatLoading}
                            className="bg-white/50 text-sm"
                          />
                          <Button size="icon" onClick={handleSendChat} disabled={chatLoading || !chatInput.trim()}>
                            <HiOutlinePaperAirplane className="w-4 h-4 rotate-90" />
                          </Button>
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* SCREEN 4: APPLICATION DRAFT */}
              {/* ======================================================== */}
              {currentScreen === 'draft' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setCurrentScreen('search')} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                      <HiOutlineChevronRight className="w-4 h-4 rotate-180 text-muted-foreground" />
                    </button>
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">Application Draft</h2>
                      <p className="text-muted-foreground text-sm mt-0.5">Review and customize your application before submitting.</p>
                    </div>
                  </div>

                  {draftError && (
                    <Card className="border border-destructive/30 bg-destructive/5">
                      <CardContent className="p-4 flex items-center gap-3">
                        <HiOutlineX className="w-5 h-5 text-destructive flex-shrink-0" />
                        <p className="text-sm text-destructive font-medium flex-1">{draftError}</p>
                        <Button size="sm" variant="outline" onClick={handleRegenerate}>Retry</Button>
                      </CardContent>
                    </Card>
                  )}

                  {draftLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-1">
                        <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                          <CardContent className="p-5 space-y-3">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-56" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                          </CardContent>
                        </Card>
                      </div>
                      <div className="lg:col-span-2 space-y-4">
                        <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                          <CardContent className="p-5 space-y-3">
                            <Skeleton className="h-5 w-32" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-32 w-full" />
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  ) : currentDraft ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* LEFT: Internship Reference */}
                      <div className="lg:col-span-1 space-y-4">
                        <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                              <HiOutlineBriefcase className="w-4 h-4 text-primary" />
                              Target Position
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div>
                              <p className="text-sm font-bold">{currentDraft.targetRole}</p>
                              <p className="text-sm text-primary">{currentDraft.targetCompany}</p>
                            </div>
                            {selectedInternship && (
                              <>
                                <div className="text-xs text-muted-foreground space-y-1">
                                  <p className="flex items-center gap-1"><HiOutlineLocationMarker className="w-3 h-3" /> {selectedInternship.location}</p>
                                  <p className="flex items-center gap-1"><HiOutlineClock className="w-3 h-3" /> {selectedInternship.duration}</p>
                                  {selectedInternship.deadline && <p className="flex items-center gap-1"><HiOutlineCalendar className="w-3 h-3" /> Deadline: {selectedInternship.deadline}</p>}
                                </div>
                                {selectedInternship.description && (
                                  <div>
                                    <p className="text-xs font-semibold text-muted-foreground mb-1">Description</p>
                                    <p className="text-xs text-muted-foreground">{selectedInternship.description}</p>
                                  </div>
                                )}
                                {Array.isArray(selectedInternship.requirements) && selectedInternship.requirements.length > 0 && (
                                  <div>
                                    <p className="text-xs font-semibold text-muted-foreground mb-1">Requirements</p>
                                    <div className="flex flex-wrap gap-1">
                                      {selectedInternship.requirements.map((req, idx) => (
                                        <Badge key={idx} variant="outline" className="text-[10px]">{req}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </CardContent>
                        </Card>

                        {/* Fit Summary */}
                        {currentDraft.fitSummary && (
                          <Card className="border border-emerald-200/50 bg-emerald-50/30 shadow-sm">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <HiOutlineCheck className="w-4 h-4 text-emerald-600" />
                                Fit Summary
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="text-sm">{renderMarkdown(currentDraft.fitSummary)}</div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Talking Points */}
                        {Array.isArray(currentDraft.talkingPoints) && currentDraft.talkingPoints.length > 0 && (
                          <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-sm">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <HiOutlineLightBulb className="w-4 h-4 text-amber-500" />
                                Talking Points
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <ul className="space-y-1.5">
                                {currentDraft.talkingPoints.map((point, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                                    <HiOutlineChevronRight className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </CardContent>
                          </Card>
                        )}

                        {/* Suggestions */}
                        {Array.isArray(currentDraft.suggestions) && currentDraft.suggestions.length > 0 && (
                          <Card className="border border-blue-200/50 bg-blue-50/30 shadow-sm">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <HiOutlineStar className="w-4 h-4 text-blue-500" />
                                Suggestions
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <ul className="space-y-1.5">
                                {currentDraft.suggestions.map((suggestion, idx) => (
                                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                                    <HiOutlineChevronRight className="w-3 h-3 text-blue-500 mt-0.5 flex-shrink-0" />
                                    <span>{suggestion}</span>
                                  </li>
                                ))}
                              </ul>
                            </CardContent>
                          </Card>
                        )}
                      </div>

                      {/* RIGHT: Editable Draft */}
                      <div className="lg:col-span-2 space-y-4">
                        <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <HiOutlineDocumentText className="w-4 h-4 text-primary" />
                                Cover Letter
                                {(currentDraft.versions?.length ?? 0) > 1 && (
                                  <Badge variant="secondary" className="text-[10px]">v{currentDraft.versions?.length ?? 1}</Badge>
                                )}
                              </CardTitle>
                              <div className="flex items-center gap-1">
                                {getStatusBadge(currentDraft.status)}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Textarea
                              value={editableCoverLetter}
                              onChange={(e) => setEditableCoverLetter(e.target.value)}
                              className="min-h-[400px] bg-white/50 text-sm leading-relaxed font-sans"
                            />
                          </CardContent>
                          <CardFooter className="flex flex-wrap gap-2 pt-0 pb-5 px-6">
                            <Button onClick={handleApproveAndCopy} className="shadow-lg shadow-primary/20">
                              {copySuccess ? (
                                <><HiOutlineCheck className="w-4 h-4 mr-1" /> Copied!</>
                              ) : (
                                <><HiOutlineClipboardCopy className="w-4 h-4 mr-1" /> Approve & Copy</>
                              )}
                            </Button>
                            <Button variant="outline" onClick={handleRegenerate} disabled={draftLoading}>
                              <HiOutlineRefresh className={`w-4 h-4 mr-1 ${draftLoading ? 'animate-spin' : ''}`} />
                              Regenerate
                            </Button>
                            <Button variant="outline" onClick={handleDownload}>
                              <HiOutlineDownload className="w-4 h-4 mr-1" />
                              Download
                            </Button>
                          </CardFooter>
                        </Card>
                      </div>
                    </div>
                  ) : (
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-10 text-center">
                        <HiOutlineDocumentText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm font-medium">No application selected</p>
                        <p className="text-xs text-muted-foreground mt-1">Go to Search & Match and click "Draft Application" on an internship to get started.</p>
                        <Button size="sm" className="mt-4" onClick={() => setCurrentScreen('search')}>
                          <HiOutlineSearch className="w-4 h-4 mr-1" />
                          Go to Search
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* ======================================================== */}
              {/* SCREEN 5: APPLICATIONS TRACKER */}
              {/* ======================================================== */}
              {currentScreen === 'tracker' && (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">Applications Tracker</h2>
                      <p className="text-muted-foreground text-sm mt-1">Track and manage all your internship applications.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''}</Badge>
                    </div>
                  </div>

                  {/* Filter bar */}
                  <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-sm">
                    <CardContent className="p-3">
                      <Tabs value={filterStatus} onValueChange={setFilterStatus}>
                        <TabsList className="bg-secondary/50">
                          <TabsTrigger value="All" className="text-xs">All</TabsTrigger>
                          <TabsTrigger value="Drafted" className="text-xs">Drafted</TabsTrigger>
                          <TabsTrigger value="Approved" className="text-xs">Approved</TabsTrigger>
                          <TabsTrigger value="Submitted" className="text-xs">Submitted</TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </CardContent>
                  </Card>

                  {filteredApplications.length === 0 ? (
                    <Card className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-md">
                      <CardContent className="p-10 text-center">
                        <HiOutlineClipboardList className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm font-medium">No applications {filterStatus !== 'All' ? `with "${filterStatus}" status` : 'yet'}</p>
                        <p className="text-xs text-muted-foreground mt-1">Search for internships and draft applications to see them here.</p>
                        <Button size="sm" className="mt-4" onClick={() => setCurrentScreen('search')}>
                          <HiOutlineSearch className="w-4 h-4 mr-1" />
                          Find Internships
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {/* Table header (desktop) */}
                      <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <div className="col-span-3">Company</div>
                        <div className="col-span-3">Role</div>
                        <div className="col-span-1">Status</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-1">Deadline</div>
                        <div className="col-span-2">Actions</div>
                      </div>

                      <ScrollArea className="h-[calc(100vh-320px)]">
                        <div className="space-y-2 pr-2">
                          {filteredApplications
                            .sort((a, b) => {
                              const aDeadline = a.internship?.deadline ?? ''
                              const bDeadline = b.internship?.deadline ?? ''
                              if (aDeadline && bDeadline) return aDeadline > bDeadline ? 1 : -1
                              if (aDeadline) return -1
                              if (bDeadline) return 1
                              return 0
                            })
                            .map((app) => (
                            <Card key={app.id} className="border border-white/20 backdrop-blur-[16px] bg-white/75 shadow-sm hover:shadow-md transition-shadow">
                              <CardContent className="p-4">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center">
                                  <div className="md:col-span-3">
                                    <p className="text-sm font-semibold">{app.targetCompany}</p>
                                    <p className="text-xs text-muted-foreground md:hidden">{app.targetRole}</p>
                                  </div>
                                  <div className="hidden md:block md:col-span-3">
                                    <p className="text-sm">{app.targetRole}</p>
                                  </div>
                                  <div className="md:col-span-1">
                                    {getStatusBadge(app.status)}
                                  </div>
                                  <div className="md:col-span-2">
                                    <p className="text-xs text-muted-foreground">{app.dateCreated}</p>
                                  </div>
                                  <div className="md:col-span-1">
                                    <p className="text-xs text-muted-foreground">{app.internship?.deadline || '--'}</p>
                                  </div>
                                  <div className="md:col-span-2 flex items-center gap-2">
                                    <Select
                                      value={app.status}
                                      onValueChange={(v) => updateAppStatus(app.id, v as 'Drafted' | 'Approved' | 'Submitted')}
                                    >
                                      <SelectTrigger className="h-7 text-xs bg-white/50 w-[110px]">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Drafted">Drafted</SelectItem>
                                        <SelectItem value="Approved">Approved</SelectItem>
                                        <SelectItem value="Submitted">Submitted</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
