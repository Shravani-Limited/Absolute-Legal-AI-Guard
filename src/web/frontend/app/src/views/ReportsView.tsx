import {
    FileText,
    Download,
    Search
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const ReportsView = () => {
    const reports = [
        { id: 'RPT-001', name: 'Monthly DPA 2018 Compliance Audit - Feb 2026', date: '2026-02-14', size: '2.4 MB' },
        { id: 'RPT-002', name: 'Quarterly ICO Transparency Report Q1 2026', date: '2026-01-31', size: '5.1 MB' },
        { id: 'RPT-003', name: 'Internal Policy Gap Analysis (Ground Truth)', date: '2026-02-05', size: '1.8 MB' },
        { id: 'RPT-004', name: 'GDPR PII Masking Efficacy Summary', date: '2026-02-01', size: '3.2 MB' },
    ]

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Compliance Reports</h1>
                    <p className="text-slate-400">Access and download your historical compliance audits</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input placeholder="Search reports..." className="pl-10 bg-slate-800 border-slate-700 text-white w-full sm:w-64" />
                    </div>
                </div>
            </div>

            <Card className="border-slate-800 glass border-slate-800/50">
                <CardHeader>
                    <CardTitle className="text-white">Recent Reports</CardTitle>
                    <CardDescription className="text-slate-400">Generated within the last 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {reports.map((report) => (
                            <div key={report.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-emerald-500/30 transition-all group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors">
                                        <FileText className="w-6 h-6 text-slate-400 group-hover:text-emerald-500" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white group-hover:text-emerald-400 transition-colors">{report.name}</p>
                                        <p className="text-xs text-slate-500 uppercase tracking-widest font-medium">{report.id} • {report.date} • {report.size}</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10">
                                    <Download className="w-5 h-5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default ReportsView
