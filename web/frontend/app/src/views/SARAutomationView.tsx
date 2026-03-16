import { useState } from 'react'
import {
    Search,
    RefreshCw,
    FileText,
    CheckCircle2,
    Database
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { config } from '@/config/env'

const API_BASE_URL = config.api.baseUrl

const SARAutomationView = () => {
    const [email, setEmail] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [error, setError] = useState<string | null>(null)

    const handleGenerate = async () => {
        if (!email) return
        setIsGenerating(true)
        setError(null)
        setResult(null)

        const token = localStorage.getItem('aegis_token')

        try {
            const res = await fetch(`${API_BASE_URL}/admin/sar/auto`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    email: email,
                    jurisdiction: 'UK'
                })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.detail || 'Failed to generate SAR')
            }

            setResult(data)
        } catch (err: any) {
            console.error("SAR Automation failed", err)
            setError(err.message || 'An unexpected error occurred')
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl">
            <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-merriweather font-black text-white mb-3 tracking-tight text-center lg:text-left">SAR Automation</h1>
                <p className="text-slate-400 font-inter font-light text-base lg:text-lg text-center lg:text-left">Agentic data collation and statutory drafting for Subject Access Requests</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="premium-card p-6 sm:p-10 border-white/[0.03]">
                    <div className="mb-8">
                        <h3 className="text-white text-xs uppercase tracking-[0.2em] font-black mb-1">Target Subject</h3>
                        <p className="text-slate-500 text-xs font-medium">Enter the user's email to initiate automated data discovery</p>
                    </div>

                    <div className="space-y-6">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                            <input
                                type="email"
                                placeholder="Enter user email (e.g., admin@aegis.local)"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[#121214] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                            />
                        </div>

                        <Button
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-14 rounded-2xl font-black text-lg transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
                            onClick={handleGenerate}
                            disabled={!email || isGenerating}
                        >
                            {isGenerating ? (
                                <div className="flex items-center gap-2">
                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                    Collating Data & Drafting...
                                </div>
                            ) : "INITIATE SAR WORKFLOW"}
                        </Button>

                        {error && (
                            <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm">
                                {error}
                            </div>
                        )}
                    </div>
                </div>

                {/* Results Section */}
                {result && !result.error && (
                    <div className="premium-card p-6 sm:p-10 border-white/[0.03] animate-in fade-in slide-in-from-right-4 duration-700">
                        <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                </div>
                                <div>
                                    <h3 className="text-white text-xs uppercase tracking-[0.2em] font-black">SAR Draft Complete</h3>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase mt-1 tracking-widest">Zenith Swarm Output</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            {/* Harvester Output */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-emerald-500/80 mb-2">
                                    <Database className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-widest font-black">Data Collation Summary</span>
                                </div>
                                <div className="p-5 bg-[#0c0c0e] rounded-2xl border border-white/5 font-mono text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                                    {result.collated_data}
                                </div>
                            </div>

                            {/* Letter Draft */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-blue-500/80 mb-2">
                                    <FileText className="w-4 h-4" />
                                    <span className="text-xs uppercase tracking-widest font-black">Statutory Disclosure Letter</span>
                                </div>
                                <div className="p-6 bg-[#121214] rounded-2xl border border-white/10 text-sm text-slate-300 whitespace-pre-wrap leading-[1.8] font-inter shadow-xl relative">
                                    {result.letter}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="absolute top-4 right-4 h-8 px-3 text-xs bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg border border-white/10"
                                        onClick={() => {
                                            navigator.clipboard.writeText(result.letter)
                                            alert("Letter copied to clipboard")
                                        }}
                                    >
                                        Copy Letter
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default SARAutomationView
