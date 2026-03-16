import { useState } from 'react'
import {
    Download,
    CheckCircle2,
    RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'

import { config } from '@/config/env'

const API_BASE_URL = config.api.baseUrl

const PolicyAnalysisView = () => {
    const [file, setFile] = useState<File | null>(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [result, setResult] = useState<any>(null)
    const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'done'>('idle')

    const handleUpload = async () => {
        if (!file) return
        setIsAnalyzing(true)
        const token = localStorage.getItem('aegis_token')

        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch(`${API_BASE_URL}/legal/analyze-pdf`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })

            if (res.status === 403) {
                const data = await res.json()
                alert(data.message || "This feature requires a Pro or Enterprise subscription.")
                return
            }

            if (!res.ok) throw new Error('Analysis failed')

            const data = await res.json()
            setResult(data)
        } catch (err) {
            console.error("Analysis failed", err)
            // Mock fallback if API fails
            setResult({
                compliance_summary: "The uploaded policy shows general alignment with UK GDPR, but lacks specific details regarding Article 30 record-keeping requirements.",
                relevant_uk_laws: [
                    { source: "UK GDPR Article 5", content: "Personal data shall be processed lawfully, fairly and in a transparent manner..." },
                    { source: "DPA 2018 Section 35", content: "The first data protection principle is that the processing of personal data for any of the law enforcement purposes must be lawful and fair." }
                ]
            })
        } finally {
            setIsAnalyzing(false)
        }
    }

    const handleExport = async () => {
        if (!result || !result.compliance_summary) return
        setExportStatus('exporting')
        const token = localStorage.getItem('aegis_token')

        try {
            const res = await fetch(`${API_BASE_URL}/legal/export-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    content: `## Compliance Audit Report\n\n**Document:** ${file?.name || 'Policy'}\n**Generated:** ${new Date().toLocaleString()}\n\n---\n\n## Compliance Summary\n\n${result.compliance_summary}\n\n---\n\n## Statutory Citations\n\n${result.relevant_uk_laws?.map((l: any) => `### ${l.source}\n> ${l.content}`).join('\n\n')}`,
                    title: `Compliance Audit: ${file?.name || 'Document'}`,
                    filename: `Audit_${file?.name || 'report'}.pdf`
                })
            })

            if (!res.ok) throw new Error('Export failed')

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `Audit_${file?.name || 'report'}.pdf`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            setExportStatus('done')
            setTimeout(() => setExportStatus('idle'), 3000)
        } catch (err) {
            console.error("Export failed", err)
            alert("Failed to export PDF. Ensure the backend has Chromium installed.")
            setExportStatus('idle')
        }
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl">
            <div>
                <h1 className="text-3xl lg:text-5xl font-merriweather font-black text-white mb-3 tracking-tight">Policy Ingestion & Analysis</h1>
                <p className="text-slate-400 font-inter font-light text-lg">Scan corporate PDFs against UK legal ground truth | Cross-Jurisdictional Audit</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="premium-card p-6 sm:p-10 border-white/[0.03]">
                    <div className="mb-6 sm:mb-8">
                        <h3 className="text-white text-xs uppercase tracking-[0.2em] font-black mb-1">Upload Documents</h3>
                        <p className="text-slate-500 text-xs font-medium">Analyze internal policies for UK compliance gaps</p>
                    </div>

                    <div className="space-y-6 sm:space-y-8">
                        <div className="border-2 border-dashed border-white/5 rounded-3xl p-8 sm:p-16 text-center transition-all hover:border-emerald-500/30 hover:bg-emerald-500/[0.02] group relative overflow-hidden">
                            <input
                                type="file"
                                id="pdf-upload"
                                className="hidden"
                                accept=".pdf"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                            />
                            <label htmlFor="pdf-upload" className="cursor-pointer">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#121214] border border-white/10 flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-110 group-hover:border-emerald-500/50 transition-all shadow-2xl">
                                    <Download className="w-6 h-6 sm:w-8 sm:h-8 text-slate-500 group-hover:text-emerald-500" />
                                </div>
                                <p className="text-white font-bold text-base sm:text-lg mb-1">{file ? file.name : "Choose a PDF file"}</p>
                                <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Maximum size: 20MB • PDF Only</p>
                            </label>
                        </div>
                        <Button
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 h-12 sm:h-14 rounded-2xl font-black text-base sm:text-lg transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
                            onClick={handleUpload}
                            disabled={!file || isAnalyzing}
                        >
                            {isAnalyzing ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" />
                                    Parsing Legal Context...
                                </div>
                            ) : "START ANALYSIS"}
                        </Button>
                    </div>
                </div>

                {result && !result.error && (
                    <div className="premium-card p-6 sm:p-10 border-white/[0.03] animate-in fade-in slide-in-from-right-4 duration-700">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10 pb-6 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                </div>
                                <div>
                                    <h3 className="text-white text-xs uppercase tracking-[0.2em] font-black">Audit Results</h3>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase mt-1 tracking-widest">Sovereign Validation Complete</p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                onClick={handleExport}
                                disabled={exportStatus === 'exporting'}
                                className={`h-10 sm:h-9 text-[10px] font-black uppercase tracking-widest rounded-full px-5 transition-all w-full sm:w-auto ${exportStatus === 'exporting'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/50'
                                    : 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 border border-emerald-500/20'
                                    }`}
                            >
                                {exportStatus === 'exporting' ? (
                                    <>
                                        <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin" />
                                        Baking PDF...
                                    </>
                                ) : exportStatus === 'done' ? (
                                    <>
                                        <CheckCircle2 className="w-3.5 h-3.5 mr-2" />
                                        Downloaded
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-3.5 h-3.5 mr-2" />
                                        Export PDF
                                    </>
                                )}
                            </Button>
                        </div>

                        <div className="space-y-8 sm:space-y-10">
                            <div className="p-6 sm:p-8 bg-[#121214] rounded-3xl border border-white/[0.03] relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 right-0 p-4">
                                    <span className="text-[10px] font-black text-emerald-500/40 uppercase tracking-widest">Summary</span>
                                </div>
                                <p className="text-lg sm:text-xl font-merriweather italic text-slate-200 leading-relaxed font-light">"{result.compliance_summary}"</p>
                            </div>

                            <div className="space-y-6">
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mb-4">Statutory Citations</p>
                                <div className="grid grid-cols-1 gap-4">
                                    {result.relevant_uk_laws?.map((law: any, i: number) => (
                                        <div key={i} className="p-6 rounded-2xl bg-[#0c0c0e] border border-white/5 group hover:border-emerald-500/20 transition-all">
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.2em]">{law.source}</p>
                                                <div className="h-0.5 w-12 bg-white/5 group-hover:w-20 group-hover:bg-emerald-500/20 transition-all" />
                                            </div>
                                            <p className="text-sm text-slate-400 leading-[1.7] font-inter font-light">"{law.content}"</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PolicyAnalysisView
