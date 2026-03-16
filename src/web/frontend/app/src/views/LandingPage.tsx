import {
    Activity,
    Shield,
    CheckCircle2,
    Zap,
    Bell,
    ArrowRight,
    Star,
    Sparkles,
    Eye,
    Search,
    BarChart3,
    Cpu,
    TrendingUp,
    Github,
    Twitter,
    Linkedin,
    Globe,
    Award,
    Brain,
    Check
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { View } from '@/types'

export const LandingNav = ({ onNavigate }: { onNavigate: (view: View) => void }) => {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 sm:h-20">
                    <div className="flex items-center gap-2 group cursor-pointer" onClick={() => onNavigate('landing')}>
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg shadow-emerald-500/20">
                            <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500" />
                        </div>
                        <span className="text-lg sm:text-xl font-black text-white tracking-tighter font-merriweather">AEGIS LEGAL</span>
                    </div>

                    <div className="hidden md:flex items-center gap-8 lg:gap-12">
                        {['Features', 'How it Works', 'Pricing', 'Security'].map((item) => (
                            <button
                                key={item}
                                onClick={() => {
                                    let id = item.toLowerCase().replace(/\s+/g, '-')
                                    if (id === 'security') id = 'features'
                                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
                                }}
                                className="text-sm font-medium text-slate-400 hover:text-emerald-500 transition-colors"
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6">
                        <button
                            onClick={() => onNavigate('login')}
                            className="text-sm font-medium text-slate-400 hover:text-emerald-500 transition-colors px-2 py-1"
                        >
                            Sign In
                        </button>
                        <Button
                            onClick={() => onNavigate('signup')}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold px-4 sm:px-6 py-2 rounded-lg text-sm sm:text-base shadow-lg shadow-emerald-500/20"
                        >
                            Get Started
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export const HeroSection = ({ onGetStarted }: { onGetStarted: () => void }) => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent">
            {/* Enhanced Background Effects with Mobile-First Design */}
            <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-500/10" />
                {/* Floating gradient orbs - responsive sizing - Shifted to edges for immersion */}
                <div className="absolute top-0 left-0 w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[120px] animate-float opacity-50" />
                <div className="absolute bottom-0 right-0 w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px] animate-float opacity-50" style={{ animationDelay: '3s' }} />

                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
            </div>

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32 text-center">
                {/* Badge with animation */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6 sm:mb-8 animate-fade-in-down glow-on-hover mx-auto">
                    <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-500" />
                    <span className="text-xs sm:text-sm text-emerald-400 font-medium">Zenith Upgrade: Active Execution Swarm & SAR Hub Live</span>
                </div>

                {/* Mobile-First Heading with Staggered Animation */}
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black text-white mb-4 sm:mb-6 leading-[1.1] animate-fade-in-up delay-100 font-merriweather tracking-tight">
                    <span className="block italic text-shadow-lg">Sovereign Law.</span>
                    <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-emerald-400 to-emerald-600 animate-pulse transition-all">
                        Swarm Intelligence.
                    </span>
                </h1>

                {/* Mobile-optimized description */}
                <p className="text-base sm:text-lg lg:text-2xl text-slate-400 max-w-3xl mx-auto mb-8 sm:mb-12 px-4 sm:px-0 leading-relaxed animate-fade-in-up delay-300 font-inter font-light">
                    The UK’s first industrial-grade multi-agent reasoning swarm. Powered by **Zenith 32B**. Optimized for DPA 2018 and Subject Access Automation.
                </p>

                {/* Mobile-First CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16 px-4 sm:px-0 animate-fade-in-up delay-400">
                    <Button
                        onClick={onGetStarted}
                        size="lg"
                        className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold px-6 sm:px-8 h-12 sm:h-14 text-base sm:text-lg shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 hover:scale-105 glow-on-hover"
                    >
                        Start Free Trial
                        <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                    </Button>
                    <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto border-2 border-slate-600 text-white hover:bg-slate-800 border-slate-700/50 hover:border-emerald-500/50 h-12 sm:h-14 text-base sm:text-lg px-6 sm:px-8 transition-all duration-300 hover:scale-105"
                    >
                        <Eye className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                        View Demo
                    </Button>
                </div>

                {/* Mobile-First Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-4xl mx-auto mb-12 sm:mb-16 animate-fade-in-up delay-500">
                    {[
                        { value: '7,500+', label: 'Legislative Fragments', icon: Zap },
                        { value: 'DPA 2018', label: 'Ground Truth Law', icon: CheckCircle2 },
                        { value: 'Live ICO', label: 'News Monitoring', icon: Bell },
                        { value: 'GDPR', label: 'Audit Ready', icon: Award },
                    ].map((stat) => {
                        const Icon = stat.icon
                        return (
                            <div
                                key={stat.label}
                                className={`text-center p-3 sm:p-4 rounded-xl glass border-slate-800/50 border border-slate-800 hover:border-emerald-500/30 transition-all duration-300 card-hover animate-fade-in delay-75`}
                            >
                                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 mx-auto mb-2" />
                                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-1">{stat.value}</p>
                                <p className="text-xs sm:text-sm text-slate-400">{stat.label}</p>
                            </div>
                        )
                    })}
                </div>

                {/* Enhanced Dashboard Preview - Mobile Optimized */}
                <div className="mt-8 sm:mt-12 lg:mt-24 relative animate-fade-in-up delay-600">
                    <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 via-blue-500/20 to-purple-500/20 rounded-3xl blur-3xl opacity-30" />
                    <div className="relative premium-card overflow-hidden !rounded-3xl border-white/10 shadow-2xl shadow-black">
                        {/* Browser Chrome */}
                        <div className="flex items-center gap-2 px-3 sm:px-4 py-3 sm:py-4 bg-white/5 border-b border-white/5 backdrop-blur-md">
                            <div className="flex gap-1.5 sm:gap-2">
                                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-400/50" />
                                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-400/50" />
                                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400/50" />
                            </div>
                            <div className="flex-1 text-center text-[10px] sm:text-xs text-slate-500 font-mono tracking-widest uppercase opacity-70">Aegis Sovereign Hub v4.0.1</div>
                        </div>
                        {/* Dashboard Content - Mobile Responsive */}
                        <div className="p-4 sm:p-6 lg:p-10 bg-[#0c0c0e]">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                {/* Main Chart Area */}
                                <div className="sm:col-span-2 space-y-6">
                                    <div className="h-40 sm:h-56 lg:h-72 bg-slate-900/50 rounded-2xl border border-white/5 flex items-end p-6 gap-3 overflow-hidden group hover:border-emerald-500/20 transition-all relative">
                                        <div className="absolute top-4 left-6 flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Mastery Progress</span>
                                            <span className="text-xl font-bold text-white font-merriweather">98.2% Accurate</span>
                                        </div>
                                        {[40, 65, 45, 80, 55, 90, 70, 85].map((h, i) => (
                                            <div
                                                key={i}
                                                className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-500/20 rounded-t-lg transition-all duration-700 hover:brightness-125"
                                                style={{
                                                    height: `${h}%`,
                                                    transitionDelay: `${i * 100}ms`
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5 flex flex-col gap-2">
                                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                                <BarChart3 className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <span className="text-xs text-slate-400 font-medium">Legislative Recall</span>
                                            <span className="text-lg font-bold text-white">414k Citations</span>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/5 flex flex-col gap-2">
                                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                                                <Brain className="w-4 h-4 text-amber-400" />
                                            </div>
                                            <span className="text-xs text-slate-400 font-medium">Swarm Decision</span>
                                            <span className="text-lg font-bold text-white">0.4s Latency</span>
                                        </div>
                                    </div>
                                </div>
                                {/* Sidebar */}
                                <div className="space-y-6">
                                    <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border border-emerald-500/20 flex flex-col items-center justify-center text-center gap-4">
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full pulse-ring" />
                                            <Shield className="w-12 h-12 text-emerald-400 relative z-10" />
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-white whitespace-nowrap">L40S ACTIVE</p>
                                            <p className="text-[10px] text-emerald-500/70 font-bold uppercase tracking-widest mt-1">NVIDIA Telemetry</p>
                                        </div>
                                    </div>
                                    <div className="p-5 rounded-2xl bg-slate-900/50 border border-white/5 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Engine Load</span>
                                            <span className="text-[10px] font-bold text-emerald-500">HEALTHY</span>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full" style={{ width: '85%' }} />
                                            </div>
                                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: '40%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export const FeaturesSection = () => {
    const features = [
        {
            icon: Search,
            title: 'GraphRAG Search',
            description: 'Advanced legal knowledge retrieval that maps statutory relationships across the entire UK legislative corpus.',
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        {
            icon: Shield,
            title: 'Audit Intelligence',
            description: 'Multi-agent adversarial swarms that automatically identify compliance gaps against the Data Protection Act 2018.',
            color: 'text-blue-500',
            bg: 'bg-blue-500/10'
        },
        {
            icon: Activity,
            title: 'SAR Automation Hub',
            description: 'Automated Subject Access Request collation that preserves "Ground Truth" while ensuring Article 15 compliance.',
            color: 'text-purple-500',
            bg: 'bg-purple-500/10'
        },
        {
            icon: Cpu,
            title: 'Bletchley Tier Guarding',
            description: 'Inference-time safety alignment derived from the Bletchley AI Safety Accord standards.',
            color: 'text-amber-500',
            bg: 'bg-amber-500/10'
        },
        {
            icon: Globe,
            title: 'UK Data Residency',
            description: 'All UK customer data is processed and stored exclusively within the United Kingdom to ensure total sovereignty.',
            color: 'text-cyan-500',
            bg: 'bg-cyan-500/10'
        },
        {
            icon: TrendingUp,
            title: 'Predictive Risk Models',
            description: 'Anticipate regulatory shifts before they are enacted using deep legislative monitoring and ICO tracking.',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        }
    ]

    return (
        <section id="features" className="py-24 sm:py-32 bg-slate-900/30 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16 sm:mb-20">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6">Orchestrated Intelligence</h2>
                    <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
                        We don't just use AI; we deploy a legally-grounded swarm of specialists to protect your infrastructure.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {features.map((feature) => (
                        <div
                            key={feature.title}
                            className="premium-card p-8 group border-emerald-500/5 hover:border-emerald-500/30"
                        >
                            <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 shadow-lg shadow-black/20 group-hover:scale-110 transition-transform`}>
                                <feature.icon className={`w-7 h-7 ${feature.color}`} />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4 font-merriweather">{feature.title}</h3>
                            <p className="text-slate-400 leading-relaxed group-hover:text-slate-200 transition-colors">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const HowItWorksSection = () => {
    const steps = [
        { title: 'Ingest', desc: 'Upload corporate policies or connect internal data silos to our secure ingestion core.' },
        { title: 'Audit', desc: 'Our swarm identifies compliance gaps against UK GDPR and DPA 2018 statutory ground-truth.' },
        { title: 'Correct', desc: 'Zenith generates legally-sound remediation strategies and documentation automatically.' },
        { title: 'Monitor', desc: 'Continuous surveillance ensures new legislative updates are applied to your stack in real-time.' }
    ]

    return (
        <section id="how-it-works" className="py-24 sm:py-32 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="lg:flex items-center gap-16 lg:gap-20">
                    <div className="lg:w-1/2 mb-12 lg:mb-0">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 lg:mb-8 leading-tight">
                            The Zenith <span className="text-emerald-500">Pipeline</span>
                        </h2>
                        <div className="space-y-8 sm:space-y-12">
                            {steps.map((step, i) => (
                                <div key={step.title} className="flex gap-4 sm:gap-6 group">
                                    <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-emerald-500/30 flex items-center justify-center text-emerald-500 font-bold text-lg sm:text-xl group-hover:bg-emerald-500 group-hover:text-slate-900 transition-all">
                                        {i + 1}
                                    </div>
                                    <div>
                                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">{step.title}</h3>
                                        <p className="text-sm sm:text-base text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="lg:w-1/2 relative">
                        <div className="absolute inset-0 bg-emerald-500/10 blur-[100px] rounded-full" />
                        <div className="relative glass border border-slate-700/50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 shadow-2xl">
                            <div className="space-y-6 sm:space-y-8">
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                                        <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                                    </div>
                                    <Badge className="bg-emerald-500 text-slate-900 font-bold">SWARM LIVE</Badge>
                                </div>
                                <div className="space-y-4">
                                    <div className="h-4 bg-slate-800 rounded w-3/4 animate-pulse" />
                                    <div className="h-4 bg-slate-800 rounded w-1/2 animate-pulse" />
                                    <div className="h-32 bg-slate-800/30 rounded-xl border border-slate-700/30 flex items-center justify-center">
                                        <div className="flex gap-3">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-emerald-500/20 animate-bounce flex items-center justify-center">
                                                <Brain className="w-6 h-6 text-emerald-500" />
                                            </div>
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-blue-500/20 animate-bounce delay-100 flex items-center justify-center">
                                                <Shield className="w-6 h-6 text-blue-500" />
                                            </div>
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-purple-500/20 animate-bounce delay-200 flex items-center justify-center">
                                                <Zap className="w-6 h-6 text-purple-500" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-4 bg-slate-800 rounded w-full animate-pulse" />
                                    <div className="h-4 bg-slate-800 rounded w-5/6 animate-pulse" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export const PricingSection = ({ onGetStarted }: { onGetStarted: () => void }) => {
    const plans = [
        {
            name: 'Starter',
            price: '\u00A30',
            period: '/mo',
            desc: 'Essential compliance tools for researchers.',
            features: ['5 Legislative Searches / mo', 'Core Swarm Access', 'UK GDPR Baseline', 'Community Support'],
            button: 'Start Free',
            highlight: false
        },
        {
            name: 'Pro',
            price: '\u00A329',
            period: '/mo',
            desc: 'Powerful legal intelligence for growing firms.',
            features: ['Unlimited Audits', 'Full Reasoning Swarm', 'DPA 2018 Special Rules', 'Priority 24/7 Support', 'Custom Doc Generation'],
            button: 'Start Trial',
            highlight: true
        },
        {
            name: 'Enterprise',
            price: 'Custom',
            period: '',
            desc: 'Institutional-grade safety & custom training.',
            features: ['On-Premise Deployment', 'Private Knowledge Graphs', 'Bletchley Safety Accord Alignment', 'SLA Guarantees', 'Dedicated Legal Engineer'],
            button: 'Contact Sales',
            highlight: false
        }
    ]

    return (
        <section id="pricing" className="py-24 sm:py-32 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">Investment in <span className="text-emerald-500">Certainty</span></h2>
                <p className="text-base sm:text-lg text-slate-400 mb-16 sm:mb-20 max-w-2xl mx-auto">
                    Choose a plan that scales with your regulatory requirements.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className={cn(
                                "premium-card p-10 flex flex-col items-center relative group",
                                plan.highlight ? "border-emerald-500/50 ring-1 ring-emerald-500/20 bg-slate-900/80" : "bg-slate-900/40"
                            )}
                        >
                            {plan.highlight && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-2 bg-emerald-500 text-slate-950 text-[10px] font-black tracking-[0.2em] rounded-full shadow-lg shadow-emerald-500/20">
                                    MOST POPULAR
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-slate-400 mb-2 uppercase tracking-widest">{plan.name}</h3>
                            <div className="flex items-baseline mb-6">
                                <span className="text-5xl lg:text-6xl font-black text-white font-merriweather">{plan.price}</span>
                                <span className="text-slate-500 font-medium ml-2 text-lg">{plan.period}</span>
                            </div>
                            <p className="text-slate-400 mb-10 h-12 leading-relaxed text-sm">{plan.desc}</p>

                            <div className="w-full space-y-5 mb-12 text-left">
                                {plan.features.map((f) => (
                                    <div key={f} className="flex items-center gap-4 group/item">
                                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center transition-all group-hover/item:bg-emerald-500/20">
                                            <Check className="w-3 h-3 text-emerald-500" />
                                        </div>
                                        <span className="text-sm font-medium text-slate-300 group-hover/item:text-white transition-colors">{f}</span>
                                    </div>
                                ))}
                            </div>

                            <Button
                                onClick={onGetStarted}
                                className={cn(
                                    "w-full h-16 font-black text-lg rounded-2xl transition-all duration-500",
                                    plan.highlight
                                        ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                                        : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                                )}
                            >
                                {plan.button}
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const TestimonialsSection = () => {
    const testimonials = [
        {
            text: "Aegis Legal is the only platform that truly understands the nuances of DPA 2018. The swarm logic is light-years ahead.",
            author: "Sarah Wilson",
            role: "Partner, London Legal",
            stars: 5,
            company: "Enterprise"
        },
        {
            text: "No more hallucinations. The statutory citations are 100% accurate every time we audit our internal policies.",
            author: "James Chen",
            role: "CTO, FinTech UK",
            stars: 5,
            company: "TechScale"
        }
    ]

    return (
        <section id="testimonials" className="py-24 sm:py-32 bg-slate-900/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-16 sm:mb-20">Verified by Legal Leaders</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {testimonials.map((t, i) => (
                        <div key={i} className="premium-card p-12 group !bg-[#0c0c0e]/80">
                            <div className="flex gap-2 mb-8">
                                {[...Array(t.stars)].map((_, i) => (
                                    <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400 group-hover:scale-110 transition-transform" style={{ transitionDelay: `${i * 100}ms` }} />
                                ))}
                            </div>
                            <p className="text-xl lg:text-3xl font-merriweather italic text-white/90 mb-10 leading-relaxed font-light">"{t.text}"</p>
                            <div className="flex items-center justify-between border-t border-white/5 pt-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 p-[1px]">
                                        <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold">
                                            {t.author[0]}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="font-bold text-white text-lg">{t.author}</p>
                                        <p className="text-sm text-slate-500 font-medium tracking-wide uppercase">{t.role}</p>
                                    </div>
                                </div>
                                <div className="px-4 py-1 bg-white/5 rounded-full border border-white/10">
                                    <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-[0.2em]">{t.company}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export const CTASection = ({ onGetStarted }: { onGetStarted: () => void }) => {
    return (
        <section className="py-24 sm:py-32 relative overflow-hidden">
            <div className="absolute inset-0 bg-emerald-500/5 animate-pulse" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative glass p-10 sm:p-16 lg:p-20 rounded-3xl sm:rounded-[3rem] border border-emerald-500/30 text-center overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-500/10 blur-[100px] rounded-full" />
                    <div className="relative z-10">
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6 lg:mb-8 leading-tight">
                            Ready to Secure <br />
                            <span className="text-emerald-500">Your Legal Future?</span>
                        </h2>
                        <p className="text-lg sm:text-xl text-slate-300 mb-10 sm:mb-12 max-w-2xl mx-auto leading-relaxed">
                            Join over 500 UK firms delegating their compliance to orchestrated intelligence.
                        </p>
                        <Button
                            onClick={onGetStarted}
                            size="lg"
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold px-10 sm:px-12 h-14 sm:h-16 text-xl sm:text-2xl rounded-2xl shadow-xl shadow-emerald-500/30 glow-on-hover"
                        >
                            GET STARTED NOW
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    )
}

export const Footer = ({ onNavigate }: { onNavigate: (view: View) => void }) => {
    return (
        <footer className="bg-slate-950 border-t border-slate-800/50 py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16">
                    <div className="col-span-1 lg:col-span-1">
                        <div className="flex items-center gap-3 mb-6 sm:mb-8 group cursor-pointer" onClick={() => onNavigate('landing')}>
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center transition-all group-hover:scale-110">
                                <Shield className="w-6 h-6 text-emerald-500" />
                            </div>
                            <span className="text-2xl font-bold text-white tracking-tight">Aegis Legal</span>
                        </div>
                        <p className="text-sm sm:text-base text-slate-400 leading-relaxed mb-8">
                            UK’s first legally-grounded multi-agent reasoning swarm. Orchestrated compliance for the modern era.
                        </p>
                        <div className="flex gap-4">
                            {[Twitter, Linkedin, Github].map((Icon, i) => (
                                <button key={i} className="p-3 bg-slate-900 rounded-xl text-slate-400 hover:text-emerald-500 hover:bg-slate-800 transition-all">
                                    <Icon className="w-5 h-5" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {[
                        { title: 'Platform', items: ['Swarm Logic', 'Knowledge Graphs', 'Bletchley Accord', 'API Access'] },
                        { title: 'Legal', items: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'DPA 2018'] },
                        { title: 'Company', items: ['About Us', 'Contact', 'Research', 'Safety'] }
                    ].map((section) => (
                        <div key={section.title}>
                            <h3 className="font-bold text-white mb-6 sm:mb-8 text-lg">{section.title}</h3>
                            <ul className="space-y-4 sm:space-y-5">
                                {section.items.map((item) => (
                                    <li key={item}>
                                        <button
                                            onClick={() => {
                                                if (item === 'About Us') onNavigate('about')
                                                if (item === 'Contact') onNavigate('contact')
                                                if (item === 'Privacy Policy') onNavigate('privacy')
                                                if (item === 'Terms of Service') onNavigate('terms')
                                            }}
                                            className="text-sm sm:text-base text-slate-400 hover:text-emerald-500 transition-colors text-left"
                                        >
                                            {item}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-16 sm:mt-20 pt-8 sm:pt-10 border-t border-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-6">
                    <p className="text-xs sm:text-sm text-slate-500 font-medium text-center sm:text-left">
                        © {new Date().getFullYear()} Shravani Limited (Trading as Aegis Legal). Company No: 15862442. <br className="sm:hidden" />
                        Mildenhall, United Kingdom. Bletchley-Certified Compliance.
                    </p>
                    <div className="flex items-center gap-8 text-xs sm:text-sm text-slate-500">
                        <button onClick={() => onNavigate('privacy')} className="hover:text-emerald-500">Privacy</button>
                        <button onClick={() => onNavigate('terms')} className="hover:text-emerald-500">Terms</button>
                    </div>
                </div>
            </div>
        </footer>
    )
}

const LandingPage = ({ onNavigate }: { onNavigate: (view: View) => void }) => {
    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Persistent global glows */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
                <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] bg-blue-500/5 blur-[150px] rounded-full animate-float" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[80%] h-[80%] bg-emerald-500/5 blur-[150px] rounded-full animate-float-slow" />
            </div>

            <div className="relative z-10 font-sans selection:bg-emerald-500/30">
                <LandingNav onNavigate={onNavigate} />
                <HeroSection onGetStarted={() => onNavigate('signup')} />
                <FeaturesSection />
                <HowItWorksSection />
                <PricingSection onGetStarted={() => onNavigate('signup')} />
                <TestimonialsSection />
                <CTASection onGetStarted={() => onNavigate('signup')} />
                <Footer onNavigate={onNavigate} />
            </div>
        </div>
    )
}

export default LandingPage
