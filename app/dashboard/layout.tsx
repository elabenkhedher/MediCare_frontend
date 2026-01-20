import type React from "react"
import { Navbar } from "@/components/layout/Navbar"
import { Sidebar } from "@/components/layout/Sidebar"
import { FloatingChat } from "@/components/chat/FloatingChat"
import FCMInit from "@/components/layout/FCMInit"
import { DoctorShortcuts } from "@/components/layout/DoctorShortcuts"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col h-screen">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-auto bg-muted/30 p-6">{children}</main>
            </div>
            <FloatingChat />
            <FCMInit />
            <DoctorShortcuts />
        </div>
    )
}
