'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    LayoutDashboard,
    ShoppingBag,
    ClipboardList,
    Package,
    Users,
    Settings,
    LogOut,
    MessageSquare,
    PanelLeft,
} from 'lucide-react';

interface ClientSidebarProps {
    companyName?: string;
}

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/shopify', label: 'Shopify', icon: ShoppingBag },
    { href: '/dashboard/orders', label: 'Orders', icon: ClipboardList },
    { href: '/dashboard/products', label: 'Products', icon: Package },
    { href: '/dashboard/customers', label: 'Customers', icon: Users },
    { href: '/dashboard/team', label: 'Team', icon: Users },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function ClientSidebar({ companyName }: ClientSidebarProps) {
    const pathname = usePathname();
    const { toggleSidebar, state } = useSidebar();

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-white/10 bg-slate-900/40 backdrop-blur-xl"
        >
            {/* Header with Logo */}
            <SidebarHeader className="p-4 border-b border-white/5 group-data-[collapsible=icon]:p-2">
                <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
                    <div className="w-10 h-10 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0 transition-all duration-200">
                        <MessageSquare className="w-5 h-5 group-data-[collapsible=icon]:w-4 group-data-[collapsible=icon]:h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                        <h1 className="text-lg font-bold text-white tracking-tight truncate" style={{ fontFamily: 'Sora, sans-serif' }}>
                            {companyName || 'ShopSync'}
                        </h1>
                        <p className="text-xs text-emerald-400 uppercase tracking-wider font-medium">Client Portal</p>
                    </div>
                </div>
            </SidebarHeader>

            {/* Navigation */}
            <SidebarContent className="p-2">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-2 py-2">
                        Menu
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map((item) => {
                                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                                const Icon = item.icon;
                                return (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.label}
                                            className={`
                                                rounded-xl transition-all duration-200
                                                ${isActive
                                                    ? 'bg-gradient-to-r from-emerald-500/15 to-transparent border-l-2 border-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                                }
                                            `}
                                        >
                                            <Link href={item.href}>
                                                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-emerald-400'}`} />
                                                <span className="font-medium">{item.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* Footer with toggle and logout */}
            <SidebarFooter className="p-2 border-t border-white/5">
                <SidebarMenu>
                    {/* Toggle Button */}
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={toggleSidebar}
                            tooltip={state === 'collapsed' ? 'Expand' : 'Collapse'}
                            className="rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all"
                        >
                            <PanelLeft className="w-5 h-5 text-slate-500 group-hover:text-emerald-400" />
                            <span className="font-medium">{state === 'collapsed' ? 'Expand' : 'Collapse'}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>

                    {/* Logout */}
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={logout}
                            tooltip="Logout"
                            className="rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                            <LogOut className="w-5 h-5 text-slate-500 group-hover:text-red-400" />
                            <span className="font-medium">Logout</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
