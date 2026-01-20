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
    const { unreadCount, newMessage, setUnreadCount: setSocketUnread, clearNewMessage } = useChatSocket() // Renamed to avoid conflict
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
                <Card className="w-[350px] h-[500px] flex flex-col shadow-2xl border-primary/20 bg-background overflow-hidden animate-in slide-in-from-bottom-5">
                    <CardHeader className="p-4 border-b bg-primary text-primary-foreground flex flex-col space-y-2 shrink-0 transition-colors duration-300"
                        style={{ backgroundColor: isInConsultation ? '#7c3aed' : undefined }} // Violet for consultation mode
                    >
                        <div className="flex flex-row items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                {selectedContact ? (
                                    <>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary-foreground hover:bg-white/10" onClick={() => setSelectedContact(null)}>
                                            <ChevronLeft className="h-5 w-5" />
                                        </Button>
                                        <div className="flex flex-col">
                                            <CardTitle className="text-sm font-semibold">{selectedContact.first_name} {selectedContact.last_name}</CardTitle>
                                            <span className="text-[10px] opacity-80">{selectedContact.role}</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-sm font-bold">Cabinet - Messagerie</CardTitle>
                                        {urgentCount > 0 && (
                                            <Badge variant="destructive" className="animate-pulse px-1.5 h-5 text-[10px]">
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
                                        className={cn("h-8 w-8 text-primary-foreground hover:bg-white/10", isInConsultation && "bg-white/20")}
                                        onClick={toggleConsultationMode}
                                        title={isInConsultation ? "Désactiver mode consultation" : "Activer mode consultation"}
                                    >
                                        {isInConsultation ? <Stethoscope className="h-4 w-4 fill-current" /> : <Stethoscope className="h-4 w-4" />}
                                    </Button>
                                )}
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-primary-foreground hover:bg-white/10" onClick={() => setIsOpen(false)}>
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                        {isInConsultation && (
                            <div className="text-[10px] bg-white/10 rounded px-2 py-1 text-center font-medium flex items-center justify-center gap-1">
                                <DoNotDisturbIcon className="h-3 w-3" /> Mode Consultation activé (Silencieux sauf urgences)
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="flex-grow p-0 overflow-hidden relative flex flex-col bg-muted/5">
                        {selectedContact ? (
                            <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 && (
                                    <div className="text-center py-10 text-muted-foreground text-xs italic">Début de la conversation</div>
                                )}

                                {messages.filter(m => m.is_pinned).length > 0 && (
                                    <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm p-2 rounded-lg border shadow-sm mb-2 text-xs">
                                        <div className="flex items-center gap-1 font-bold text-primary mb-1">
                                            <Pin className="h-3 w-3 fill-current" /> Épinglés
                                        </div>
                                        <div className="space-y-1">
                                            {messages.filter(m => m.is_pinned).map(m => (
                                                <div key={m.id} className="bg-muted p-1.5 rounded flex justify-between items-center group/pin">
                                                    <span className="truncate">{m.content}</span>
                                                    <Button variant="ghost" size="icon" className="h-4 w-4 text-muted-foreground opacity-0 group-hover/pin:opacity-100" onClick={() => togglePinMessage(m)}>
                                                        <PinOff className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            "flex flex-col max-w-[85%]",
                                            msg.sender === Number(user.id) ? "ml-auto items-end" : "mr-auto items-start"
                                        )}
                                    >
                                        {msg.priority === 'urgent' && (
                                            <span className="text-[10px] font-bold text-destructive flex items-center gap-0.5 mb-0.5 animate-pulse">
                                                <AlertCircle className="h-3 w-3" /> URGENT
                                            </span>
                                        )}
                                        <div
                                            className={cn(
                                                "p-3 rounded-2xl text-sm shadow-sm relative group/msg transition-all",
                                                msg.sender === Number(user.id)
                                                    ? "bg-primary text-primary-foreground rounded-tr-none"
                                                    : msg.priority === 'urgent' ? "bg-red-50 text-red-900 border-red-200 border" : "bg-white border rounded-tl-none",
                                                msg.is_pinned && "ring-2 ring-primary/20"
                                            )}
                                        >
                                            {msg.content}
                                            {msg.voice_message && (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className={cn(
                                                            "h-8 w-8 rounded-full",
                                                            msg.sender === Number(user.id) ? "hover:bg-white/20" : "hover:bg-muted"
                                                        )}
                                                        onClick={() => {
                                                            const audio = new Audio(msg.voice_message!)
                                                            audio.play()
                                                        }}
                                                    >
                                                        <Play className="h-4 w-4" fill="currentColor" />
                                                    </Button>
                                                    <span className="text-[10px] opacity-80">Message vocal</span>
                                                </div>
                                            )}

                                            {/* Action Buttons support? If we add that later user requested it but no specific action data structure was detailed in frontend implementation plan other than "Action Messages" */}
                                            {/* For now let's focus on rendering basic actions if we had them */}

                                            <div className={cn("absolute top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 transition-opacity",
                                                msg.sender === Number(user.id) ? "-left-16" : "-right-16"
                                            )}>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 text-muted-foreground hover:text-primary hover:bg-primary/10"
                                                    onClick={() => togglePinMessage(msg)}
                                                    title={msg.is_pinned ? "Désépingler" : "Épingler"}
                                                >
                                                    {msg.is_pinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
                                                </Button>
                                                {msg.sender === Number(user.id) && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                                        onClick={() => handleDeleteMessage(msg.id)}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 mt-1 px-1">
                                            <span className="text-[10px] text-muted-foreground">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {msg.is_read && msg.sender === Number(user.id) && (
                                                <span className="text-[10px] text-primary">Vu</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ScrollArea className="flex-grow">
                                <div className="p-2 space-y-1">
                                    {contacts.length === 0 ? (
                                        <div className="text-center py-20 text-muted-foreground text-sm">Chargement des contacts...</div>
                                    ) : (
                                        contacts.map((contact) => (
                                            <button
                                                key={contact.id}
                                                onClick={() => setSelectedContact(contact)}
                                                className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 rounded-xl transition-all border border-transparent hover:border-primary/20 text-left"
                                            >
                                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                                    <UserIcon className="h-5 w-5 text-primary" />
                                                </div>
                                                <div className="flex-grow overflow-hidden">
                                                    <p className="text-sm font-semibold truncate">{contact.first_name} {contact.last_name}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider font-medium">
                                                        {contact.role === 'doctor' ? 'Médecin' : contact.role === 'secretary' ? 'Secrétaire' : 'Admin'}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </ScrollArea>
                        )}
                    </CardContent>

                    {selectedContact && (
                        <CardFooter className="p-3 border-t bg-background shrink-0">
                            <div className="flex w-full items-center gap-2">
                                {/* Mini Assistant Suggestions */}
                                <div className="absolute bottom-full left-0 w-full px-3 pb-2 flex gap-1 overflow-x-auto no-scrollbar pointer-events-none">
                                    {quickReplies.map(reply => (
                                        <button
                                            key={reply}
                                            onClick={() => setInputText(reply)}
                                            className="bg-background/80 backdrop-blur-md border shadow-sm rounded-full px-3 py-1 text-xs whitespace-nowrap hover:bg-primary hover:text-primary-foreground transition-colors pointer-events-auto"
                                        >
                                            {reply}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex items-center gap-1 mb-1">
                                    <Select value={priority} onValueChange={(v) => setPriority(v as MessagePriority)}>
                                        <SelectTrigger className="w-[100px] h-7 text-xs border-none bg-background/50 focus:ring-0">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="normal">Normal</SelectItem>
                                            <SelectItem value="urgent" className="text-destructive font-bold">Urgent</SelectItem>
                                            <SelectItem value="important" className="text-amber-600 font-medium">Important</SelectItem>
                                            <SelectItem value="info" className="text-blue-500">Info</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Input
                                    placeholder={priority === 'urgent' ? "Message URGENT..." : "Écrivez un message..."}
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault()
                                            handleSendMessage()
                                        }
                                    }}
                                    className={cn(
                                        "bg-muted/30 focus-visible:ring-1",
                                        priority === 'urgent' && "border-destructive/30 focus-visible:ring-destructive/50 bg-red-50/50"
                                    )}
                                />
                                <div className="flex gap-1">
                                    {isRecording ? (
                                        <Button variant="destructive" size="icon" className="h-9 w-9 rounded-full animate-pulse" onClick={stopRecording}>
                                            <Square className="h-4 w-4" />
                                        </Button>
                                    ) : (
                                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-muted-foreground hover:text-primary" onClick={startRecording}>
                                            <Mic className="h-4 w-4" />
                                        </Button>
                                    )}
                                    <Button size="icon" className="h-9 w-9 rounded-full" onClick={handleSendMessage} disabled={!inputText.trim() && !isRecording}>
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardFooter>
                    )}
                </Card>
            ) : (
                <div className="relative">
                    <Button
                        size="icon"
                        className={cn(
                            "h-16 w-16 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300",
                            urgentCount > 0 ? "bg-destructive animate-pulse" : "bg-primary"
                        )}
                        onClick={() => setIsOpen(true)}
                    >
                        <MessageSquare className="h-8 w-8" />
                    </Button>
                    {(smartUnread > 0 || urgentCount > 0) && (
                        <div className={cn(
                            "absolute -top-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg animate-in zoom-in border-2 border-background",
                            urgentCount > 0 ? "bg-destructive text-destructive-foreground" : "bg-blue-500 text-white"
                        )}>
                            {smartUnread > 9 ? '9+' : smartUnread}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
