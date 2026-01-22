import { User, Building, Shield, CreditCard, Save } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-fade-in">
            <div>
                <h1 className="text-4xl font-black tracking-tight text-navy-900">Paramètres</h1>
                <p className="text-navy-400 font-medium mt-1">Gérez votre compte et vos informations d&apos;entreprise.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Navigation Tabs (Mobile simplified) */}
                <div className="space-y-2">
                    <button className="w-full flex items-center justify-between p-4 bg-white border border-transparent shadow-sm rounded-2xl text-navy-600 font-bold transition-all">
                        <div className="flex items-center gap-3">
                            <User size={18} />
                            Profil
                        </div>
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-transparent hover:bg-white rounded-2xl text-navy-400 hover:text-navy-600 transition-all font-medium">
                        <div className="flex items-center gap-3">
                            <Building size={18} />
                            Entreprise
                        </div>
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-transparent hover:bg-white rounded-2xl text-navy-400 hover:text-navy-600 transition-all font-medium">
                        <div className="flex items-center gap-3">
                            <Shield size={18} />
                            Sécurité
                        </div>
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-transparent hover:bg-white rounded-2xl text-navy-400 hover:text-navy-600 transition-all font-medium">
                        <div className="flex items-center gap-3">
                            <CreditCard size={18} />
                            Facturation
                        </div>
                    </button>
                </div>

                {/* Settings Content Area */}
                <div className="md:col-span-3 space-y-8">
                    {/* Section 1: Business Profile */}
                    <div className="bg-white rounded-[32px] border border-stone-200 p-8 shadow-sm">
                        <h3 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                            <Building size={20} className="text-navy-400" />
                            Identité de l&apos;auto-entreprise
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-navy-400 mb-2">SIRET</label>
                                <input
                                    type="text"
                                    defaultValue="123 456 789 00012"
                                    className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-navy-100 outline-none transition-all font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-navy-400 mb-2">Nom Commercial</label>
                                <input
                                    type="text"
                                    defaultValue="Séra Consulting"
                                    className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-navy-100 outline-none transition-all font-medium"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-black uppercase tracking-widest text-navy-400 mb-2">Commune (pour calcul CFE)</label>
                                <select className="w-full px-4 py-3 bg-stone-50 border border-stone-100 rounded-xl focus:ring-2 focus:ring-navy-100 outline-none transition-all font-medium appearance-none">
                                    <option>Courbevoie (92400)</option>
                                    <option>Paris (75001)</option>
                                    <option>Lyon (69001)</option>
                                    <option>Marseille (13000)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: RGPD Export */}
                    <div className="bg-white rounded-[32px] border border-stone-200 p-8 shadow-sm overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Shield size={120} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold text-navy-900 mb-2">Données & Confidentialité</h3>
                            <p className="text-sm text-navy-400 font-medium mb-6">Conformément au RGPD, vous pouvez exporter ou supprimer vos données.</p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <button className="px-6 py-3 bg-stone-100 text-navy-600 rounded-2xl font-bold text-sm hover:bg-stone-200 transition-all flex items-center justify-center gap-2">
                                    Exporter en JSON
                                </button>
                                <button className="px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-bold text-sm hover:bg-red-100 transition-all flex items-center justify-center gap-2">
                                    Supprimer mon compte
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Floating Action Bar */}
                    <div className="flex items-center justify-end gap-4 pt-4">
                        <button className="px-6 py-3 text-navy-400 font-bold hover:text-navy-600 transition-all">Annuler</button>
                        <button className="px-10 py-3 bg-navy-600 text-white rounded-2xl font-bold shadow-lg shadow-navy-100 hover:bg-navy-700 transition-all flex items-center gap-2">
                            <Save size={18} />
                            Enregistrer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
