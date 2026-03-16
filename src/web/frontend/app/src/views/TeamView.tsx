import { useState } from 'react'
import {
    UserPlus,
    Trash2
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { User } from '@/types'

const TeamView = ({ showToast }: { showToast: (msg: string, type: 'success' | 'error' | 'info') => void }) => {
    const [teamMembers, setTeamMembers] = useState<User[]>([
        { id: '1', name: 'Harish Sagawane', email: 'harish@example.com', role: 'Admin', status: 'Active', lastActive: '2 mins ago' },
        { id: '2', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'Editor', status: 'Active', lastActive: '1 hour ago' },
        { id: '3', name: 'Alex Thompson', email: 'alex@example.com', role: 'Viewer', status: 'Pending', lastActive: 'Never' },
    ])
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
    const [inviteEmail, setInviteEmail] = useState('')
    const [inviteRole, setInviteRole] = useState<'Editor' | 'Viewer'>('Viewer')

    const handleRoleChange = (userId: string, newRole: 'Admin' | 'Editor' | 'Viewer') => {
        setTeamMembers(prev => prev.map(member =>
            member.id === userId ? { ...member, role: newRole } : member
        ))
        showToast('Role updated successfully', 'success')
    }

    const handleRevoke = (userId: string) => {
        setTeamMembers(prev => prev.filter(member => member.id !== userId))
        showToast('Access revoked', 'success')
    }

    const handleInvite = () => {
        if (!inviteEmail.trim()) return
        const newMember: User = {
            id: Date.now().toString(),
            name: inviteEmail.split('@')[0],
            email: inviteEmail,
            role: inviteRole as any,
            status: 'Pending',
            lastActive: 'Never'
        }
        setTeamMembers(prev => [...prev, newMember])
        setIsInviteModalOpen(false)
        setInviteEmail('')
        showToast('Invitation sent successfully', 'success')
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 w-full max-w-7xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Team Management</h1>
                    <p className="text-slate-400 font-medium">Manage users and their access levels for Aegis Swarm</p>
                </div>
                <Button
                    onClick={() => setIsInviteModalOpen(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-6 h-11 rounded-xl shadow-lg shadow-emerald-500/20"
                >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Invite Member
                </Button>
            </div>

            <Card className="border-slate-800 glass border-slate-800/50 overflow-hidden">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800 bg-slate-900/30">
                                    <th className="text-left p-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">User</th>
                                    <th className="text-left p-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Role</th>
                                    <th className="text-left p-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Status</th>
                                    <th className="text-left p-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Last Active</th>
                                    <th className="text-right p-4 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teamMembers.map((member) => (
                                    <tr key={member.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="w-10 h-10 border border-slate-700 shadow-xl">
                                                    <AvatarFallback className="bg-emerald-500/10 text-emerald-500 font-black">
                                                        {member.name.split(' ').map(n => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold text-white tracking-tight">{member.name}</p>
                                                    <p className="text-xs text-slate-500 font-medium">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <Select
                                                value={member.role}
                                                onValueChange={(value: 'Admin' | 'Editor' | 'Viewer') => handleRoleChange(member.id, value)}
                                            >
                                                <SelectTrigger className="w-32 bg-slate-800/50 border-slate-700 text-white font-medium text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                                                    <SelectItem value="Admin">Admin</SelectItem>
                                                    <SelectItem value="Editor">Editor</SelectItem>
                                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </td>
                                        <td className="p-4">
                                            <Badge
                                                className={member.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}
                                            >
                                                {member.status}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-slate-400 text-xs font-bold uppercase tracking-wider">{member.lastActive}</td>
                                        <td className="p-4 text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRevoke(member.id)}
                                                className="text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
                <DialogContent className="bg-slate-950 border-slate-800 text-white shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tight">Invite Team Member</DialogTitle>
                        <DialogDescription className="text-slate-500 font-medium">
                            Send an invitation to join your Aegis Legal workspace.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-6">
                        <div className="space-y-3">
                            <Label htmlFor="email" className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="colleague@company.com"
                                className="bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-700 h-11 focus:ring-emerald-500/20 focus:border-emerald-500/50"
                            />
                        </div>
                        <div className="space-y-3">
                            <Label htmlFor="role" className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Workspace Role</Label>
                            <Select value={inviteRole} onValueChange={(value: 'Editor' | 'Viewer') => setInviteRole(value)}>
                                <SelectTrigger className="bg-slate-900/50 border-slate-800 text-white h-11">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                                    <SelectItem value="Editor">Editor - Can scan and view reports</SelectItem>
                                    <SelectItem value="Viewer">Viewer - View-only access</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="gap-3">
                        <Button variant="outline" onClick={() => setIsInviteModalOpen(false)} className="border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl h-11 font-bold">
                            Cancel
                        </Button>
                        <Button onClick={handleInvite} className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black rounded-xl h-11 px-8 shadow-lg shadow-emerald-500/20">
                            Send Invitation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default TeamView
