"use client"

import { useState, useEffect, useRef } from "react"
import { MessageSquare, X, Send, Mic, Square, User as UserIcon, Loader2, Play, Pause, ChevronLeft, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { chatService, type ChatMessage } from "@/services/chat.service"
import { type User } from "@/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export function FloatingChat() {
    const { user } = useCurrentUser()
    const [isOpen, setIsOpen] = useState(false)
    const [selectedContact, setSelectedContact] = useState<User | null>(null)
    const [contacts, setContacts] = useState<User[]>([])
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputText, setInputText] = useState("")
    const [loading, setLoading] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Fetch contacts
    useEffect(() => {
        if (isOpen && user && (user.role === "doctor" || user.role === "secretary" || user.role === "admin")) {
            const fetchContacts = async () => {
                try {
                    const data = await chatService.getContacts()
                    setContacts(data)
                } catch (error) {
                    console.error("Failed to fetch contacts", error)
                }
            }
            fetchContacts()
        }
    }, [isOpen, user])

    // Fetch messages when a contact is selected
    useEffect(() => {
        let interval: NodeJS.Timeout
        if (selectedContact && isOpen) {
            const fetchMessages = async () => {
                try {
                    const data = await chatService.getMessages(selectedContact.id)
                    setMessages(data)
                    // Mark as read
                    await chatService.markAsRead(Number(selectedContact.id))
                } catch (error) {
                    console.error("Failed to fetch messages", error)
                }
            }

            fetchMessages()
            interval = setInterval(fetchMessages, 5000) // Poll every 5 seconds
        }
        return () => {
            if (interval) clearInterval(interval)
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
            const msg = await chatService.sendMessage(Number(selectedContact.id), inputText)
            setMessages((prev) => [...prev, msg])
            setInputText("")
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

    if (!user || (user.role !== "doctor" && user.role !== "secretary" && user.role !== "admin")) return null

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {isOpen ? (
                <Card className="w-[350px] h-[500px] flex flex-col shadow-2xl border-primary/20 bg-background overflow-hidden animate-in slide-in-from-bottom-5">
                    <CardHeader className="p-4 border-b bg-primary text-primary-foreground flex flex-row items-center justify-between space-y-0 shrink-0">
                        <div className="flex items-center gap-2">
                            {selectedContact ? (
                                <>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setSelectedContact(null)}>
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <CardTitle className="text-sm font-semibold">{selectedContact.first_name} {selectedContact.last_name}</CardTitle>
                                </>
                            ) : (
                                <CardTitle className="text-sm font-bold">Cabinet - Messagerie</CardTitle>
                            )}
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setIsOpen(false)}>
                            <X className="h-5 w-5" />
                        </Button>
                    </CardHeader>

                    <CardContent className="flex-grow p-0 overflow-hidden relative flex flex-col bg-muted/5">
                        {selectedContact ? (
                            <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 && (
                                    <div className="text-center py-10 text-muted-foreground text-xs italic">Début de la conversation</div>
                                )}
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            "flex flex-col max-w-[85%]",
                                            msg.sender === Number(user.id) ? "ml-auto items-end" : "mr-auto items-start"
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "p-3 rounded-2xl text-sm shadow-sm relative group/msg",
                                                msg.sender === Number(user.id)
                                                    ? "bg-primary text-primary-foreground rounded-tr-none"
                                                    : "bg-background border rounded-tl-none"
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

                                            {msg.sender === Number(user.id) && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute -left-8 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover/msg:opacity-100 transition-opacity text-destructive hover:bg-destructive/10"
                                                    onClick={() => handleDeleteMessage(msg.id)}
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            )}
                                        </div>
                                        <span className="text-[10px] text-muted-foreground mt-1 px-1">
                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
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
                                <Input
                                    placeholder="Écrivez un message..."
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault()
                                            handleSendMessage()
                                        }
                                    }}
                                    className="bg-muted/30 border-none focus-visible:ring-1"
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
                <Button
                    size="icon"
                    className="h-16 w-16 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 bg-primary"
                    onClick={() => setIsOpen(true)}
                >
                    <MessageSquare className="h-8 w-8" />
                    {/* Unread dot could be added here */}
                </Button>
            )}
        </div>
    )
}
