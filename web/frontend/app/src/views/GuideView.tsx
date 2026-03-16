import { useState } from 'react'
import {
    BookOpen,
    Shield,
    Database,
    Gavel,
    Zap,
    Lock,
    ArrowRight,
    PlayCircle,
    X,
    ChevronRight,
    Award,
    RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import ReactMarkdown from 'react-markdown'

const GuideView = () => {
    const [activeVideo, setActiveVideo] = useState<string | null>(null)
    const [activeTourStep, setActiveTourStep] = useState<number | null>(null)
    const [showSecurityModal, setShowSecurityModal] = useState(false)

    const features = [
        {
            title: "Lex-Graph: Statutory Verifier",
            icon: Gavel,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            border: "border-amber-500/20",
            description: "Real-time verification of official UK legislation and case law precedents from 2010 to 2026.",
            howToUse: [
                "Ask the chat about specific Acts or Sections (e.g., 'Section 4 DPA 2018').",
                "Look for the [PLUGIN: lex-graph] indicator in the reasoning stream.",
                "Review the direct source URLs to the National Archives provided in the output."
            ],
            tip: "Use keywords like 'Section', 'Regulation', or 'Act' to trigger the verifier automatically."
        },
        {
            title: "Vault-Integrator: Private RAG",
            icon: Database,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20",
            description: "Semantic search across your firm's private document store, uploaded policies, and client files.",
            howToUse: [
                "Mention 'internal policy', 'summarize' or 'precedents' in your query.",
                "The AI deep-scans the indexed Intelligence Vault for relevant local context.",
                "Results are injected into the agent's reasoning before finalizing advice."
            ],
            tip: "Upload complex PDFs in 'Policy Audit' to index them into your private Vault."
        },
        {
            title: "Conflict-Check: Ethical Walls",
            icon: Shield,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/20",
            description: "Automated screening of clients and opposing parties against the firm's historical matter database.",
            howToUse: [
                "Type queries involving 'conflict', 'party names', or 'versus'.",
                "The system cross-references against the local 'Matters' database (PostgreSQL).",
                "If a match is found, a red warning indicator appears immediately."
            ],
            tip: "Use full entity names for the highest accuracy in conflict detection."
        },
        {
            title: "Aegis Swarm: Multi-Agent Council",
            icon: Zap,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            border: "border-purple-500/20",
            description: "A collaborative council of specialized agents (Analyst, Guard, Partner) that debate complex legal queries.",
            howToUse: [
                "Submit complex, multi-layered queries that require deep reasoning.",
                "Watch the 'Agent Trace' to see each agent's contribution to the determination.",
                "The Senior Partner synthesizes the final advice based on the Analyst's and Guard's findings."
            ],
            tip: "Simple queries use the 'Fast Path' for speed; complex ones engage the full Swarm."
        }
    ]

    const tourSteps = [
        {
            title: "The Swarm Interface",
            content: "Welcome to the Aegis Command Center. Your workspace is secured via a private VPC.",
            target: "Header"
        },
        {
            title: "Triggering Plugins",
            content: "Use natural language keyword triggers like 'conflict' or 'section' to engage specialized backend modules.",
            target: "Grid"
        },
        {
            title: "Intellectual Sovereignty",
            content: "Your data never leaves your infrastructure. All RAG and Conflict lookups are local by design.",
            target: "Security"
        }
    ]

    return (
        <div className="relative p-4 sm:p-6 lg:p-8 space-y-12 max-w-6xl mx-auto min-h-screen">
            {/* Walkthrough Video Modal */}
            {activeVideo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all">
                    <div className="relative w-full max-w-4xl aspect-video bg-slate-900 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
                        <button
                            onClick={() => setActiveVideo(null)}
                            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-red-500 transition-colors z-10"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-8 bg-grid-white/[0.02]">
                            <div className="w-28 h-28 rounded-[2rem] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center animate-pulse shadow-[0_0_50px_rgba(245,158,11,0.2)]">
                                <PlayCircle className="w-14 h-14 text-amber-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-3xl font-merriweather font-black text-white">Streaming Walkthrough...</h3>
                                <p className="text-slate-500 font-inter font-light tracking-wide uppercase text-xs">Demonstrating {activeVideo} capabilities in real-time.</p>
                            </div>
                            <div className="w-80 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <div className="h-full bg-amber-500 w-[45%] shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header Section */}
            <div className="text-center space-y-6 relative py-12">
                <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 via-transparent to-transparent -z-10 blur-3xl" />
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/5 border border-amber-500/10 text-amber-500 text-[10px] font-black tracking-[0.3em] uppercase mb-4 animate-in fade-in slide-in-from-top-4 duration-1000">
                    <BookOpen className="w-3.5 h-3.5" />
                    OPERATOR PROTOCOL
                </div>
                <h1 className="text-5xl lg:text-7xl font-merriweather font-black text-white tracking-tighter leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
                    Mastering the <span className="text-amber-500">Sovereign Intel</span>
                </h1>
                <p className="text-slate-400 text-xl max-w-3xl mx-auto font-inter font-light leading-relaxed animate-in fade-in delay-200 duration-1000">
                    Deploying high-performance legal agents and specialized
                    plugins for <span className="text-slate-200 font-medium">91% Mastery</span> across UK jurisdictional datasets.
                </p>
                <div className="pt-8 flex items-center justify-center gap-6 animate-in fade-in delay-500 duration-1000">
                    <Button
                        onClick={() => setActiveTourStep(0)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-2xl px-8 h-14 flex items-center gap-3 font-black text-sm transition-all shadow-xl shadow-amber-500/20 active:scale-95 group"
                    >
                        <Zap className="w-5 h-5 group-hover:animate-pulse" /> START INTERACTIVE TOUR
                    </Button>
                    <Button
                        onClick={() => setActiveVideo("Full Suite")}
                        variant="outline"
                        className="border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 rounded-2xl px-8 h-14 font-black text-sm tracking-wide transition-all active:scale-95"
                    >
                        <PlayCircle className="w-5 h-5 mr-3 text-amber-500" /> WATCH INTRO DEMO
                    </Button>
                </div>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {features.map((feature, idx) => (
                    <div key={idx} className="premium-card !p-0 !bg-[#0c0c0e] hover:border-white/10 transition-all duration-500 group overflow-hidden border-white/[0.03]">
                        <div className={`p-8 ${feature.bg} border-b border-white/5 flex items-center justify-between relative overflow-hidden`}>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            <div className="flex items-center gap-5">
                                <div className={`w-14 h-14 rounded-2xl bg-[#121214] ${feature.color} border border-white/10 flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                                    <feature.icon className="w-7 h-7" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-merriweather font-black text-white tracking-tight">{feature.title}</h2>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">Sovereign Plugin v2.0</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setActiveVideo(feature.title)}
                                className="w-12 h-12 rounded-xl bg-white/5 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 transition-all flex items-center justify-center border border-white/5 hover:border-amber-500/20"
                            >
                                <PlayCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-10 space-y-8 bg-grid-white/[0.01]">
                            <p className="text-slate-400 font-inter font-light text-base leading-relaxed">
                                {feature.description}
                            </p>

                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                                    <div className="h-px w-8 bg-amber-500/20" />
                                    OPERATIONAL PROTOCOL
                                </h3>
                                <ul className="space-y-5">
                                    {feature.howToUse.map((step, sIdx) => (
                                        <li key={sIdx} className="flex gap-4 text-sm text-slate-300 items-start group/step">
                                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] shrink-0 transition-transform group-hover/step:scale-150" />
                                            <span className="font-inter font-light leading-relaxed">{step}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="pt-8 border-t border-white/5">
                                <div
                                    onClick={() => {
                                        navigator.clipboard.writeText(feature.tip);
                                    }}
                                    className="p-5 rounded-2xl bg-[#121214] border border-white/[0.03] flex items-start gap-4 cursor-pointer hover:bg-white/[0.03] transition-all group/tip group-active:scale-95"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                                        <Zap className="w-4 h-4 text-amber-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-slate-400 font-inter leading-relaxed italic">
                                            <span className="text-slate-200 not-italic uppercase font-black text-[10px] tracking-widest mr-2">Pro Tip:</span>
                                            {feature.tip}
                                        </p>
                                        <p className="mt-2 text-[10px] font-black text-amber-500 uppercase tracking-widest opacity-0 group-hover/tip:opacity-100 transition-opacity">
                                            Click to copy command
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Security Note */}
            <div className="premium-card !bg-emerald-500/[0.02] border-emerald-500/20 p-12 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10 justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-150" />
                <div className="space-y-4 relative z-10">
                    <div className="flex items-center gap-3 text-emerald-500">
                        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                            <Lock className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-black uppercase tracking-[0.3em]">Hardware Sovereignty Guaranteed</span>
                    </div>
                    <h3 className="text-3xl lg:text-4xl font-merriweather font-black text-white tracking-tight leading-tight">Local VPC & Air-Gapped Intelligence</h3>
                    <p className="text-slate-400 font-inter font-light text-lg max-w-2xl leading-relaxed">
                        All feature lookups, conflict checks, and document analyses are performed strictly on
                        your <span className="text-slate-200 font-medium">private dedicated server</span>. No data ever leaves your digital moat.
                    </p>
                </div>
                <Button
                    onClick={() => setShowSecurityModal(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-10 rounded-2xl h-14 font-black transition-all shadow-xl shadow-emerald-500/20 active:scale-95 whitespace-nowrap relative z-10"
                >
                    REVIEW SECURITY PROTOCOL
                </Button>
            </div>

            <div className="text-center pb-20 flex flex-col items-center gap-4">
                <div className="w-px h-12 bg-gradient-to-b from-white/10 to-transparent" />
                <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">
                    Sovereign Legal Engine v2.5 | Neural Grounds Cluster | <span className="text-amber-500/60">London HQ</span>
                </p>
            </div>

            {/* Interactive Tour Overlay */}
            {activeTourStep !== null && (
                <div className="fixed inset-0 z-50 pointer-events-none">
                    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] pointer-events-auto" onClick={() => setActiveTourStep(null)} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] premium-card !bg-[#0c0c0e]/95 border-amber-500/30 rounded-[2.5rem] p-10 pointer-events-auto animate-in zoom-in-95 duration-300 backdrop-blur-2xl shadow-[0_0_100px_rgba(245,158,11,0.1)]">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                    <Award className="w-4 h-4 text-amber-500" />
                                </div>
                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">Protocol {activeTourStep + 1} / {tourSteps.length}</span>
                            </div>
                            <button onClick={() => setActiveTourStep(null)} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <h3 className="text-3xl font-merriweather font-black text-white mb-4 tracking-tight">{tourSteps[activeTourStep].title}</h3>
                        <p className="text-slate-400 font-inter font-light text-base leading-relaxed mb-10">
                            {tourSteps[activeTourStep].content}
                        </p>
                        <div className="flex items-center justify-between pt-6 border-t border-white/5">
                            <div className="flex gap-1.5">
                                {tourSteps.map((_, i) => (
                                    <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === activeTourStep ? 'w-10 bg-amber-500' : 'w-4 bg-white/10'}`} />
                                ))}
                            </div>
                            <Button
                                onClick={() => activeTourStep < tourSteps.length - 1 ? setActiveTourStep(activeTourStep + 1) : setActiveTourStep(null)}
                                className="bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl h-12 px-6 font-black text-xs flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-amber-500/20"
                            >
                                {activeTourStep < tourSteps.length - 1 ? "NEXT PROTOCOL" : "FINISH TOUR"} <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            {/* Security Architecture Modal */}
            {showSecurityModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all">
                    <div className="relative w-full max-w-2xl bg-[#09090b] rounded-3xl border border-emerald-500/20 overflow-hidden shadow-2xl p-8 space-y-8 animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => setShowSecurityModal(false)}
                            className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-800 text-slate-500 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-5">
                            <div className="p-5 rounded-[1.5rem] bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                                <Shield className="w-10 h-10" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-merriweather font-black text-white tracking-tight">Security Blueprint</h3>
                                <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em] mt-1">Aegis Air-Gapped Infrastructure v2.5</p>
                            </div>
                        </div>

                        <div className="grid gap-6">
                            <div className="premium-card !bg-[#121214] border-white/5 p-6 space-y-4 group hover:border-emerald-500/30 transition-all">
                                <div className="flex items-center gap-3 text-emerald-500 text-[10px] font-black uppercase tracking-[0.3em]">
                                    <Lock className="w-4 h-4" /> Dedicated VPC
                                </div>
                                <p className="text-slate-400 font-inter font-light text-sm leading-relaxed group-hover:text-slate-200 transition-colors">
                                    All AI inference and RAG indexing happens within a single-tenant Private Virtual Cloud on AWS. Public internet access is restricted via Egress Filtering.
                                </p>
                            </div>

                            <div className="premium-card !bg-[#121214] border-white/5 p-6 space-y-4 group hover:border-blue-500/30 transition-all">
                                <div className="flex items-center gap-3 text-blue-500 text-[10px] font-black uppercase tracking-[0.3em]">
                                    <Database className="w-4 h-4" /> Zero-Knowledge Search
                                </div>
                                <p className="text-slate-400 font-inter font-light text-sm leading-relaxed group-hover:text-slate-200 transition-colors">
                                    Document embeddings are generated locally. Neither the raw text nor the vector representations are ever sent to external third-party providers.
                                </p>
                            </div>

                            <div className="premium-card !bg-[#121214] border-white/5 p-6 space-y-4 group hover:border-amber-500/30 transition-all">
                                <div className="flex items-center gap-3 text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]">
                                    <Zap className="w-4 h-4" /> Hardware Sovereignty
                                </div>
                                <p className="text-slate-400 font-inter font-light text-sm leading-relaxed group-hover:text-slate-200 transition-colors">
                                    Deployed on dedicated NVIDIA L40S hardware, ensuring no neighboring tenants or shared processing resources—eliminating side-channel leak risks.
                                </p>
                            </div>
                        </div>

                        <div className="pt-8 flex justify-end">
                            <Button
                                onClick={() => setShowSecurityModal(false)}
                                className="bg-white hover:bg-slate-100 text-slate-950 px-10 rounded-2xl h-14 font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-white/10"
                            >
                                ACKNOWLEDGE PROTOCOL
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default GuideView
