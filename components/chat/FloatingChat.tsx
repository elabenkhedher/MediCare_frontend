"use client"

import { useState, useEffect, useRef } from "react"
import { MessageSquare, X, Send, Mic, Square, User as UserIcon, Loader2, Play, Pause, ChevronLeft, Trash2, Pin, PinOff, AlertCircle, Info, Stethoscope, Bell, Sparkles, Moon as DoNotDisturbIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { useChatSocket } from "@/hooks/useChatSocket"
import { chatService, type ChatMessage } from "@/services/chat.service"
import { type User } from "@/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useSmartNotifications } from "@/hooks/useSmartNotifications"
import { MessagePriority } from "@/types/message"

export function FloatingChat() {
    const { user, refreshUser } = useCurrentUser()
    const { unreadCount, newMessage, deletedMessageId, setUnreadCount: setSocketUnread, clearNewMessage, clearDeletedMessage } = useChatSocket() // Renamed to avoid conflict
    const [isOpen, setIsOpen] = useState(false)
    const [selectedContact, setSelectedContact] = useState<User | null>(null)
    const [contacts, setContacts] = useState<User[]>([])
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputText, setInputText] = useState("")
    const [loading, setLoading] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
    const [priority, setPriority] = useState<MessagePriority>('normal')
    const scrollRef = useRef<HTMLDivElement>(null)

    // Smart Notifications & Consultation Mode
    const isInConsultation = user?.is_in_consultation || false
    const { handleNewMessage, unreadCount: smartUnread, urgentCount, setUnreadCount, resetCounts } = useSmartNotifications({ isInConsultation })

    // Sync socket unread with smart notif
    useEffect(() => {
        setUnreadCount(prev => Math.max(prev, unreadCount))
    }, [unreadCount, setUnreadCount])

    // Fetch initial unread count
    useEffect(() => {
        if (user) {
            const fetchUnreadCount = async () => {
                try {
                    const count = await chatService.getUnreadCount()
                    setUnreadCount(count)
                } catch (error) {
                    console.error("Failed to fetch unread count", error)
                }
            }
            fetchUnreadCount()
        }
    }, [user, setUnreadCount])

    // Handle new messages from WebSocket
    useEffect(() => {
        if (newMessage) {
            handleNewMessage(newMessage) // Pass to smart notification logic

            // If the message is from the currently selected contact, add it to messages
            if (selectedContact && (newMessage.sender === Number(selectedContact.id))) {
                setMessages((prev) => [...prev, newMessage])
                // Mark as read immediately
                chatService.markAsRead(Number(selectedContact.id))
                // Technically should decrement unread count here if our hook supported it,
                // but for now let's just rely on visual read status in chat
            }
            clearNewMessage()
        }
    }, [newMessage, selectedContact, clearNewMessage, handleNewMessage])

    // Handle message deletions from WebSocket
    useEffect(() => {
        if (deletedMessageId) {
            setMessages((prev) => prev.filter((m) => m.id !== deletedMessageId))
            clearDeletedMessage()
        }
    }, [deletedMessageId, clearDeletedMessage])

    // Fetch contacts
    useEffect(() => {
        if (isOpen && user && (user.role === "doctor" || user.role === "secretary" || user.role === "admin")) {
            const fetchContacts = async () => {
                try {
                    const data = await chatService.getContacts()
                    // Handle paginated response
                    setContacts(Array.isArray(data) ? data : (data as any).results || [])
                } catch (error) {
                    console.error("Failed to fetch contacts", error)
                }
            }
            fetchContacts()
        }
    }, [isOpen, user])

    // Fetch messages when a contact is selected (no more polling)
    useEffect(() => {
        if (selectedContact && isOpen) {
            const fetchMessages = async () => {
                try {
                    const data = await chatService.getMessages(selectedContact.id)
                    // Handle paginated response
                    setMessages(Array.isArray(data) ? data : (data as any).results || [])
                    // Mark as read
                    await chatService.markAsRead(Number(selectedContact.id))
                } catch (error) {
                    console.error("Failed to fetch messages", error)
                }
            }

            fetchMessages()
        }
    }, [selectedContact, isOpen])

    // Scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSendMessage = async () => {
        if ((!inputText.trim() && !isRecording) || !selectedContact) return

        try {
            const msg = await chatService.sendMessage(Number(selectedContact.id), inputText, undefined, priority)
            setMessages((prev) => [...prev, msg])
            setInputText("")
            setPriority('normal') // Reset priority
        } catch (error) {
            console.error("Failed to send message", error)
        }
    }

    const handleDeleteMessage = async (messageId: number) => {
        try {
            await chatService.deleteMessage(messageId)
            setMessages((prev) => prev.filter((m) => m.id !== messageId))
        } catch (error) {
            console.error("Failed to delete message", error)
        }
    }

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const recorder = new MediaRecorder(stream)
            const chunks: BlobPart[] = []

            recorder.ondataavailable = (e) => chunks.push(e.data)
            recorder.onstop = async () => {
                const blob = new Blob(chunks, { type: "audio/webm" })
                const file = new File([blob], "voice_message.webm", { type: "audio/webm" })

                if (selectedContact) {
                    try {
                        const msg = await chatService.sendMessage(Number(selectedContact.id), "", file)
                        setMessages((prev) => [...prev, msg])
                    } catch (error) {
                        console.error("Failed to send voice message", error)
                    }
                }
                stream.getTracks().forEach(track => track.stop())
            }

            recorder.start()
            setMediaRecorder(recorder)
            setIsRecording(true)
        } catch (error) {
            console.error("Failed to start recording", error)
        }
    }

    const stopRecording = () => {
        if (mediaRecorder && isRecording) {
            mediaRecorder.stop()
            setIsRecording(false)
        }
    }

    const toggleConsultationMode = async () => {
        try {
            const res = await chatService.toggleConsultationMode()
            // For now, we manually update the user object or trigger a re-fetch if possible.
            // Since useCurrentUser allows mutation or we can just force update localized state if user obj is read-only.
            if (user && refreshUser) {
                // Refresh user state from backend to get updated is_in_consultation
                await refreshUser()
            }
        } catch (error) {
            console.error("Failed to toggle consultation mode", error)
        }
    }

    const togglePinMessage = async (msg: ChatMessage) => {
        try {
            let updatedMsg;
            if (msg.is_pinned) {
                updatedMsg = await chatService.unpinMessage(msg.id)
            } else {
                updatedMsg = await chatService.pinMessage(msg.id)
            }
            setMessages(prev => prev.map(m => m.id === msg.id ? updatedMsg : m))
        } catch (error) {
            console.error("Failed to toggle pin", error)
        }
    }

    const quickReplies = ["D’accord", "C’est fait", "Je m’en occupe", "Merci"]

    if (!user || (user.role !== "doctor" && user.role !== "secretary" && user.role !== "admin")) return null

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {isOpen ? (
                <Card className="w-[380px] h-[600px] flex flex-col shadow-2xl shadow-primary/20 border-border/50 bg-white/80 backdrop-blur-xl overflow-hidden animate-in slide-in-from-bottom-10 rounded-[2rem] ring-1 ring-white/50">
                    <CardHeader
                        className="p-6 border-b border-border/10 flex flex-col space-y-2 shrink-0 transition-all duration-300 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
                        {isInConsultation && <div className="absolute inset-0 bg-violet-500/10" />}

                        <div className="flex flex-row items-center justify-between w-full relative z-10">
                            <div className="flex items-center gap-3">
                                {selectedContact ? (
                                    <>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-9 w-9 -ml-2 rounded-full hover:bg-white/40 transition-colors"
                                            onClick={() => setSelectedContact(null)}
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </Button>
                                        <div className="flex flex-col">
                                            <CardTitle className="text-base font-black tracking-tight text-foreground">{selectedContact.first_name} {selectedContact.last_name}</CardTitle>
                                            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground/80">{selectedContact.role}</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                                            <MessageSquare className="h-5 w-5" />
                                        </div>
                                        <div className="flex flex-col">
                                            <CardTitle className="text-lg font-black tracking-tight text-foreground">Messagerie</CardTitle>
                                            <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60 w-full">Interne & Sécurisée</span>
                                        </div>
                                        {urgentCount > 0 && (
                                            <Badge variant="destructive" className="ml-2 animate-pulse px-2 h-5 text-[9px] font-black uppercase tracking-widest shadow-red-200 shadow-md">
                                                {urgentCount} urgents
                                            </Badge>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                {user.role === 'doctor' && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={cn("h-8 w-8 rounded-full hover:bg-white/40 transition-all", isInConsultation && "bg-violet-100 text-violet-700 hover:bg-violet-200")}
                                        onClick={toggleConsultationMode}
                                        title={isInConsultation ? "Désactiver mode consultation" : "Activer mode consultation"}
                                    >
                                        {isInConsultation ? <Stethoscope className="h-4 w-4 fill-current" /> : <Stethoscope className="h-4 w-4" />}
                                    </Button>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-full hover:bg-white/40 transition-colors"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                        {isInConsultation && (
                            <div className="relative z-10 mx-auto">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100/50 border border-violet-200 text-[10px] font-bold text-violet-700 uppercase tracking-wide">
                                    <DoNotDisturbIcon className="h-3 w-3" /> Mode Consultation
                                </span>
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="flex-grow p-0 overflow-hidden relative flex flex-col bg-slate-50/50">
                        {selectedContact ? (
                            <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-6 custom-scrollbar">
                                {messages.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-10 opacity-50 space-y-3">
                                        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center">
                                            <Sparkles className="h-8 w-8 text-slate-300" />
                                        </div>
                                        <div className="text-sm font-medium text-slate-400">Démarrez la conversation</div>
                                    </div>
                                )}

                                {messages.filter(m => m.is_pinned).length > 0 && (
                                    <div className="sticky top-0 z-10 my-2 px-2">
                                        <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-primary/10 shadow-sm space-y-2">
                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-primary uppercase tracking-widest">
                                                <Pin className="h-3 w-3 fill-current" /> Messages Épinglés
                                            </div>
                                            <div className="space-y-1.5">
                                                {messages.filter(m => m.is_pinned).map(m => (
                                                    <div key={m.id} className="bg-slate-50 p-2 rounded-xl flex justify-between items-center group/pin border border-slate-100 text-xs">
                                                        <span className="truncate font-medium text-slate-600">{m.content}</span>
                                                        <Button variant="ghost" size="icon" className="h-5 w-5 text-slate-400 hover:text-primary opacity-0 group-hover/pin:opacity-100 transition-opacity" onClick={() => togglePinMessage(m)}>
                                                            <PinOff className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            "flex flex-col max-w-[85%] animate-in slide-in-from-bottom-2 fade-in duration-300",
                                            msg.sender === Number(user.id) ? "ml-auto items-end" : "mr-auto items-start"
                                        )}
                                    >
                                        {msg.priority === 'urgent' && (
                                            <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-1 mb-1 animate-pulse">
                                                <AlertCircle className="h-3 w-3" /> Priorité Haute
                                            </span>
                                        )}
                                        <div
                                            className={cn(
                                                "p-4 rounded-[1.25rem] text-sm shadow-sm relative group/msg transition-all duration-200 border",
                                                msg.sender === Number(user.id)
                                                    ? "bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-br-sm border-primary/20 shadow-primary/10"
                                                    : msg.priority === 'urgent'
                                                        ? "bg-rose-50 text-rose-900 border-rose-200 rounded-bl-sm shadow-rose-100"
                                                        : "bg-white text-slate-700 border-slate-100 rounded-bl-sm shadow-slate-100",
                                                msg.is_pinned && "ring-2 ring-primary/30 ring-offset-2"
                                            )}
                                        >
                                            <p className="leading-relaxed">{msg.content}</p>

                                            {msg.voice_message && (
                                                <div className="flex items-center gap-3 mt-3 bg-black/5 rounded-xl p-2 pr-4">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className={cn(
                                                            "h-8 w-8 rounded-full shadow-sm",
                                                            msg.sender === Number(user.id) ? "bg-white/20 hover:bg-white/30 text-white" : "bg-white hover:bg-slate-50 text-primary"
                                                        )}
                                                        onClick={() => {
                                                            const audio = new Audio(msg.voice_message!)
                                                            audio.play()
                                                        }}
                                                    >
                                                        <Play className="h-4 w-4 ml-0.5" fill="currentColor" />
                                                    </Button>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-bold uppercase tracking-wide opacity-80">Message Vocal</span>
                                                        <div className="h-1 w-16 bg-current opacity-20 rounded-full mt-1" />
                                                    </div>
                                                </div>
                                            )}

                                            <div className={cn("absolute top-2 flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 transition-all duration-200",
                                                msg.sender === Number(user.id) ? "-left-10" : "-right-10"
                                            )}>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-full bg-white/80 backdrop-blur shadow-sm border border-slate-100 hover:scale-110 transition-transform"
                                                    onClick={() => togglePinMessage(msg)}
                                                    title={msg.is_pinned ? "Désépingler" : "Épingler"}
                                                >
                                                    {msg.is_pinned ? <PinOff className="h-3 w-3 text-primary" /> : <Pin className="h-3 w-3 text-slate-400" />}
                                                </Button>
                                                {msg.sender === Number(user.id) && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 rounded-full bg-white/80 backdrop-blur shadow-sm border border-slate-100 hover:text-rose-600 hover:scale-110 transition-transform"
                                                        onClick={() => handleDeleteMessage(msg.id)}
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1.5 px-1 opacity-70">
                                            <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {msg.is_read && msg.sender === Number(user.id) && (
                                                <span className="h-1.5 w-1.5 rounded-full bg-primary" title="Lu" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ScrollArea className="flex-grow">
                                <div className="p-4 space-y-3">
                                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 px-2 my-2">Vos Contacts</div>
                                    {contacts.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 space-y-3 opacity-50">
                                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                            <span className="text-xs font-medium">Synchronisation...</span>
                                        </div>
                                    ) : (
                                        contacts.map((contact) => (
                                            <button
                                                key={contact.id}
                                                onClick={() => setSelectedContact(contact)}
                                                className="w-full flex items-center gap-4 p-3 hover:bg-white rounded-2xl transition-all duration-200 border border-transparent hover:border-primary/10 hover:shadow-lg hover:shadow-primary/5 group"
                                            >
                                                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300 relative overflow-hidden">
                                                    <UserIcon className="h-5 w-5 text-slate-500 group-hover:text-primary transition-colors" />
                                                </div>
                                                <div className="flex-grow overflow-hidden text-left">
                                                    <p className="text-sm font-bold text-slate-700 group-hover:text-primary transition-colors truncate">{contact.first_name} {contact.last_name}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className={cn(
                                                            "h-1.5 w-1.5 rounded-full",
                                                            contact.is_online ? "bg-emerald-500" : "bg-slate-300"
                                                        )} />
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                                                            {contact.role === 'doctor' ? 'Médecin' : contact.role === 'secretary' ? 'Secrétaire' : 'Admin'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <ChevronLeft className="h-4 w-4 text-slate-300 rotate-180 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                                            </button>
                                        ))
                                    )}
                                </div>
                            </ScrollArea>
                        )}
                    </CardContent>

                    {selectedContact && (
                        <CardFooter className="p-4 bg-white/80 backdrop-blur-md border-t border-border/10 shrink-0 flex flex-col gap-3">
                            {/* Mini Assistant Suggestions */}
                            <div className="w-full flex gap-2 overflow-x-auto no-scrollbar pb-1">
                                {quickReplies.map(reply => (
                                    <button
                                        key={reply}
                                        onClick={() => setInputText(reply)}
                                        className="bg-slate-50 border border-slate-100 hover:border-primary/30 hover:bg-primary/5 hover:text-primary text-[10px] font-bold px-3 py-1.5 rounded-full transition-all whitespace-nowrap"
                                    >
                                        {reply}
                                    </button>
                                ))}
                            </div>

                            <div className="flex w-full items-end gap-2">
                                <div className="flex flex-col gap-2 flex-1">
                                    <Input
                                        placeholder={priority === 'urgent' ? "Message URGENT..." : "Écrivez votre message..."}
                                        value={inputText}
                                        onChange={(e) => setInputText(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault()
                                                handleSendMessage()
                                            }
                                        }}
                                        className={cn(
                                            "min-h-[48px] rounded-2xl bg-slate-50 border-slate-200 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all font-medium text-sm pl-4 pr-10",
                                            priority === 'urgent' && "border-rose-200 bg-rose-50/50 focus:border-rose-300 focus:ring-rose-500/10 placeholder:text-rose-400"
                                        )}
                                    />
                                    <div className="flex items-center gap-2">
                                        <Select value={priority} onValueChange={(v) => setPriority(v as MessagePriority)}>
                                            <SelectTrigger className={cn("h-7 text-[10px] font-bold uppercase tracking-wider w-auto border-none bg-transparent hover:bg-slate-100 shadow-none px-2 rounded-lg gap-1",
                                                priority === 'urgent' ? "text-rose-500" : "text-slate-500")}>
                                                <div className={cn("h-1.5 w-1.5 rounded-full mr-1", priority === 'urgent' ? "bg-rose-500" : "bg-slate-400")} />
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-none shadow-xl">
                                                <SelectItem value="normal" className="text-xs font-medium">Normal</SelectItem>
                                                <SelectItem value="urgent" className="text-xs font-bold text-rose-500">Urgent</SelectItem>
                                                <SelectItem value="important" className="text-xs font-bold text-amber-500">Important</SelectItem>
                                            </SelectContent>
                                        </Select>

                                        <div className="h-3 w-[1px] bg-slate-200" />

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={cn("h-7 px-2 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100 rounded-lg gap-1", isRecording ? "text-rose-500 animate-pulse" : "text-slate-500")}
                                            onClick={isRecording ? stopRecording : startRecording}
                                        >
                                            {isRecording ? <Square className="h-3 w-3 fill-current" /> : <Mic className="h-3 w-3" />}
                                            {isRecording ? "Arrêter" : "Vocal"}
                                        </Button>
                                    </div>
                                </div>

                                <Button
                                    size="icon"
                                    className="h-12 w-12 rounded-2xl shadow-xl shadow-primary/20 bg-gradient-to-br from-primary to-primary/90 hover:scale-105 active:scale-95 transition-all shrink-0 mb-auto"
                                    onClick={handleSendMessage}
                                    disabled={!inputText.trim() && !isRecording}
                                >
                                    <Send className="h-5 w-5 ml-0.5" />
                                </Button>
                            </div>
                        </CardFooter>
                    )}
                </Card>
            ) : (
                <div className="relative group/trigger">
                    <Button
                        size="icon"
                        className={cn(
                            "h-16 w-16 rounded-[1.25rem] shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all duration-300 hover:-translate-y-1 relative z-10",
                            urgentCount > 0 ? "bg-gradient-to-br from-rose-500 to-red-600 animate-pulse" : "bg-gradient-to-br from-primary to-primary/90"
                        )}
                        onClick={() => setIsOpen(true)}
                    >
                        <MessageSquare className="h-7 w-7" />
                    </Button>
                    <div className="absolute inset-0 rounded-[1.25rem] bg-primary blur-md opacity-40 group-hover/trigger:opacity-70 transition-opacity" />

                    {(smartUnread > 0 || urgentCount > 0) && (
                        <div className={cn(
                            "absolute -top-2 -right-2 h-7 w-7 rounded-xl flex items-center justify-center text-[10px] font-black shadow-lg animate-in zoom-in border-[3px] border-background z-20",
                            urgentCount > 0 ? "bg-rose-500 text-white" : "bg-blue-500 text-white"
                        )}>
                            {smartUnread > 9 ? '9+' : smartUnread}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
