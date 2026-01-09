'use client';

import { useEffect, useState } from 'react';
import { useRequireAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Copy, Check, Plus, Shield, ShieldAlert, User, MoreHorizontal, Pencil, Key, Users } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'owner' | 'manager' | 'viewer';
    is_active: boolean;
    last_login: string | null;
}

interface UserInfo {
    name: string;
    email: string;
    role: string;
    client?: { company_name: string };
}

export default function TeamPage() {
    const auth = useRequireAuth(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Create Mode
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newData, setNewData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'viewer'
    });

    // Edit Mode
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [editData, setEditData] = useState({ name: '', role: '' });

    // Reset Password Mode
    const [isResetOpen, setIsResetOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [resetPassword, setResetPassword] = useState('');

    // Delete Mode
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

    useEffect(() => {
        const token = sessionStorage.getItem('accessToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUserInfo({
                    name: payload.name || 'User',
                    email: payload.email || '',
                    role: payload.role || 'viewer',
                    client: payload.company_name ? { company_name: payload.company_name } : undefined,
                });
            } catch { }
        }
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const data = await api.get<TeamMember[]>('/team/');
            setMembers(data);
        } catch (err) {
            console.error('Failed to fetch members:', err);
            toast.error('Failed to load team members');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await api.post('/team/create/', newData);
            toast.success('Team member created successfully');
            setNewData({ name: '', email: '', password: '', role: 'viewer' });
            setIsCreateOpen(false);
            fetchMembers();
        } catch (err: any) {
            toast.error(err.message || 'Failed to create member');
        } finally {
            setIsCreating(false);
        }
    };

    const handleEditClick = (member: TeamMember) => {
        setSelectedMember(member);
        setEditData({ name: member.name, role: member.role });
        setIsEditOpen(true);
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMember) return;
        setIsEditing(true);
        try {
            await api.patch(`/team/${selectedMember.id}/`, editData);
            toast.success('Member updated successfully');
            setIsEditOpen(false);
            fetchMembers();
        } catch (err: any) {
            toast.error(err.message || 'Failed to update member');
        } finally {
            setIsEditing(false);
        }
    };

    const handleResetClick = (member: TeamMember) => {
        setSelectedMember(member);
        setResetPassword('');
        setIsResetOpen(true);
    };

    const handleResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMember) return;
        setIsResetting(true);
        try {
            await api.patch(`/team/${selectedMember.id}/`, { password: resetPassword });
            toast.success('Password reset successfully');
            setIsResetOpen(false);
        } catch (err: any) {
            toast.error(err.message || 'Failed to reset password');
        } finally {
            setIsResetting(false);
        }
    };

    const handleDeleteClick = (member: TeamMember) => {
        setMemberToDelete(member);
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!memberToDelete) return;
        try {
            await api.delete(`/team/${memberToDelete.id}/`);
            toast.success('Team member removed');
            setIsDeleteOpen(false);
            setMemberToDelete(null);
            fetchMembers();
        } catch (err: any) {
            toast.error(err.message || 'Failed to remove member');
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'owner':
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Owner</span>;
            case 'manager':
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">Manager</span>;
            default:
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">Viewer</span>;
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard');
    };

    const canManage = userInfo?.role === 'owner' || userInfo?.role === 'manager';
    const isOwner = userInfo?.role === 'owner';

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                        <Users className="w-8 h-8 text-emerald-400" />
                        Team Members
                    </h1>
                    <p className="text-slate-400 mt-1">Manage access and roles for your team.</p>
                </div>
                {canManage && (
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl gap-2 font-medium">
                                <Plus className="w-4 h-4" />
                                Add Member
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="glass-card-heavy border-white/10 text-slate-200 sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Add New Member</DialogTitle>
                                <DialogDescription className="text-slate-400">
                                    Create a new account for a team member. They will use these credentials to log in.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreateMember} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                                    <Input
                                        id="name"
                                        placeholder="John Doe"
                                        value={newData.name}
                                        onChange={(e) => setNewData({ ...newData, name: e.target.value })}
                                        className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-slate-300">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="john@example.com"
                                        value={newData.email}
                                        onChange={(e) => setNewData({ ...newData, email: e.target.value })}
                                        className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-slate-300">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Min 8 characters"
                                        value={newData.password}
                                        onChange={(e) => setNewData({ ...newData, password: e.target.value })}
                                        className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                                        required
                                        minLength={8}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="role" className="text-slate-300">Role</Label>
                                    <Select
                                        value={newData.role}
                                        onValueChange={(value) => setNewData({ ...newData, role: value })}
                                    >
                                        <SelectTrigger className="bg-black/20 border-white/10 text-white focus:ring-1 focus:ring-emerald-500/50">
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                                            <SelectItem value="manager" className="focus:bg-emerald-500/20 focus:text-emerald-400">Manager</SelectItem>
                                            <SelectItem value="viewer" className="focus:bg-emerald-500/20 focus:text-emerald-400">Viewer</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-slate-500 pt-1">
                                        <strong>Managers</strong> can edit settings and manage orders. <strong>Viewers</strong> have read-only access.
                                    </p>
                                </div>
                                <DialogFooter className="pt-4">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setIsCreateOpen(false)}
                                        className="text-slate-400 hover:text-white hover:bg-white/5"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={isCreating}
                                        className="bg-emerald-600 hover:bg-emerald-500 text-white"
                                    >
                                        {isCreating ? 'Creating...' : 'Create Member'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            {/* Edit DIALOG */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="glass-card-heavy border-white/10 text-slate-200 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Edit Member</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Update details for <strong>{selectedMember?.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name" className="text-slate-300">Full Name</Label>
                            <Input
                                id="edit-name"
                                value={editData.name}
                                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-role" className="text-slate-300">Role</Label>
                            <Select
                                value={editData.role}
                                onValueChange={(value) => setEditData({ ...editData, role: value })}
                                disabled={selectedMember?.role === 'owner'}
                            >
                                <SelectTrigger className="bg-black/20 border-white/10 text-white focus:ring-1 focus:ring-emerald-500/50 disabled:opacity-50">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                                    <SelectItem value="manager" className="focus:bg-emerald-500/20 focus:text-emerald-400">Manager</SelectItem>
                                    <SelectItem value="viewer" className="focus:bg-emerald-500/20 focus:text-emerald-400">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter className="pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setIsEditOpen(false)}
                                className="text-slate-400 hover:text-white hover:bg-white/5"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isEditing}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white"
                            >
                                {isEditing ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Reset Password Dialog */}
            <Dialog open={isResetOpen} onOpenChange={setIsResetOpen}>
                <DialogContent className="glass-card-heavy border-white/10 text-slate-200 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Reset Password</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Set a new password for <strong>{selectedMember?.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleResetSubmit} className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label htmlFor="reset-password" className="text-slate-300">New Password</Label>
                            <div className="relative">
                                <Input
                                    id="reset-password"
                                    value={resetPassword}
                                    onChange={(e) => setResetPassword(e.target.value)}
                                    className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50 pr-10"
                                    placeholder="Enter new password"
                                    required
                                    minLength={8}
                                />
                                {resetPassword && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => copyToClipboard(resetPassword)}
                                        className="absolute right-0 top-0 h-full text-slate-400 hover:text-white"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                            <p className="text-xs text-slate-500">
                                At least 8 characters. Click info to copy.
                            </p>
                        </div>
                        <DialogFooter className="pt-4">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setIsResetOpen(false)}
                                className="text-slate-400 hover:text-white hover:bg-white/5"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isResetting}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white"
                            >
                                {isResetting ? 'Resetting...' : 'Reset Password'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent className="glass-card-heavy border-white/10 text-slate-200">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-400">
                            This action cannot be undone. This will permanently delete the account for <strong>{memberToDelete?.name}</strong> and remove their access to the portal.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="text-slate-400 hover:text-white border-white/10 hover:bg-white/5">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-500 hover:bg-red-600 text-white border-0">
                            Delete Account
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Members List */}
            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
                        <p className="text-slate-500 mt-4">Loading team...</p>
                    </div>
                ) : members.length === 0 ? (
                    <div className="glass-card p-12 text-center rounded-2xl border-dashed border-white/10">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                            <User className="w-8 h-8 text-slate-500" />
                        </div>
                        <h3 className="text-lg font-medium text-white">No team members</h3>
                        <p className="text-slate-400 mt-1">Get started by adding a new member to your team.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                className="glass-card p-4 rounded-xl flex items-center justify-between group hover:border-emerald-500/20 transition-all duration-300"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/20">
                                        {member.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-medium text-white">{member.name}</h3>
                                            {getRoleBadge(member.role)}
                                        </div>
                                        <p className="text-sm text-slate-400">{member.email}</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-4">
                                    <div className="text-right hidden sm:block">
                                        <p className="text-xs text-slate-500">Last login</p>
                                        <p className="text-sm text-slate-300">
                                            {member.last_login
                                                ? new Date(member.last_login).toLocaleDateString()
                                                : 'Never'}
                                        </p>
                                    </div>

                                    {canManage && member.role !== 'owner' && userInfo?.email !== member.email && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/10">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="bg-stone-900 border-white/10 text-slate-200">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                {isOwner && (
                                                    <>
                                                        <DropdownMenuItem className="focus:bg-white/10 cursor-pointer" onClick={() => handleEditClick(member)}>
                                                            <Pencil className="w-4 h-4 mr-2" />
                                                            Edit Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="focus:bg-white/10 cursor-pointer" onClick={() => handleResetClick(member)}>
                                                            <Key className="w-4 h-4 mr-2" />
                                                            Reset Password
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="bg-white/10" />
                                                    </>
                                                )}
                                                <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer" onClick={() => handleDeleteClick(member)}>
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Remove Member
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
