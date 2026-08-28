import React, { useState, useMemo } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Search,
  User as UserIcon,
  Shield,
  GraduationCap,
  Briefcase,
  Paperclip,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { User, UserRole } from '../../types';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose?: () => void;
  initialConversationId?: string | null;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  initialConversationId,
}) => {
  const { currentUser, users, conversations, messages, sendMessage, startOrOpenConversation } =
    useApp();

  const handleClose = () => {
    onClose?.();
  };

  const [selectedConvId, setSelectedConvId] = useState<string | null>(initialConversationId || null);
  const [inputText, setInputText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  // Sync if opened with initial conversation ID
  React.useEffect(() => {
    if (initialConversationId) {
      setSelectedConvId(initialConversationId);
    }
  }, [initialConversationId]);

  // Allowed participants for current user according to Requirement 22:
  const allowedContacts = useMemo(() => {
    return users.filter((u) => {
      if (u.id === currentUser.id) return false;
      if (currentUser.role === 'STUDENT') {
        return u.role === 'TEACHER' || u.role === 'CSI';
      }
      if (currentUser.role === 'TEACHER') {
        return u.role === 'STUDENT' || u.role === 'CSI' || u.role === 'PRINCIPAL';
      }
      if (currentUser.role === 'CSI') {
        return u.role === 'STUDENT' || u.role === 'TEACHER' || u.role === 'PRINCIPAL';
      }
      if (currentUser.role === 'PRINCIPAL') {
        return u.role === 'CSI' || u.role === 'TEACHER' || u.role === 'STUDENT';
      }
      if (currentUser.role === 'HOST_SUPERVISOR') {
        return u.role === 'TEACHER' || u.role === 'STUDENT' || u.role === 'CSI';
      }
      // Super Admin
      return true;
    });
  }, [users, currentUser]);

  // Filter conversations for current user
  const userConversations = useMemo(() => {
    return conversations
      .filter((c) => c.participants.some((p) => p.user_id === currentUser.id))
      .filter((c) => {
        if (!searchTerm.trim()) return true;
        const otherP = c.participants.find((p) => p.user_id !== currentUser.id);
        return (
          otherP?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.subject?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
  }, [conversations, currentUser, searchTerm]);

  // Active conversation details
  const activeConversation = useMemo(() => {
    if (!selectedConvId) return null;
    return conversations.find((c) => c.id === selectedConvId) || null;
  }, [conversations, selectedConvId]);

  const activeMessages = useMemo(() => {
    if (!selectedConvId) return [];
    return messages.filter((m) => m.conversation_id === selectedConvId);
  }, [messages, selectedConvId]);

  const otherParticipant = useMemo(() => {
    if (!activeConversation) return null;
    return activeConversation.participants.find((p) => p.user_id !== currentUser.id);
  }, [activeConversation, currentUser]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedConvId) return;

    sendMessage(selectedConvId, inputText.trim());
    setInputText('');
  };

  const handleStartChatWith = (user: User) => {
    const convId = startOrOpenConversation(user.id, `Chat: ${currentUser.name} & ${user.name}`);
    setSelectedConvId(convId);
    setShowNewChatModal(false);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'STUDENT':
        return <GraduationCap className="w-3.5 h-3.5 text-blue-600" />;
      case 'TEACHER':
        return <Briefcase className="w-3.5 h-3.5 text-purple-600" />;
      case 'CSI':
        return <Shield className="w-3.5 h-3.5 text-teal-600" />;
      case 'PRINCIPAL':
        return <Shield className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <UserIcon className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
          />

          {/* Chat Window */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-200"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">In-App Messages</h3>
                  <p className="text-xs text-slate-500">Secure Direct Role Communication</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold transition cursor-pointer"
                >
                  + New Chat
                </button>
                <button
                  onClick={handleClose}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Chat Interface */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {selectedConvId && activeConversation ? (
                // Active Chat View
                <div className="flex-1 flex flex-col h-full">
                  {/* Active Top Bar */}
                  <div className="px-4 py-2.5 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedConvId(null)}
                        className="text-xs text-teal-600 font-semibold hover:underline mr-1"
                      >
                        ← Back
                      </button>
                      <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-xs">
                        {otherParticipant?.name.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-slate-900">{otherParticipant?.name}</h4>
                          {otherParticipant && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-slate-200 text-slate-700 font-medium">
                              {otherParticipant.role}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                          {activeConversation.subject || 'Direct Chat'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Messages Area */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40">
                    {activeMessages.length > 0 ? (
                      activeMessages.map((msg) => {
                        const isMe = msg.sender_id === currentUser.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mb-0.5 px-1">
                              <span>{isMe ? 'You' : msg.sender_name}</span>
                              <span>•</span>
                              <span>
                                {new Date(msg.created_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs leading-relaxed ${
                                isMe
                                  ? 'bg-teal-600 text-white rounded-tr-xs'
                                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs'
                              }`}
                            >
                              <p>{msg.text}</p>
                              {msg.attachment_url && (
                                <div className="mt-2 pt-2 border-t border-white/20 text-[11px] flex items-center gap-1">
                                  <Paperclip className="w-3 h-3" />
                                  <span>{msg.attachment_name || 'Attached File'}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-center">
                        <MessageSquare className="w-8 h-8 opacity-40 mb-1" />
                        <p className="text-xs">No messages yet. Send a message to start.</p>
                      </div>
                    )}
                  </div>

                  {/* Input Form */}
                  <form
                    onSubmit={handleSend}
                    className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={`Message ${otherParticipant?.name || 'user'}...`}
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 transition"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="p-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white transition flex items-center justify-center"
                      title="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              ) : (
                // Conversations List
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Search */}
                  <div className="p-3 border-b border-slate-100">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search conversations..."
                        className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-hidden focus:border-teal-500"
                      />
                    </div>
                  </div>

                  {/* Conversations */}
                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                    {userConversations.length > 0 ? (
                      userConversations.map((conv) => {
                        const other = conv.participants.find((p) => p.user_id !== currentUser.id);
                        return (
                          <div
                            key={conv.id}
                            onClick={() => setSelectedConvId(conv.id)}
                            className="p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-sm shrink-0">
                                {other?.name.charAt(0) || 'U'}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-xs font-bold text-slate-900 truncate">
                                    {other?.name}
                                  </h4>
                                  {other && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                                      {other.role}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 truncate mt-0.5">
                                  {conv.last_message || 'No messages yet.'}
                                </p>
                              </div>
                            </div>

                            {conv.last_message_at && (
                              <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                {new Date(conv.last_message_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center h-64 text-center p-6 text-slate-400">
                        <MessageSquare className="w-10 h-10 stroke-1 mb-2 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">No conversations</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-xs">
                          Click "+ New Chat" above to start communicating with your assigned teachers, CSI support, or students.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* New Chat User Selection Modal */}
            {showNewChatModal && (
              <div className="absolute inset-0 bg-white z-20 flex flex-col">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <h4 className="text-sm font-bold text-slate-900">Start New Conversation</h4>
                  <button
                    onClick={() => setShowNewChatModal(false)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 flex-1 overflow-y-auto divide-y divide-slate-100">
                  <p className="text-xs text-slate-500 mb-3">
                    Select a contact permitted under your role ({currentUser.role}):
                  </p>
                  {allowedContacts.map((contact) => (
                    <div
                      key={contact.id}
                      onClick={() => handleStartChatWith(contact)}
                      className="py-3 px-2 flex items-center justify-between hover:bg-slate-50 rounded-xl cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                          {getRoleIcon(contact.role)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{contact.name}</p>
                          <p className="text-[11px] text-slate-500">{contact.email}</p>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-semibold border border-teal-200">
                        {contact.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
