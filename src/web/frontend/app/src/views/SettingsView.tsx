import { useState } from 'react'
import {
    Check,
    Copy,
    Key,
    Globe,
    Shield,
    Server,
    Lock,
    Zap
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const SettingsView = ({ showToast, initialTab = 'api' }: { showToast: (msg: string, type: 'success' | 'error' | 'info') => void, initialTab?: string }) => {
    const [activeTab, setActiveTab] = useState(initialTab)
    const [apiKey, setApiKey] = useState('df_live_' + Math.random().toString(36).substring(2, 15))
    const [copied, setCopied] = useState(false)
    const [dataRegion, setDataRegion] = useState('uk')
    const [autoMask, setAutoMask] = useState(true)
    const [auditLogging, setAuditLogging] = useState(true)

    const handleCopyApiKey = () => {
        setCopied(true)
        navigator.clipboard.writeText(apiKey)
        setTimeout(() => setCopied(false), 2000)
        showToast('API key copied to clipboard', 'success')
    }

    const handleRegenerateKey = () => {
        setApiKey('df_live_' + Math.random().toString(36).substring(2, 15))
        showToast('API key regenerated', 'success')
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Workspace Settings</h1>
                <p className="text-slate-400 font-medium">Configure secure access, data sovereignty, and AI parameters</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-slate-900/50 border border-slate-800 p-1 h-auto flex-wrap lg:flex-nowrap lg:h-12 rounded-xl mb-8">
                    <TabsTrigger value="api" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-900 rounded-lg px-4 sm:px-8 py-2 lg:py-0 font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all">API Access</TabsTrigger>
                    <TabsTrigger value="sovereignty" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-900 rounded-lg px-4 sm:px-8 py-2 lg:py-0 font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all">Sovereignty</TabsTrigger>
                    <TabsTrigger value="security" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-slate-900 rounded-lg px-4 sm:px-8 py-2 lg:py-0 font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all">Security</TabsTrigger>
                    <TabsTrigger value="automations" className="data-[state=active]:bg-amber-500 data-[state=active]:text-slate-900 rounded-lg px-4 sm:px-8 py-2 lg:py-0 font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all">Automations</TabsTrigger>
                </TabsList>

                <TabsContent value="api" className="animate-fade-in outline-none">
                    <Card className="border-slate-800 glass border-slate-800/50">
                        <CardHeader className="p-4 sm:p-6">
                            <CardTitle className="text-white text-xs sm:text-sm uppercase tracking-[0.2em] font-black">API Core Integration</CardTitle>
                            <CardDescription className="text-slate-500 text-xs sm:text-sm">
                                Use these production-grade keys to authenticate Aegis Swarm requests programmatically.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6 space-y-8">
                            <div className="space-y-3">
                                <Label className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Live Production Key</Label>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="flex-1 relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                            <Lock className="w-4 h-4 text-slate-600 group-focus-within:text-emerald-500 transition-colors" />
                                        </div>
                                        <Input
                                            value={apiKey}
                                            readOnly
                                            className="bg-slate-950 border-slate-800 text-emerald-500 font-mono pl-12 h-12 rounded-xl"
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={handleCopyApiKey}
                                            className="border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl h-12 px-6 font-bold"
                                        >
                                            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                            {copied ? 'Copied' : 'Copy Key'}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={handleRegenerateKey}
                                            className="border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-red-400 hover:border-red-500/20 rounded-xl h-12 px-6 font-bold"
                                        >
                                            <Key className="w-4 h-4 mr-2" />
                                            Regenerate
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                                    <Shield className="w-5 h-5 text-orange-500" />
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed py-1">
                                    <span className="text-orange-400 font-black uppercase tracking-widest mr-2">Security Advisory:</span>
                                    Keep your API keys encrypted at rest. Exposure of these keys allows third-party access to your statutory knowledge base and compliance quotas.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="sovereignty" className="animate-fade-in outline-none">
                    <Card className="border-slate-800 glass border-slate-800/50">
                        <CardHeader>
                            <CardTitle className="text-white text-sm uppercase tracking-[0.2em] font-black">Data Residency Protocol</CardTitle>
                            <CardDescription className="text-slate-500">
                                Control the physical geographical location where legal intelligence is processed.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            <div className="space-y-3">
                                <Label className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Processing Region</Label>
                                <Select value={dataRegion} onValueChange={setDataRegion}>
                                    <SelectTrigger className="bg-slate-950 border-slate-800 text-white h-12 rounded-xl">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-slate-950 border-slate-800 text-white">
                                        <SelectItem value="uk">
                                            <div className="flex items-center gap-2">
                                                <Globe className="w-4 h-4 text-emerald-500" />
                                                United Kingdom (DPA 2018 Compliant Vault)
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="eu">
                                            <div className="flex items-center gap-2">
                                                <Globe className="w-4 h-4 text-blue-500" />
                                                European Union (GDPR Zone)
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="us">
                                            <div className="flex items-center gap-2">
                                                <Globe className="w-4 h-4 text-slate-500" />
                                                United States East (Legacy Support)
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:bg-slate-900 transition-all">
                                <div className="space-y-1">
                                    <p className="font-bold text-white tracking-tight">Hard Data Residency Lock</p>
                                    <p className="text-xs text-slate-500 font-medium">Block all outgoing cross-border traffic for AI inference.</p>
                                </div>
                                <Switch
                                    checked={true}
                                    className="data-[state=checked]:bg-emerald-500"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="animate-fade-in outline-none">
                    <Card className="border-slate-800 glass border-slate-800/50">
                        <CardHeader>
                            <CardTitle className="text-white text-sm uppercase tracking-[0.2em] font-black">Swarm Security Parameters</CardTitle>
                            <CardDescription className="text-slate-500">
                                Configure the Aegis Swarm's autonomous security and redaction filters.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                {
                                    id: 'masking',
                                    icon: Shield,
                                    title: 'GDPR Compliance Auto-Masking',
                                    desc: 'Redact PII (Names, Addresses, NI Numbers) from all chat history and auditor uploads.',
                                    checked: autoMask,
                                    onChange: setAutoMask,
                                    color: 'emerald'
                                },
                                {
                                    id: 'audit',
                                    icon: Server,
                                    title: 'Immutable Regulatory Logging',
                                    desc: 'Maintain tamper-evident logs of all statutory queries for ICO transparency audits.',
                                    checked: auditLogging,
                                    onChange: setAuditLogging,
                                    color: 'blue'
                                }
                            ].map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:bg-slate-900 transition-all">
                                    <div className="flex items-start gap-4">
                                        <div className={`mt-1 w-10 h-10 rounded-xl bg-${item.color}-500/10 flex items-center justify-center text-${item.color}-500`}>
                                            <item.icon className="w-5 h-5" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-bold text-white tracking-tight">{item.title}</p>
                                            <p className="text-xs text-slate-500 font-medium max-w-sm">{item.desc}</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={item.checked}
                                        onCheckedChange={item.onChange}
                                        className="data-[state=checked]:bg-emerald-500"
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="automations" className="animate-fade-in outline-none">
                    <Card className="border-slate-800 glass border-slate-800/50">
                        <CardHeader>
                            <CardTitle className="text-white text-sm uppercase tracking-[0.2em] font-black">n8n Execution Engine</CardTitle>
                            <CardDescription className="text-slate-500">
                                Manage the AI swarm's ability to trigger real-world actions across Gmail, Slack, and Sheets.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 hover:bg-amber-500/10 transition-all group">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                                        <Zap className="w-5 h-5 fill-amber-500/20" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="font-bold text-white tracking-tight">Global Automation Swarm</p>
                                        <p className="text-xs text-amber-500/60 font-medium max-w-sm">Enable the AI to fire n8n webhooks and execute tasks autonomously.</p>
                                    </div>
                                </div>
                                <Switch
                                    checked={true}
                                    className="data-[state=checked]:bg-amber-500"
                                />
                            </div>

                            <div className="space-y-4 pt-4 border-t border-slate-800">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Local n8n Webhook Target</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value="http://n8n:5678/webhook/swarm-executor"
                                            readOnly
                                            className="bg-slate-950 border-slate-800 text-slate-400 font-mono text-xs h-10 rounded-lg"
                                        />
                                        <Button variant="outline" size="sm" className="border-slate-800 h-10 px-4"><Copy className="w-3.5 h-3.5" /></Button>
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Server className="w-3.5 h-3.5 text-amber-500" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-amber-500">Secret Auth Key Active</p>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                                        The swarm is using your production **X-Zenith-Auth** token for all automation triggers. Ensure your n8n instance is configured with this shared secret for secure communication.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}

export default SettingsView
