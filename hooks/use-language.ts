"use client"

import { useState, useCallback } from "react"

export type Language = "en" | "fr" | "ar"

const translations = {
  en: {
    login: "Login",
    username: "Username",
    password: "Password",
    role: "Role",
    signIn: "Sign In",
    doctor: "Doctor",
    secretary: "Secretary",
    patient: "Patient",
    admin: "Admin",
    medicareHub: "MediCare Hub",
    professionalHealthcare: "Professional Healthcare Management",
    selectLanguage: "Select Language",
    invalidCredentials: "Invalid username or password",
    welcome: "Welcome",
    logout: "Logout",
    dashboard: "Dashboard",
    patients: "Patients",
    appointments: "Appointments",
    prescriptions: "Prescriptions",
    consultations: "Consultations",
    settings: "Settings",
    profile: "Profile",
  },
  fr: {
    login: "Connexion",
    username: "Nom d'utilisateur",
    password: "Mot de passe",
    role: "Rôle",
    signIn: "Se connecter",
    doctor: "Médecin",
    secretary: "Secrétaire",
    patient: "Patient",
    admin: "Admin",
    medicareHub: "MediCare Hub",
    professionalHealthcare: "Gestion Professionnelle des Soins de Santé",
    selectLanguage: "Sélectionner la langue",
    invalidCredentials: "Nom d'utilisateur ou mot de passe invalide",
    welcome: "Bienvenue",
    logout: "Déconnexion",
    dashboard: "Tableau de bord",
    patients: "Patients",
    appointments: "Rendez-vous",
    prescriptions: "Ordonnances",
    consultations: "Consultations",
    settings: "Paramètres",
    profile: "Profil",
  },
  ar: {
    login: "تسجيل الدخول",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    role: "الدور",
    signIn: "تسجيل الدخول",
    doctor: "طبيب",
    secretary: "سكرتير",
    patient: "مريض",
    admin: "مسؤول",
    medicareHub: "مركز الرعاية الطبية",
    professionalHealthcare: "إدارة الرعاية الصحية المهنية",
    selectLanguage: "اختر اللغة",
    invalidCredentials: "اسم مستخدم أو كلمة مرور غير صحيحة",
    welcome: "مرحبا",
    logout: "تسجيل الخروج",
    dashboard: "لوحة التحكم",
    patients: "المرضى",
    appointments: "المواعيد",
    prescriptions: "الوصفات الطبية",
    consultations: "الاستشارات",
    settings: "الإعدادات",
    profile: "الملف الشخصي",
  },
}

export function useLanguage() {
  const getInitialLanguage = (): Language => {
    if (typeof window === 'undefined') return 'en'
    const stored = localStorage.getItem('language') as Language
    if (stored && ['en', 'fr', 'ar'].includes(stored)) return stored
    const browserLang = navigator.language.slice(0, 2) as Language
    if (['en', 'fr', 'ar'].includes(browserLang)) return browserLang
    return 'en'
  }

  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  const t = useCallback(
    (key: keyof typeof translations.en): string => {
      return translations[language][key] || key
    },
    [language],
  )

  const setLang = useCallback((lang: Language) => {
    setLanguageState(lang)
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang)
    }
  }, [])

  return { language, setLanguage: setLang, t }
}
