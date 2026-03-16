import {
    BookOpen,
    Shield,
    Database,
    Gavel,
    Zap,
    Lock,
    ArrowRight,
    PlayCircle
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const GuideView = () => {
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

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-12 max-w-6xl mx-auto min-h-screen">
            {/* Header Section */}
            <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold tracking-widest uppercase mb-4">
                    <BookOpen className="w-3 h-3" />
                    Operator Guide
                </div>
                <h1 className="text-4xl lg:text-5xl font-serif font-medium text-slate-100 tracking-tight">
                    Mastering the <span className="text-amber-500">Sovereign Intel</span>
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">
                    Learn how to leverage our high-performance legal agents and specialized plugins for maximum accuracy and security.
                </p>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {features.map((feature, idx) => (
                    <Card key={idx} className="bg-[#121214] border-slate-800 hover:border-slate-700 transition-all overflow-hidden group">
                        <CardContent className="p-0">
                            <div className={`p-6 ${feature.bg} border-b ${feature.border} flex items-center justify-between`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl bg-slate-900 ${feature.color} border ${feature.border}`}>
                                        <feature.icon className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-xl font-serif font-medium text-slate-100">{feature.title}</h2>
                                </div>
                                <PlayCircle className="w-5 h-5 text-slate-600 group-hover:text-amber-500 transition-colors" />
                            </div>
                            <div className="p-8 space-y-6">
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {feature.description}
                                </p>

                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <ArrowRight className="w-3 h-3 text-amber-600" />
                                        Protocol
                                    </h3>
                                    <ul className="space-y-3">
                                        {feature.howToUse.map((step, sIdx) => (
                                            <li key={sIdx} className="flex gap-3 text-sm text-slate-300 items-start">
                                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                                                {step}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="pt-4 border-t border-slate-800">
                                    <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/50 flex items-start gap-3">
                                        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                        <p className="text-[11px] text-slate-500 font-medium italic">
                                            <span className="text-slate-400 not-italic uppercase font-bold mr-1">Pro Tip:</span>
                                            {feature.tip}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Security Note */}
            <div className="bg-[#09090b] border border-slate-800 p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8 justify-between">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-emerald-500">
                        <Lock className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">Sovereignty Guaranteed</span>
                    </div>
                    <h3 className="text-2xl font-serif text-slate-200">Local VPC & Air-Gapped Search</h3>
                    <p className="text-slate-500 text-sm max-w-xl">
                        All feature lookups, conflict checks, and document analyses are performed strictly on your private dedicated server. No data ever leaves your digital moat.
                    </p>
                </div>
                <Button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 rounded-xl h-12">
                    Review Security Protocol
                </Button>
            </div>

            <div className="text-center pb-12">
                <p className="text-slate-600 text-[10px] font-mono uppercase tracking-[0.2em]">
                    Sovereign Legal Engine v2.5 | 91% Dataset Mastery
                </p>
            </div>
        </div>
    )
}

export default GuideView
