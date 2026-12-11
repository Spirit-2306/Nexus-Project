import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Send, Sparkles, Ticket, User, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { aiApi } from '@/lib/api';
import { useToast } from '@/components/ui/toast';

interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
}

export default function AiAssistantPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ASSISTANT',
      content: `Hello! I am your NEXUS IT Support Assistant. I can help you diagnose network glitches, VPN connectivity, mailbox configurations, software access, and hardware issues. 

How can I assist your IT workflow today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [canCreateTicket, setCanCreateTicket] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'USER',
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiApi.chat({
        message: text,
        conversationId,
      });

      setConversationId(res.data.conversationId);
      if (res.data.suggestTicket) {
        setCanCreateTicket(true);
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ASSISTANT',
        content: res.data.message,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      toast({ title: 'AI Offline', description: 'Could not communicate with NEXUS Intelligence engine', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEscalateToTicket = async () => {
    if (!conversationId) return;
    try {
      const res = await aiApi.createTicketFromChat(conversationId);
      toast({
        title: 'Ticket Raised',
        description: `Generated ${res.data.ticketNumber} from troubleshooting log`,
        type: 'success',
      });
      navigate(`/tickets/${res.data.id}`);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to convert conversation to ticket', type: 'error' });
    }
  };

  const samplePrompts = [
    'Wi-Fi connected but internet is dropping out',
    'Cannot access corporate Outlook mailbox',
    'How do I configure GlobalProtect VPN?',
    'Need a replacement ergonomic mouse and keyboard',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-nexus-navy flex items-center gap-2">
              NEXUS AI Support Assistant
              <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-nexus-blue border border-blue-100">
                <Sparkles className="h-3 w-3" />
                RAG Enabled
              </span>
            </h1>
            <p className="text-xs text-nexus-slate">
              Automated corporate diagnostic agent backed by authorized IT knowledge articles
            </p>
          </div>
        </div>

        {canCreateTicket && (
          <Button onClick={handleEscalateToTicket} className="gap-2 bg-nexus-blue shadow-md">
            <Ticket className="h-4 w-4" />
            Escalate Chat to Support Ticket
          </Button>
        )}
      </div>

      {/* Chat Area */}
      <Card className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-3 max-w-2xl ${
              m.role === 'USER' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white ${
                m.role === 'USER' ? 'bg-nexus-navy' : 'bg-nexus-blue'
              }`}
            >
              {m.role === 'USER' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            <div
              className={`rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'USER'
                  ? 'bg-nexus-blue text-white rounded-tr-none'
                  : 'bg-white text-gray-900 border border-gray-200/80 rounded-tl-none'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 max-w-2xl mr-auto">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-nexus-blue text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-none bg-white border border-gray-200 px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-nexus-blue animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-nexus-blue animate-bounce [animation-delay:0.2s]" />
                <span className="h-2 w-2 rounded-full bg-nexus-blue animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </Card>

      {/* Suggested Quick Prompts */}
      {messages.length <= 2 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-400 font-medium">Quick suggestions:</span>
          {samplePrompts.map((p) => (
            <button
              key={p}
              onClick={() => handleSendMessage(p)}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-700 hover:border-nexus-blue hover:text-nexus-blue transition-colors shadow-sm"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-3 pt-2"
      >
        <input
          type="text"
          placeholder="Describe your technical difficulty or request..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-nexus-blue shadow-sm"
        />
        <Button type="submit" disabled={loading || !input.trim()} className="gap-2 px-6 h-11 rounded-xl shadow-md">
          <Send className="h-4 w-4" />
          Send
        </Button>
      </form>
    </div>
  );
}
