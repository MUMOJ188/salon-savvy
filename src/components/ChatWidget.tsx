import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Paperclip, FileText, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string | null;
  file_url: string | null;
  file_name: string | null;
  file_type: string | null;
  created_at: string;
  sender?: { name: string } | null;
}

const ChatWidget = () => {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [contacts, setContacts] = useState<{ id: string; name: string; role: string }[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [unreadPerContact, setUnreadPerContact] = useState<Record<string, number>>({});
  const isAdmin = profile?.role === 'admin';

  // Fetch unread message counts per sender
  useEffect(() => {
    if (!profile) return;
    const fetchUnread = async () => {
      const { data } = await supabase
        .from('messages')
        .select('sender_id')
        .eq('receiver_id', profile.id);
      const counts: Record<string, number> = {};
      (data || []).forEach((msg) => {
        counts[msg.sender_id] = (counts[msg.sender_id] || 0) + 1;
      });
      setUnreadPerContact(counts);
      setUnreadCount(Object.values(counts).reduce((a, b) => a + b, 0));
    };
    fetchUnread();

    const unreadChannel = supabase
      .channel(`unread-${profile.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${profile.id}` },
        () => { fetchUnread(); }
      )
      .subscribe();

    return () => { supabase.removeChannel(unreadChannel); };
  }, [profile]);

  // Fetch contacts (admins for clients, clients for admins)
  useEffect(() => {
    if (!profile) return;
    const fetchContacts = async () => {
      const targetRole = isAdmin ? 'client' : 'admin';
      const { data } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', targetRole)
        .order('name');
      if (data) {
        setContacts(data);
      }
    };
    fetchContacts();
  }, [profile, isAdmin]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!profile || !selectedContact) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${profile.id},receiver_id.eq.${selectedContact}),and(sender_id.eq.${selectedContact},receiver_id.eq.${profile.id})`
        )
        .order('created_at', { ascending: true });
      setMessages((data as Message[]) || []);
    };
    fetchMessages();

    // Realtime subscription
    const channel = supabase
      .channel(`chat-${profile.id}-${selectedContact}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const msg = payload.new as Message;
          if (
            (msg.sender_id === profile.id && msg.receiver_id === selectedContact) ||
            (msg.sender_id === selectedContact && msg.receiver_id === profile.id)
          ) {
            setMessages((prev) => [...prev, msg]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, selectedContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !selectedContact || !profile) return;
    const { error } = await supabase.from('messages').insert({
      sender_id: profile.id,
      receiver_id: selectedContact,
      content: text.trim(),
    });
    if (!error) setText('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedContact || !profile) return;

    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/gif',
    ];
    if (!allowed.includes(file.type)) {
      alert('Only PDF, Word, JPG, PNG, and GIF files are allowed.');
      return;
    }

    setUploading(true);
    const filePath = `${profile.id}/${Date.now()}_${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('chat-attachments')
      .upload(filePath, file);

    if (uploadError) {
      alert('Upload failed: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('chat-attachments')
      .getPublicUrl(filePath);

    await supabase.from('messages').insert({
      sender_id: profile.id,
      receiver_id: selectedContact,
      content: null,
      file_url: urlData.publicUrl,
      file_name: file.name,
      file_type: file.type,
    });

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getContactName = (id: string) => contacts.find((c) => c.id === id)?.name || 'Unknown';

  const isImage = (type: string | null) => type?.startsWith('image/');

  const getFileIcon = (type: string | null) => {
    if (isImage(type)) return <ImageIcon className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  if (!profile) return null;

  return (
    <>
      {/* Floating Chat Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center shadow-md">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Backdrop */}
      {open && (
        <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
      )}

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 w-[340px] h-[460px] rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden bg-card">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-burgundy border-b border-burgundy-foreground/20">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              <span className="font-display font-semibold text-burgundy-foreground text-sm">
                {selectedContact ? getContactName(selectedContact) : 'Messages'}
              </span>
            </div>
            <button onClick={() => setOpen(false)} className="text-burgundy-foreground/70 hover:text-burgundy-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Contact list (both admin and client see contacts first) */}
          {!selectedContact && (
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <p className="text-xs text-muted-foreground font-medium mb-2">
                {isAdmin ? 'Select a client to chat with:' : 'Select an admin to chat with:'}
              </p>
              {contacts.map((c) => {
                const contactUnread = unreadPerContact[c.id] || 0;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedContact(c.id)}
                    className="w-full text-left px-4 py-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-sm font-medium text-foreground flex items-center justify-between"
                  >
                    <span>{c.name}</span>
                    {contactUnread > 0 && (
                      <span className="w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center shrink-0">
                        {contactUnread > 99 ? '99+' : contactUnread}
                      </span>
                    )}
                  </button>
                );
              })}
              {contacts.length === 0 && (
                <p className="text-muted-foreground text-sm text-center py-8">
                  {isAdmin ? 'No clients found.' : 'No admin available.'}
                </p>
              )}
            </div>
          )}

          {/* Messages area */}
          {selectedContact && (
            <>
              <button
                onClick={() => setSelectedContact(null)}
                className="text-xs text-primary px-4 py-2 text-left hover:underline border-b border-border"
              >
                ← Back to contacts
              </button>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {messages.length === 0 && (
                  <p className="text-muted-foreground text-xs text-center py-8">No messages yet. Start the conversation!</p>
                )}
                {messages.map((msg) => {
                  const isMine = msg.sender_id === profile.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                          isMine
                            ? 'bg-primary text-primary-foreground rounded-br-md'
                            : 'bg-secondary text-foreground rounded-bl-md'
                        }`}
                      >
                        {msg.content && <p className="break-words">{msg.content}</p>}
                        {msg.file_url && (
                          <a
                            href={msg.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block mt-1"
                          >
                            {isImage(msg.file_type) ? (
                              <img
                                src={msg.file_url}
                                alt={msg.file_name || 'image'}
                                className="rounded-lg max-w-full max-h-40 object-cover"
                              />
                            ) : (
                              <span className="flex items-center gap-1.5 text-xs underline">
                                {getFileIcon(msg.file_type)}
                                {msg.file_name}
                              </span>
                            )}
                          </a>
                        )}
                        <p className={`text-[10px] mt-1 ${isMine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border px-3 py-2 flex items-center gap-2 bg-card">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 bg-secondary/50 rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground"
                />
                <button
                  onClick={sendMessage}
                  disabled={!text.trim()}
                  className="text-primary hover:text-primary/80 disabled:opacity-30 transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ChatWidget;
