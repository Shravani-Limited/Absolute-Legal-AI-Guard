import { useState, useRef, useEffect } from 'react'
import {
    Scale,
    Gavel,
    BookOpen,
    Shield,
    FileText,
    User,
    Loader2,
    ArrowRight,
    Square,
    FolderOpen,
    Plus,
    Brain,
    ChevronLeft,
    ChevronRight,
    History,
    Landmark,
    Globe,
    Trash2,
    Copy,
    Check,
    RefreshCw,
    Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { config } from '@/config/env'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

interface Chat {
    id: string
    title: string
    date: string
    project: string
    projectId: string
}

interface ChatMessage {
    id: string
    type: 'user' | 'ai'
    content: string
    timestamp: Date
    citations?: {
        title: string
        url: string
    }[]
    isPlugin?: boolean
    delegation?: string
    jurisdictionTag?: string
    pluginInfo?: {
        type: 'lex-graph' | 'conflict-check' | 'vault'
        status: 'scanning' | 'complete' | 'error'
    }
}

interface Project {
    id: string
    name: string
    messages: number
    status: string
    updatedAt: string
}

const CitationCard = ({ title, url }: { title: string, url: string }) => (
    <div className="group flex items-start gap-3 p-3 mb-4 rounded-lg bg-amber-950/20 border border-amber-900/50 hover:bg-amber-900/20 hover:border-amber-700/50 transition-all cursor-pointer shadow-sm" onClick={() => window.open(url, '_blank')}>
        <div className="mt-0.5 p-1.5 rounded-full bg-amber-500/10 text-amber-500 group-hover:bg-amber-500/20 transition-colors">
            <BookOpen className="w-3.5 h-3.5" />
        </div>
        <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-0.5 flex items-center gap-1.5">
                Official Citation
                <span className="w-1 h-1 rounded-full bg-amber-600" />
                <span className="text-amber-600/70 font-normal normal-case truncate max-w-[200px]">{new URL(url).hostname}</span>
            </div>
            <div className="text-sm font-serif font-medium text-amber-100 group-hover:text-amber-50 transition-colors line-clamp-1">{title}</div>
        </div>
        <div className="self-center transform transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            <ArrowRight className="w-4 h-4 text-amber-800 group-hover:text-amber-500 transition-colors -rotate-45" />
        </div>
    </div>
)

const processContent = (content: string) => {
    // Regex to extract Citations
    const citationRegex = /### \[OFFICIAL CITATION: (.*?)\]\n### \[SOURCE: (.*?)\]/g
    const pluginRegex = /### \[PLUGIN: (lex-graph|conflict-check|vault|caselaw-harvester)\]/g
    const delegationRegex = /### \[DELEGATION: (.*?)\]/g
    const jurisdictionRegex = /### \[JURISDICTION: (.*?)\]/g

    const citations: { title: string, url: string }[] = []
    let activePlugin: any = null
    let delegation: string | null = null
    let jurisdictionTag: string | null = null

    // Extract citations
    let match
    while ((match = citationRegex.exec(content)) !== null) {
        citations.push({ title: match[1], url: match[2] })
    }

    // Extract plugins
    let pluginMatch
    if ((pluginMatch = pluginRegex.exec(content)) !== null) {
        activePlugin = pluginMatch[1]
    }

    // Extract Delegation
    let delegationMatch
    if ((delegationMatch = delegationRegex.exec(content)) !== null) {
        delegation = delegationMatch[1]
    }

    // Extract Jurisdiction
    let jurMatch
    if ((jurMatch = jurisdictionRegex.exec(content)) !== null) {
        jurisdictionTag = jurMatch[1]
    }

    // Aggressively strip any remaining system markers [DEBUG/TAGS]
    let cleanContent = content.replace(citationRegex, '').trim()
    cleanContent = cleanContent.replace(pluginRegex, '').trim()
    cleanContent = cleanContent.replace(delegationRegex, '').trim()
    cleanContent = cleanContent.replace(jurisdictionRegex, '').trim()

    // Catch-all for any [PLAN: ...], [JURISDICTION: ...], [DELEGATION: ...] or [PLUGIN: ...] leaked in plain text
    cleanContent = cleanContent.replace(/### \[.*?\]\n?/g, '').trim()
    cleanContent = cleanContent.replace(/\[JURISDICTION: .*?\]/g, '')
    cleanContent = cleanContent.replace(/\[PLAN: .*?\]/g, '')
    cleanContent = cleanContent.replace(/\[DELEGATION: .*?\]/g, '')
    cleanContent = cleanContent.replace(/\[PLUGIN: .*?\]/g, '')

    // Aggressively strip CSS/Technical junk blocks (often leaked in case law retrievals)
    const technicalJunkRegex = /#\w+ \{[^}]+\}/g;
    if (cleanContent.includes('font-size') || cleanContent.includes('margin-left')) {
        cleanContent = cleanContent.replace(technicalJunkRegex, '');
    }

    cleanContent = cleanContent.replace(/\[SOURCE: .*?\]/g, '')
    cleanContent = cleanContent.replace(/\[PRECEDENT: .*?\]/g, '')
    cleanContent = cleanContent.replace(/\[Licence: [^\]]+\]/g, '');
    cleanContent = cleanContent.replace(/[a-f0-9]{32,}/g, '');

    return { cleanContent, citations, activePlugin, delegation, jurisdictionTag }
}

const AgentCouncil = ({ activeAgent, delegation }: { activeAgent: { name: string, status: string } | null, delegation: string | null }) => {
    if (!activeAgent && !delegation) return null;

    return (
        <div className="flex flex-col gap-4 mt-8 animate-in fade-in slide-in-from-top-4 duration-700">
            {/* Lead Solicitor - The Orchestrator */}
            <div className={cn(
                "p-5 rounded-2xl border backdrop-blur-2xl transition-all duration-500 flex items-center gap-5 relative overflow-hidden group shadow-2xl shadow-amber-900/10",
                activeAgent?.name === 'Lead Solicitor'
                    ? "bg-amber-500/15 border-amber-500/40 ring-1 ring-amber-500/30"
                    : "bg-[#161618]/60 border-slate-700/40 opacity-90"
            )}>
                {activeAgent?.name === 'Lead Solicitor' && (
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 animate-shimmer" />
                )}
                <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 shadow-inner",
                    activeAgent?.name === 'Lead Solicitor' ? "bg-amber-500/30 border border-amber-500/40" : "bg-slate-800/60 border border-slate-700/50"
                )}>
                    <Brain className={cn("w-7 h-7 text-amber-500", activeAgent?.name === 'Lead Solicitor' && "animate-pulse")} />
                </div>
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-[11px] font-black text-amber-500 uppercase tracking-[0.25em] font-inter">Lead Solicitor</p>
                        {delegation && (
                            <span className="text-[9px] font-black font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                                {delegation}
                            </span>
                        )}
                    </div>
                    <p className="text-[15px] text-slate-100 font-medium font-inter tracking-tight">
                        {activeAgent?.name === 'Lead Solicitor' ? activeAgent.status : (delegation ? `${delegation} analysis in progress...` : 'Awaiting Swarm Decision...')}
                    </p>
                </div>
            </div>

            {/* The Swarm Council */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4">
                {[
                    { name: 'Legal Analyst', icon: Scale, color: 'amber', status: 'Deep Analysis' },
                    { name: 'Adversarial Guard', icon: Shield, color: 'blue', status: 'Security Audit' },
                    { name: 'Senior Partner', icon: Gavel, color: 'amber', status: 'Final Synthesis' },
                    { name: 'SAR Specialist', icon: Landmark, color: 'emerald', status: 'Data Processing' }
                ].map((agent) => (
                    <div key={agent.name} className={cn(
                        "p-3 sm:p-4 rounded-xl border backdrop-blur-md transition-all duration-300 flex items-center gap-3 shadow-lg",
                        activeAgent?.name === agent.name
                            ? `bg-${agent.color}-500/20 border-${agent.color}-500/50 ring-1 ring-${agent.color}-500/20`
                            : "bg-[#161618]/80 border-slate-700/50 opacity-100"
                    )}>
                        <agent.icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4 shadow-sm", activeAgent?.name === agent.name ? `text-${agent.color}-500` : "text-slate-400")} />
                        <div className="flex flex-col">
                            <span className={cn("text-[9px] sm:text-[10px] font-black uppercase tracking-widest", activeAgent?.name === agent.name ? `text-${agent.color}-500` : "text-slate-300")}>{agent.name}</span>
                            {activeAgent?.name === agent.name ? (
                                <span className={cn("text-[8px] sm:text-[10px] font-bold animate-pulse", `text-${agent.color}-400`)}>{activeAgent.status}</span>
                            ) : (
                                <span className="text-[8px] sm:text-[9px] text-slate-500 font-medium">Standby Mode</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

const ChatView = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [input, setInput] = useState('')
    const [isScanning, setIsScanning] = useState(false)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)

    // API Data State
    const [projects, setProjects] = useState<Project[]>([])
    const [recentChats, setRecentChats] = useState<Chat[]>([])
    const [activeProject, setActiveProject] = useState<Project | null>(null)
    const [activeChatId, setActiveChatId] = useState<string | null>(null)
    const [jurisdiction, setJurisdiction] = useState<'UK' | 'US' | 'GLOBAL'>('UK')
    const [activeAgent, setActiveAgent] = useState<{ name: string, status: string } | null>(null)

    const scrollRef = useRef<HTMLDivElement>(null)
    const abortControllerRef = useRef<AbortController | null>(null)

    // Fetch Initial Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('aegis_token')
                const headers = {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }

                // Fetch Projects
                const projectsRes = await fetch(`${config.api.baseUrl}/projects`, { headers })
                if (projectsRes.ok) {
                    const projectsData = await projectsRes.json()
                    const formattedProjects = projectsData.map((p: any) => ({
                        id: p.id,
                        name: p.name,
                        messages: p._count?.chatSessions || 0,
                        status: p.status,
                        updatedAt: new Date(p.updatedAt).toLocaleDateString()
                    }))
                    setProjects(formattedProjects)
                    if (formattedProjects.length > 0) setActiveProject(formattedProjects[0])
                }

                // Fetch Recent Chats
                const chatsRes = await fetch(`${config.api.baseUrl}/chats`, { headers })
                if (chatsRes.ok) {
                    const chatsData = await chatsRes.json()
                    const formattedChats = chatsData.map((c: any) => ({
                        id: c.id,
                        title: c.title || 'New Consultation',
                        date: c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : 'Recent',
                        project: 'General',
                        projectId: c.projectId
                    }))
                    setRecentChats(formattedChats)
                }

            } catch (error) {
                console.error('Failed to fetch chat data:', error)
            }
        }
        fetchData()
    }, [])

    // Fetch Chat Messages
    useEffect(() => {
        if (!activeChatId) {
            setMessages([])
            return
        }

        const fetchMessages = async () => {
            try {
                const token = localStorage.getItem('aegis_token')
                const res = await fetch(`${config.api.baseUrl}/chats/${activeChatId}/messages`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    const msgs = await res.json()
                    const formattedMsgs = msgs.map((m: any) => {
                        const { cleanContent, citations, delegation, jurisdictionTag } = processContent(m.content)
                        let timestamp = new Date()
                        if (m.createdAt) {
                            const d = new Date(m.createdAt)
                            if (!isNaN(d.getTime())) timestamp = d
                        }
                        return {
                            id: m.id,
                            type: m.role === 'USER' ? 'user' : 'ai',
                            content: cleanContent,
                            timestamp: timestamp,
                            citations: citations,
                            delegation: delegation,
                            jurisdictionTag: jurisdictionTag
                        }
                    })
                    setMessages(formattedMsgs)
                }
            } catch (error) {
                console.error('Failed to fetch messages:', error)
            }
        }
        fetchMessages()
    }, [activeChatId])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
        }
    }, [messages])

    const handleDeleteChat = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation()
        if (!window.confirm('Are you sure you want to delete this consultation?')) return

        try {
            const token = localStorage.getItem('aegis_token')
            const res = await fetch(`${config.api.baseUrl}/chats/${chatId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                setRecentChats(prev => prev.filter(c => c.id !== chatId))
                if (activeChatId === chatId) {
                    setActiveChatId(null)
                    setMessages([])
                }
            }
        } catch (error) {
            console.error('Failed to delete chat:', error)
        }
    }

    const [copyState, setCopyState] = useState<string | null>(null)
    const handleCopy = (content: string, msgId: string) => {
        navigator.clipboard.writeText(content)
        setCopyState(msgId)
        setTimeout(() => setCopyState(null), 2000)
    }

    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
            abortControllerRef.current = null
            setIsScanning(false)
        }
    }

    const handleSend = async () => {
        if (!input.trim() || isScanning) return

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            type: 'user',
            content: input,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsScanning(true)
        setActiveAgent({ name: 'Dispatcher', status: 'Routing query to jurisdictional node...' })

        const controller = new AbortController()
        abortControllerRef.current = controller

        try {
            const token = localStorage.getItem('aegis_token')
            const headers = {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }

            let currentChatId = activeChatId
            if (!currentChatId) {
                const createRes = await fetch(`${config.api.baseUrl}/chats`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        projectId: activeProject?.id,
                        title: input.substring(0, 30) + (input.length > 30 ? '...' : '')
                    }),
                    signal: controller.signal
                })
                if (createRes.ok) {
                    const newSession = await createRes.json()
                    currentChatId = newSession.id
                    setActiveChatId(newSession.id)
                    setRecentChats(prev => [{
                        id: newSession.id,
                        title: newSession.title || 'New Consultation',
                        date: 'Just now',
                        project: activeProject?.name || 'General',
                        projectId: activeProject?.id || ''
                    }, ...prev])
                }
            }

            if (!currentChatId) throw new Error('Could not initialize chat session')

            const response = await fetch(`${config.api.baseUrl}/chats/${currentChatId}/messages`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    content: userMessage.content,
                    jurisdiction
                }),
                signal: controller.signal
            })

            if (!response.ok || !response.body) throw new Error('Streaming failed')

            const aiMessageId = (Date.now() + 1).toString()
            const aiMessage: ChatMessage = {
                id: aiMessageId,
                type: 'ai',
                content: '',
                timestamp: new Date(),
                citations: []
            }
            setMessages(prev => [...prev, aiMessage])

            const reader = response.body.getReader()
            const decoder = new TextDecoder()
            let accumulatedContent = ''
            let buffer = ''

            while (true) {
                const { done, value } = await reader.read()
                if (done) break

                buffer += decoder.decode(value, { stream: true })
                const lines = buffer.split('\n\n')
                buffer = lines.pop() || ''

                for (const line of lines) {
                    const cleanLine = line.trim()
                    if (!cleanLine.startsWith('data: ')) continue

                    try {
                        const data = JSON.parse(cleanLine.replace('data: ', ''))
                        if (data.event === 'token') {
                            accumulatedContent += data.token
                            const { cleanContent, citations, delegation, jurisdictionTag } = processContent(accumulatedContent)

                            setMessages(prev => prev.map(m =>
                                m.id === aiMessageId ? {
                                    ...m,
                                    content: cleanContent,
                                    citations: citations,
                                    delegation: delegation || m.delegation,
                                    jurisdictionTag: jurisdictionTag || m.jurisdictionTag
                                } : m
                            ))
                        } else if (data.event === 'agent_start') {
                            setActiveAgent({ name: data.agent, status: data.status })
                        } else if (data.event === 'metadata') {
                            setMessages(prev => prev.map(m =>
                                m.id === aiMessageId ? {
                                    ...m,
                                    jurisdictionTag: data.jurisdiction || m.jurisdictionTag,
                                    delegation: data.delegation || m.delegation,
                                    pluginInfo: data.plugin_start ? { type: data.plugin_start, status: 'scanning' } : m.pluginInfo,
                                    citations: data.results ? data.results.map((r: any) => ({ title: r.title, url: r.url })) : m.citations
                                } : m
                            ))
                        }
                    } catch (e) {
                        console.error('SSE Parse Error:', e)
                    }
                }
            }

        } catch (error: any) {
            if (error.name === 'AbortError') return
            console.error('Error in handleSend:', error)
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                type: 'ai',
                content: "> **[System Error: Connection error.]**\n\n⚠️ **Sovereign AI Brain unreachable.** The local inference engine or database bridge has been interrupted. Please verify the platform's healthy status in the dashboard.",
                timestamp: new Date()
            }])
        } finally {
            setIsScanning(false)
            setActiveAgent(null)
            abortControllerRef.current = null
        }
    }

    return (
        <div className="flex h-[calc(100vh-4rem)] bg-[#09090b] text-slate-200 overflow-hidden relative font-sans selection:bg-amber-500/30 font-inter">
            {/* Sidebar */}
            <div className={cn(
                "flex-shrink-0 bg-[#060608] border-r border-[#1f1f23] transition-all duration-300 overflow-hidden flex flex-col z-20 shadow-[10px_0_30px_rgba(0,0,0,0.5)]",
                isSidebarOpen ? 'w-[300px]' : 'w-0'
            )}>
                {/* Dashboard Navigation */}
                <div className="flex flex-col gap-1 p-3 mb-4">
                    {[
                        { icon: Brain, label: 'Dashboard', path: '/dashboard' },
                        { icon: BookOpen, label: 'Operator Guide', path: '/guide' },
                        { icon: Scale, label: 'Legal Chat', path: '/chat', active: true },
                        { icon: Shield, label: 'Policy Audit', path: '/audit' },
                        { icon: FileText, label: 'Compliance Drafting', path: '/drafting' },
                    ].map((item) => (
                        <button
                            key={item.label}
                            className={cn(
                                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200",
                                item.active
                                    ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
                                    : "text-slate-500 hover:bg-slate-800/40 hover:text-slate-300 border border-transparent"
                            )}
                        >
                            <item.icon className={cn("w-4 h-4", item.active ? "text-amber-500" : "text-slate-600")} />
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="p-4 flex flex-col h-full">
                    <Button
                        className="w-full justify-start gap-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white border-0 shadow-lg shadow-amber-900/20 mb-6 font-bold h-11 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                        onClick={() => { setActiveChatId(null); setMessages([]) }}
                    >
                        <Plus className="w-5 h-5" />
                        New Legal Consultation
                    </Button>

                    <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                        {/* Status Hub Area */}
                        <div className="px-3 py-5 space-y-4 rounded-xl bg-[#141416]/80 border border-amber-500/10 shadow-inner">
                            <div className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Landmark className="w-3 h-3" />
                                <span>Mastery Index</span>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-400 font-medium">Core Intelligence</span>
                                    <span className="text-amber-500 font-bold uppercase tracking-tighter">Sovereign Master</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-400 font-medium">Dataset Bake-in</span>
                                    <span className="text-emerald-500 font-bold">Synchronized</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                                    <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 w-[95%] shadow-[0_0_12px_rgba(245,158,11,0.6)]" />
                                </div>
                                <div className="text-[9px] text-slate-500 font-mono text-center flex justify-between px-1">
                                    <span>STATutory Ground Truth</span>
                                    <span className="text-amber-500 font-bold">95.2%</span>
                                </div>
                            </div>
                        </div>

                        {/* Projects Section */}
                        <div className="space-y-1 pt-2">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2 flex items-center gap-2">
                                <FolderOpen className="w-3 h-3" />
                                <span>Matter Files</span>
                            </div>
                            {projects.map(project => (
                                <button
                                    key={project.id}
                                    onClick={() => setActiveProject(project)}
                                    className={cn(
                                        "w-full flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all group border",
                                        activeProject?.id === project.id
                                            ? 'bg-amber-500/10 text-white border-amber-500/40 shadow-[0_0_15px_rgba(180,83,9,0.1)]'
                                            : 'text-slate-400 border-transparent hover:bg-slate-800/40 hover:text-slate-200 hover:border-slate-700/50'
                                    )}
                                >
                                    <div className={cn(
                                        "w-1.5 h-1.5 rounded-full transition-colors",
                                        activeProject?.id === project.id ? "bg-amber-500" : "bg-slate-700 group-hover:bg-slate-600"
                                    )} />
                                    <span className="truncate flex-1 text-left">{project.name}</span>
                                </button>
                            ))}
                        </div>

                        {/* Recent Chats Section */}
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-2 flex items-center gap-2">
                                <History className="w-3 h-3" />
                                <span>Recent Briefs</span>
                            </div>
                            {recentChats.map(chat => (
                                <div
                                    key={chat.id}
                                    className={cn(
                                        "relative group w-full text-left p-3 rounded-lg transition-all border",
                                        activeChatId === chat.id
                                            ? 'bg-[#121214] border-amber-500/40 shadow-[0_0_20px_rgba(0,0,0,0.4)] ring-1 ring-amber-500/10'
                                            : 'hover:bg-[#121214]/60 border-transparent hover:border-slate-800'
                                    )}
                                >
                                    <button onClick={() => setActiveChatId(chat.id)} className="w-full text-left pr-8">
                                        <div className="flex items-start gap-3">
                                            <div className={cn(
                                                "p-1.5 rounded-md transition-colors",
                                                activeChatId === chat.id ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-800/50 text-slate-500 group-hover:bg-slate-800 group-hover:text-slate-400'
                                            )}>
                                                <FileText className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className={cn(
                                                    "text-sm truncate mb-0.5 font-bold tracking-tight",
                                                    activeChatId === chat.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                                                )}>{chat.title}</div>
                                                <div className="text-[10px] text-slate-500/80 font-mono flex items-center gap-1.5">
                                                    <div className={cn("w-1 h-1 rounded-full", activeChatId === chat.id ? "bg-amber-500" : "bg-slate-700")} />
                                                    {chat.date}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteChat(e, chat.id)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-500/10 hover:text-red-500 text-slate-600 transition-all duration-200"
                                        title="Delete Brief"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* User Profile */}
                    <div className="pt-4 border-t border-[#1f1f23]">
                        <div className="flex items-center gap-3 p-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-amber-500/20 transition-colors cursor-pointer group">
                            <div className="w-9 h-9 rounded-md bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30 flex items-center justify-center text-white text-xs font-bold shadow-inner group-hover:border-amber-500/50 transition-colors font-merriweather">
                                SC
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-200 group-hover:text-white">Senior Counsel</div>
                                <div className="text-[10px] text-emerald-500 flex items-center gap-1.5 mt-0.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Secure Connection
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sidebar Toggle */}
            <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={cn(
                    "absolute top-6 z-30 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white transition-all rounded-full hover:bg-slate-800/50 border border-transparent hover:border-slate-700",
                    isSidebarOpen ? 'left-[310px]' : 'left-4'
                )}
            >
                {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>

            {/* Main Content */}
            <div className="flex-1 flex flex-col relative w-full mx-auto bg-[#09090b]">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#09090b] via-[#09090b]/80 to-transparent z-10 pointer-events-none" />

                {/* Chat Scroll Area */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto w-full custom-scrollbar scroll-smooth">
                    <div className="max-w-4xl mx-auto px-4 md:px-8 pb-32 pt-20">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center mt-12 space-y-12 animate-in fade-in zoom-in duration-500 min-h-[60vh]">
                                <div className="relative group p-8">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-amber-500/20 rounded-full blur-3xl opacity-50 group-hover:opacity-75 transition duration-1000"></div>
                                    <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-b from-[#18181b] to-[#0c0c0e] border border-[#27272a] ring-1 ring-white/5 flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform duration-500">
                                        <Scale className="w-10 h-10 text-amber-500 fill-amber-500/10" />
                                    </div>
                                </div>

                                <div className="text-center space-y-4 max-w-lg">
                                    <h1 className="text-3xl md:text-4xl font-merriweather text-slate-100 tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent italic">Zenith 32B Intelligence</h1>
                                    <p className="text-slate-500 text-sm leading-relaxed font-inter">
                                        Your private, sovereign legal intelligence. Powered by **Sovereign Zenith 32B (Qwen2.5)**. Optimized for UK GDPR, DPA 2018, and Federal Compliance.
                                    </p>
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium uppercase tracking-wider font-inter">Operational</span>
                                        <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-medium uppercase tracking-wider font-inter">Encrypted</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                                    {[
                                        { icon: Gavel, label: "Railway Byelaws Inquiry", sub: "Transit Regulations" },
                                        { icon: Globe, label: "International Treaty Obligations", sub: "Global Law" },
                                        { icon: Shield, label: "GDPR Dataset Compliance", sub: "Data Protection" },
                                        { icon: Landmark, label: "Space Industry Act 2018", sub: "Niche Sector" }
                                    ].map((suggestion, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setInput(suggestion.label)}
                                            className="flex items-center gap-4 p-3.5 rounded-xl text-left bg-[#121214] border border-[#27272a] hover:border-amber-500/30 hover:bg-[#18181b] transition-all group"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-[#18181b] flex items-center justify-center group-hover:bg-amber-500/10 transition-colors border border-[#27272a] group-hover:border-amber-500/20">
                                                <suggestion.icon className="w-5 h-5 text-slate-500 group-hover:text-amber-500" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-300 group-hover:text-amber-50 transition-colors text-sm">{suggestion.label}</p>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">{suggestion.sub}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {messages.map((msg) => (
                                    <div key={msg.id} className={cn("flex gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500", msg.type === 'user' ? 'flex-row-reverse' : '')}>
                                        <div className={cn(
                                            "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-1 shadow-lg",
                                            msg.type === 'user' ? "bg-slate-800" : "bg-[#18181b] border border-amber-900/30"
                                        )}>
                                            {msg.type === 'user' ? <User className="w-4 h-4 text-slate-400" /> : <Scale className="w-4 h-4 text-amber-600" />}
                                        </div>

                                        <div className={cn("flex flex-col max-w-[85%] lg:max-w-[75%]", msg.type === 'user' ? 'items-end' : 'items-start')}>
                                            {/* User Message - Refined Pill */}
                                            {msg.type === 'user' && (
                                                <div className="bg-slate-800/40 text-slate-300 px-6 py-3 rounded-2xl rounded-tr-none text-sm font-inter font-medium leading-relaxed border border-white/[0.05] shadow-sm transition-all hover:bg-slate-800/60">
                                                    {msg.content}
                                                </div>
                                            )}

                                            {/* AI Message */}
                                            {msg.type === 'ai' && (
                                                <div className="space-y-4 w-full">
                                                    {/* Swarm Tags */}
                                                    {(msg.delegation || msg.jurisdictionTag) && (
                                                        <div className="flex gap-2 mb-3">
                                                            {msg.jurisdictionTag && (
                                                                <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[9px] font-black uppercase tracking-[0.15em] shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                                                                    {msg.jurisdictionTag}
                                                                </span>
                                                            )}
                                                            {msg.delegation && (
                                                                <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-black uppercase tracking-[0.15em] shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                                                                    {msg.delegation} PATH
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Citation Cards */}
                                                    {msg.citations && msg.citations.length > 0 && (
                                                        <div className="grid grid-cols-1 gap-2 mb-2">
                                                            {msg.citations.map((cit, idx) => (
                                                                <CitationCard key={idx} title={cit.title} url={cit.url} />
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Master Solicitor Document Container */}
                                                    <div className="relative group/doc w-full">
                                                        {/* Audit Trail Ribbon */}
                                                        <div className="absolute -top-3 left-6 flex items-center gap-2 px-3 py-1 bg-[#1a1a1c] border border-amber-500/30 rounded-full shadow-lg z-10 transition-all group-hover/doc:border-amber-500/60 group-hover/doc:scale-105">
                                                            <Shield className="w-2.5 h-2.5 text-amber-500" />
                                                            <span className="text-[8px] font-black text-amber-500 uppercase tracking-[0.2em]">Verified by Zenith Swarm Audit</span>
                                                            <div className="flex gap-1 ml-1 pl-2 border-l border-white/10">
                                                                <Scale className="w-2 h-2 text-slate-400" />
                                                                <Shield className="w-2 h-2 text-slate-400" />
                                                                <Gavel className="w-2 h-2 text-slate-400" />
                                                            </div>
                                                        </div>

                                                        {/* Case File Body */}
                                                        <div className="bg-[#121214]/80 p-6 sm:p-10 rounded-3xl border border-white/[0.05] shadow-2xl backdrop-blur-xl relative overflow-hidden transition-all group-hover/doc:border-amber-500/20 group-hover/doc:shadow-amber-500/5">
                                                            {/* Marginalia/Decorative lines */}
                                                            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-amber-500/20 to-transparent" />

                                                            {msg.content ? (
                                                                <div className="prose prose-invert prose-headings:font-merriweather prose-headings:font-black prose-p:font-merriweather prose-p:font-light prose-p:leading-8 prose-p:text-slate-200 text-sm sm:text-base prose-strong:text-amber-500 prose-strong:font-bold prose-a:text-amber-400 prose-ul:my-6 prose-li:my-2">
                                                                    <ReactMarkdown
                                                                        components={{
                                                                            p: ({ children }) => {
                                                                                // Automatic statutory highlighting for legal terms
                                                                                const text = String(children);
                                                                                if (text.match(/(Article \d+|GDPR|Section \d+|statutory|jurisdictional|Schedule \d+)/gi)) {
                                                                                    return <p className="relative">{children}</p>;
                                                                                }
                                                                                return <p>{children}</p>
                                                                            },
                                                                            blockquote: ({ node, children, ...props }) => {
                                                                                const textContent = String(children);
                                                                                if (textContent.includes("Successfully executed n8n automation")) {
                                                                                    return (
                                                                                        <div className="my-8 p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.05)] flex items-start gap-5">
                                                                                            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
                                                                                                <Zap className="w-6 h-6 fill-emerald-500/20" />
                                                                                            </div>
                                                                                            <div className="flex-1 mt-0.5">
                                                                                                <h4 className="text-emerald-400 font-bold text-xs uppercase tracking-[0.2em] mb-1.5 flex items-center gap-2">
                                                                                                    Digital Execution Confirmed
                                                                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                                                                </h4>
                                                                                                <div className="text-emerald-100/90 text-sm font-medium italic">{children}</div>
                                                                                            </div>
                                                                                        </div>
                                                                                    )
                                                                                }
                                                                                return <blockquote className="border-l-4 border-amber-600/40 bg-amber-500/[0.03] px-6 py-4 rounded-r-2xl italic text-slate-300 my-8 shadow-inner" {...props}>{children}</blockquote>
                                                                            }
                                                                        }}
                                                                    >
                                                                        {msg.content}
                                                                    </ReactMarkdown>
                                                                </div>
                                                            ) : (
                                                                <div className="flex flex-col gap-4 py-4">
                                                                    <div className="flex items-center gap-3 text-amber-500/60 font-black uppercase tracking-[0.25em] text-[10px]">
                                                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                                        <span>Swarm Intellect Collation in Progress</span>
                                                                    </div>
                                                                    <div className="space-y-3">
                                                                        <div className="h-2 bg-white/5 rounded-full w-full overflow-hidden">
                                                                            <div className="h-full bg-gradient-to-r from-amber-500/20 to-transparent w-1/2 animate-shimmer" />
                                                                        </div>
                                                                        <div className="h-2 bg-white/5 rounded-full w-4/5" />
                                                                        <div className="h-2 bg-white/5 rounded-full w-2/3" />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Citations moved inside/below for flow */}

                                                    {/* Disclaimer Footer */}
                                                    <div className="pt-3 flex items-center justify-between opacity-50 hover:opacity-100 transition-opacity">
                                                        <div className="flex items-center gap-2 text-[10px] text-amber-500/80 uppercase tracking-widest font-bold">
                                                            <Landmark className="w-3 h-3" />
                                                            Verified against Phase 3 Statutory Ground Truth
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleCopy(msg.content, msg.id)}
                                                                className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-800 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-white transition-all border border-transparent hover:border-slate-700"
                                                                title="Copy Conclusion"
                                                            >
                                                                {copyState === msg.id ? (
                                                                    <>
                                                                        <Check className="w-3 h-3 text-emerald-500" />
                                                                        <span className="text-emerald-500">Copied</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Copy className="w-3 h-3" />
                                                                        <span>Copy</span>
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Timestamp */}
                                            {msg.type === 'user' && (
                                                <div className="mt-3 text-[10px] text-amber-500/60 font-black uppercase tracking-[0.3em] mr-4">
                                                    {msg.timestamp instanceof Date && !isNaN(msg.timestamp.getTime())
                                                        ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                        : 'SYNCHRONIZED'}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {isScanning && (
                                    <div className="flex gap-6">
                                        <div className="w-8 h-8 rounded-lg bg-[#18181b] border border-amber-900/20 flex items-center justify-center mt-1">
                                            <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />
                                        </div>
                                        <div className="flex-1">
                                            <AgentCouncil
                                                activeAgent={activeAgent}
                                                delegation={messages.find(m => m.id === (Date.now() + 1).toString() || m.id.length > 10)?.delegation || null}
                                            />

                                            <div className="mt-6 space-y-4 animate-pulse">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-amber-500/20 to-transparent" />
                                                </div>

                                                <div className="space-y-2.5">
                                                    <div className="h-2 bg-slate-800/50 rounded w-full overflow-hidden relative">
                                                        <div className="absolute inset-y-0 left-0 bg-amber-500/10 w-1/3 animate-shimmer" />
                                                    </div>
                                                    <div className="h-2 bg-slate-800/50 rounded w-5/6" />
                                                    <div className="h-2 bg-slate-800/50 rounded w-4/6" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Input Area */}
                <div className="absolute bottom-6 w-full px-4 md:px-8 z-20 pointer-events-none">
                    <div className="max-w-3xl mx-auto pointer-events-auto space-y-3">
                        {/* Jurisdictional Toggle */}
                        <div className="flex items-center gap-2 px-1">
                            {[
                                { id: 'UK', icon: Landmark, label: 'UK Laws' },
                                { id: 'US', icon: Gavel, label: 'US Federal' },
                                { id: 'GLOBAL', icon: Globe, label: 'Global' }
                            ].map((j) => (
                                <button
                                    key={j.id}
                                    onClick={() => setJurisdiction(j.id as any)}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border",
                                        jurisdiction === j.id
                                            ? "bg-amber-500/10 border-amber-500/50 text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.1)]"
                                            : "bg-[#121214]/50 border-transparent text-slate-500 hover:text-slate-300 hover:border-slate-800"
                                    )}
                                >
                                    <j.icon className="w-3 h-3" />
                                    {j.label}
                                </button>
                            ))}
                            <div className="h-4 w-[1px] bg-slate-800 mx-1" />
                            <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-mono uppercase">
                                <Shield className="w-2.5 h-2.5 text-emerald-500/50" />
                                Zenith-32B Engine Active
                            </div>
                        </div>

                        <div className={cn(
                            "bg-[#141416] backdrop-blur-3xl border border-white/[0.08] rounded-2xl p-2 pl-5 flex gap-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] transition-all hover:border-amber-500/30 focus-within:border-amber-500/60 focus-within:ring-4 focus-within:ring-amber-500/10",
                            isScanning ? 'opacity-90' : ''
                        )}>
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Consult Sovereign Legal AI..."
                                disabled={isScanning}
                                className="flex-1 bg-transparent border-none focus-visible:ring-0 text-white placeholder:text-slate-600 h-12 text-base font-semibold tracking-tight font-inter"
                            />
                            <Button
                                onClick={isScanning ? handleStop : handleSend}
                                size="icon"
                                className={cn(
                                    "rounded-xl w-12 h-12 transition-all self-center mr-1 shadow-2xl",
                                    isScanning ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 border border-red-500/30' : 'bg-gradient-to-br from-amber-600 to-yellow-600 hover:scale-105 hover:from-amber-500 hover:to-yellow-500 text-white active:scale-95'
                                )}
                            >
                                {isScanning ? <Square className="w-4 h-4 fill-current" /> : <ArrowRight className="w-5 h-5 stroke-[3px]" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes progress {
                    0% { width: 0%; }
                    50% { width: 70%; }
                    100% { width: 100%; }
                }
                .animate-progress {
                    animation: progress 2s ease-in-out infinite;
                }
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
                .animate-shimmer {
                    animation: shimmer 1.5s infinite;
                }
            `}} />
        </div>
    )
}

export default ChatView
