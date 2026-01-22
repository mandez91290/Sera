import { ReactNode } from 'react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import {
    LayoutDashboard,
    Calculator,
    Bell,
    Settings,
    LogOut,
    TrendingUp,
    User,
    Search,
    Menu
} from 'lucide-react';

type Props = {
    children: ReactNode;
};

export default function DashboardLayout({ children }: Props) {
    const t = useTranslations('Common');

    return (
        <div className="flex h-screen bg-stone-50 font-sans text-navy-900 overflow-hidden">
            {/* Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-stone-200">
                <div className="p-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-navy-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-navy-100 italic">S</div>
                    <span className="text-2xl font-black tracking-tighter text-navy-800">Séra</span>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-3 px-4 py-3 text-navy-600 bg-navy-50 rounded-2xl font-bold transition-all shadow-sm"
                    >
                        <LayoutDashboard size={20} />
                        {t('dashboard')}
                    </Link>

                    <button className="w-full flex items-center gap-3 px-4 py-3 text-navy-400 hover:text-navy-600 hover:bg-stone-50 rounded-2xl font-medium transition-all group">
                        <Calculator size={20} className="group-hover:text-sage-500 transition-colors" />
                        Simulateur CFE
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-3 text-navy-400 hover:text-navy-600 hover:bg-stone-50 rounded-2xl font-medium transition-all group">
                        <TrendingUp size={20} className="group-hover:text-amber-500 transition-colors" />
                        Seuils TVA
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-3 text-navy-400 hover:text-navy-600 hover:bg-stone-50 rounded-2xl font-medium transition-all group">
                        <Bell size={20} className="group-hover:text-navy-600 transition-colors" />
                        Échéancier
                    </button>
                </nav>

                <div className="px-4 py-6 border-t border-stone-100 flex flex-col gap-1">
                    <Link
                        href="/dashboard/settings"
                        className="flex items-center gap-3 px-4 py-3 text-navy-400 hover:text-navy-600 hover:bg-stone-50 rounded-2xl font-medium transition-all"
                    >
                        <Settings size={20} />
                        {t('settings')}
                    </Link>

                    <Link
                        href="/"
                        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl font-medium transition-all"
                    >
                        <LogOut size={20} />
                        {t('logout')}
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-20 bg-white border-b border-stone-200 px-8 flex items-center justify-between z-10">
                    <div className="flex items-center gap-4 flex-1">
                        <button className="lg:hidden p-2 text-navy-600">
                            <Menu size={24} />
                        </button>
                        <div className="relative max-w-md w-full hidden sm:block">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-300" size={18} />
                            <input
                                type="text"
                                placeholder="Rechercher une déclaration, une date..."
                                className="w-full pl-12 pr-4 py-2.5 bg-stone-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-navy-100 focus:bg-white transition-all outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2.5 bg-stone-100 text-navy-600 rounded-xl hover:bg-stone-200 transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-10 w-px bg-stone-200 mx-2"></div>
                        <div className="flex items-center gap-3 px-2 py-1 hover:bg-stone-50 rounded-xl transition-colors cursor-pointer group">
                            <div className="w-10 h-10 bg-sage-100 rounded-full flex items-center justify-center text-sage-600 font-bold border-2 border-transparent group-hover:border-sage-200 transition-all">
                                <User size={20} />
                            </div>
                            <div className="hidden sm:block text-left">
                                <p className="text-sm font-bold text-navy-900 leading-none">Cédric M.</p>
                                <p className="text-[10px] text-navy-400 font-medium">Auto-entrepreneur</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Content */}
                <div className="flex-1 overflow-y-auto p-8 bg-stone-50/50">
                    <div className="max-w-6xl mx-auto">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
