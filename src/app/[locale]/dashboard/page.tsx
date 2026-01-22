import Image from 'next/image';
import {
    TrendingUp,
    AlertCircle,
    Clock,
    Euro,
    ArrowUpRight,
    Calculator,
    CalendarDays,
    CheckCircle2,
    Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function DashboardPage() {
    return (
        <div className="space-y-10 animate-fade-in p-2 md:p-0">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter text-navy-900 italic">Bonjour, Cédric</h1>
                    <p className="text-navy-400 font-bold mt-2">Votre écosystème fiscal est sous contrôle.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-5 h-14 bg-white border border-stone-200 rounded-[20px] shadow-sm flex items-center gap-3">
                        <span className="w-2.5 h-2.5 bg-sage-500 rounded-full animate-pulse"></span>
                        <span className="text-sm font-black text-navy-800 tracking-tight">Q1 2026 ACTIVE</span>
                    </div>
                    <Button size="lg" className="h-14 px-8 bg-navy-600 hover:bg-navy-700 text-white rounded-[20px] font-black text-md shadow-lg shadow-navy-100/50">
                        <Plus size={20} className="mr-2" />
                        Nouveau CA
                    </Button>
                </div>
            </div>

            {/* Primary Metrics Grid (Bento Style) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Metric 1: Actual Revenue */}
                <Card className="col-span-1 md:col-span-2 rounded-[40px] border-none shadow-xl shadow-navy-50/50 bg-white group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Euro size={120} />
                    </div>
                    <CardHeader className="pb-2 relative z-10">
                        <CardDescription className="text-navy-400 font-black uppercase tracking-widest text-[10px]">Total Encaissements (12m)</CardDescription>
                        <CardTitle className="text-5xl font-black text-navy-900 tracking-tighter leading-none mt-2">18 450,00 €</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-sage-50 text-sage-600 rounded-xl font-black text-xs">
                            <TrendingUp size={14} />
                            +12.5% vs 2025
                        </div>
                        <p className="text-xs text-navy-300 font-bold">Prochaine déclaration: 31 Jan.</p>
                    </CardContent>
                </Card>

                {/* Metric 2: Estimated CFE */}
                <Card className="rounded-[40px] border-none shadow-xl shadow-navy-50/50 bg-stone-50 group hover:bg-white transition-colors overflow-hidden">
                    <CardHeader className="pb-2">
                        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-4 group-hover:scale-110 transition-transform">
                            <Calculator size={24} />
                        </div>
                        <CardTitle className="text-3xl font-black text-navy-900 tracking-tighter">420 €</CardTitle>
                        <CardDescription className="font-bold text-navy-400">Provision CFE</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-amber-400 rounded-full"></span>
                            <span className="text-[10px] font-black text-navy-300 tracking-wider uppercase">Courbevoie (92)</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Metric 3: Status */}
                <Card className="rounded-[40px] border-none shadow-xl shadow-navy-50/50 bg-sage-400 text-white overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                    <CardHeader className="relative z-10">
                        <CheckCircle2 size={32} className="mb-4" />
                        <CardTitle className="text-3xl font-black tracking-tighter italic">Serein</CardTitle>
                        <CardDescription className="font-bold text-white/80">Aucune alerte en attente</CardDescription>
                    </CardHeader>
                    <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/20 rounded-full blur-2xl -translate-y-4 -translate-x-4"></div>
                </Card>
            </div>

            {/* Main Feature Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* TVA Threshold Section (Major Layout Enhancement) */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="rounded-[48px] border-none shadow-2xl shadow-navy-50 p-10 bg-white relative overflow-hidden">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
                            <div className="max-w-md">
                                <h3 className="text-3xl font-black text-navy-900 tracking-tightest mb-4 italic">Seuil de franchise TVA</h3>
                                <p className="text-navy-400 font-bold leading-relaxed">
                                    Vous êtes actuellement sous le seuil de franchise en base. <br className="hidden md:block" />
                                    Voici votre progression vers l'assujettissement.
                                </p>
                            </div>
                            {/* 3D Asset Integrated */}
                            <div className="w-32 h-32 relative shrink-0">
                                <Image src="/assets/tva.png" alt="TVA Asset" fill className="object-contain" />
                            </div>
                        </div>

                        <div className="space-y-10">
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <span className="text-[10px] font-black text-navy-300 uppercase tracking-[0.2em] mb-1 block">Alerte Majorée (Limite)</span>
                                        <p className="text-2xl font-black text-navy-800">39 100,00 €</p>
                                    </div>
                                    <span className="text-3xl font-black text-navy-200">47%</span>
                                </div>
                                <Progress value={47} className="h-6 bg-stone-100 rounded-full">
                                    <div className="h-full bg-navy-600 rounded-full shadow-lg shadow-navy-100" />
                                </Progress>
                            </div>

                            <div className="p-6 bg-sage-50 rounded-[30px] border border-sage-100 flex items-start gap-5">
                                <div className="p-3 bg-white rounded-2xl text-sage-600 shadow-sm shrink-0">
                                    <TrendingUp size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-navy-900 mb-1 leading-none uppercase text-xs tracking-wider">Analyse de Trajectoire</h4>
                                    <p className="text-sm font-bold text-navy-500 leading-relaxed italic">
                                        "Pas de panique ! À ce rythme de facturation, vous franchirez le premier seuil en Septembre prochain. Vous avez de la marge."
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Secondary Dashboard Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="rounded-[40px] border-none shadow-xl shadow-stone-100 bg-stone-50 p-8 flex items-center justify-between group cursor-pointer hover:bg-navy-600 transition-all">
                            <div className="space-y-1">
                                <h4 className="font-black text-navy-900 group-hover:text-white transition-colors italic text-xl">Calculateur CFE</h4>
                                <p className="text-xs font-bold text-navy-400 group-hover:text-white/60">Logiciel de simulation</p>
                            </div>
                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-navy-600 shadow-sm group-hover:rotate-12 transition-transform">
                                <Calculator size={24} />
                            </div>
                        </Card>

                        <Card className="rounded-[40px] border-none shadow-xl shadow-stone-100 bg-white p-8 flex items-center justify-between group cursor-pointer hover:bg-sage-400 transition-all">
                            <div className="space-y-1">
                                <h4 className="font-black text-navy-900 group-hover:text-sage-900 transition-colors italic text-xl">Exports Fiscaux</h4>
                                <p className="text-xs font-bold text-navy-400 group-hover:text-sage-800/60 transition-colors">Génération PDF/JSON</p>
                            </div>
                            <div className="w-14 h-14 bg-stone-50 rounded-2xl flex items-center justify-center text-navy-400 shadow-sm group-hover:bg-white group-hover:text-sage-600 transition-all">
                                <Euro size={24} />
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Timeline Sidebar (Right Column) */}
                <div className="space-y-8">
                    <Card className="rounded-[48px] border-none shadow-2xl shadow-navy-50 p-10 bg-white">
                        <h3 className="text-2xl font-black text-navy-900 mb-10 flex items-center gap-3">
                            <CalendarDays size={24} className="text-navy-400" />
                            Agenda Fiscal
                        </h3>

                        <div className="space-y-10 relative">
                            {/* Timeline Line */}
                            <div className="absolute left-6 top-2 bottom-2 w-px bg-stone-100" />

                            <div className="relative z-10 flex gap-6">
                                <div className="w-12 h-12 bg-red-500 text-white rounded-2xl flex flex-col items-center justify-center font-black shadow-lg shadow-red-100 italic scale-110">
                                    <span className="text-lg leading-none">31</span>
                                    <span className="text-[8px] uppercase">Jan</span>
                                </div>
                                <div className="pt-1">
                                    <p className="text-sm font-black text-navy-900">URSSAF CA Mensuel</p>
                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-50 py-1 px-2 rounded-lg mt-2 inline-block">Urgent • J-9</span>
                                </div>
                            </div>

                            <div className="relative z-10 flex gap-6 opacity-40 hover:opacity-100 transition-opacity group">
                                <div className="w-12 h-12 bg-stone-100 text-stone-400 rounded-2xl flex flex-col items-center justify-center font-black group-hover:bg-navy-600 group-hover:text-white transition-all italic">
                                    <span className="text-lg leading-none">28</span>
                                    <span className="text-[8px] uppercase">Féb</span>
                                </div>
                                <div className="pt-1">
                                    <p className="text-sm font-black text-navy-900">URSSAF CA Mensuel</p>
                                    <p className="text-[10px] font-bold text-navy-300">À venir</p>
                                </div>
                            </div>

                            <div className="relative z-10 flex gap-6 opacity-40 hover:opacity-100 transition-opacity group">
                                <div className="w-12 h-12 bg-stone-100 text-stone-400 rounded-2xl flex flex-col items-center justify-center font-black group-hover:bg-navy-600 group-hover:text-white transition-all italic">
                                    <span className="text-lg leading-none">31</span>
                                    <span className="text-[8px] uppercase">Mar</span>
                                </div>
                                <div className="pt-1">
                                    <p className="text-sm font-black text-navy-900">URSSAF CA Mensuel</p>
                                    <p className="text-[10px] font-bold text-navy-300">À venir</p>
                                </div>
                            </div>
                        </div>

                        <Button variant="outline" className="w-full mt-12 h-14 rounded-2xl font-black text-navy-500 hover:text-navy-900 hover:bg-stone-50 transition-all border-stone-200">
                            Calendrier Complet
                        </Button>
                    </Card>

                    {/* Help Card */}
                    <div className="p-1 w-full bg-gradient-to-br from-sage-200 via-white to-navy-200 rounded-[48px] shadow-xl shadow-stone-100 group">
                        <div className="bg-white rounded-[44px] p-10 flex flex-col items-center text-center">
                            <div className="w-20 h-20 relative mb-6 group-hover:rotate-12 transition-transform">
                                <Image src="/assets/cfe.png" alt="Help" fill className="object-contain" />
                            </div>
                            <h4 className="font-black text-navy-900 text-xl tracking-tighter italic mb-4">Besoin d'un expert ?</h4>
                            <p className="text-sm font-bold text-navy-400 leading-relaxed mb-8">
                                Nos comptables partenaires sont là pour valider vos chiffres en un clic.
                            </p>
                            <Button className="w-full bg-navy-900 hover:bg-black text-white rounded-2xl h-14 font-black">
                                Chat avec Séra+
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
