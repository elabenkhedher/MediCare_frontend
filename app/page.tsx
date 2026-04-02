"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Shield, Clock, FileText, ChevronRight, Activity, Users, Lock } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[100px] animate-pulse delay-1000" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-white/20 glass">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/20">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <span className="text-2xl font-black tracking-tight">
              MediCare<span className="text-primary">Hub</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="font-bold uppercase tracking-wider text-xs">
                Se connecter
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest animate-in opacity-0 stagger-1">
              <Activity className="w-4 h-4" />
              Plateforme Médicale Intelligente
            </div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight animate-in opacity-0 stagger-2">
              Votre santé, notre <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                priorité technologique
              </span>
            </h1>

            <p className="text-xl text-muted-foreground font-medium max-w-2xl mx-auto animate-in opacity-0 stagger-3">
              Gérez votre clinique en toute simplicité avec MediCareHub. Une solution complète, sécurisée et intuitive pour les professionnels de santé d'aujourd'hui.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in opacity-0 stagger-4">
              <Link href="/auth/login" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-16 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-bold shadow-2xl shadow-primary/30 transition-all hover:scale-105">
                  Commencer maintenant
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="py-12 border-t border-white/20">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary/60" />
            <span className="font-black tracking-tight">
              MediCare<span className="text-primary/60">Hub</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            © {new Date().getFullYear()} MediCareHub. Tous droits réservés. Construit avec passion pour la santé.
          </p>
        </div>
      </footer>
    </div>
  )
}
