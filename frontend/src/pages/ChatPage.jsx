import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Send, User, ChevronLeft } from 'lucide-react';

export default function ChatPage() {
  const routerLocation = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showError } = useToast();

  const getPartnerQueryId = () => {
    return new URLSearchParams(routerLocation.search).get('partnerId');
  };

  const [contacts, setContacts] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const messagesEndRef = useRef(null);

  // Load active messaging contacts list
  const fetchContacts = async () => {
    try {
      const res = await axios.get('/api/messages/contacts');
      setContacts(res.data || []);
      
      const queryId = getPartnerQueryId();
      if (queryId) {
        const queryIdNum = parseInt(queryId);
        // Find if this partner exists in contact list
        const existing = res.data.find(c => c.id === queryIdNum);
        if (existing) {
          setActivePartner(existing);
        } else {
          // If not in contacts (first time message), fetch their user details
          const userRes = await axios.get(`/api/users/profile`); // stub or load info
          // Fetch chat history immediately anyway to see if messages exist
          try {
            const histRes = await axios.get(`/api/messages/history/${queryIdNum}`);
            // Infer partner details from history messages or fetch user
            if (histRes.data.length > 0) {
              const firstMsg = histRes.data[0];
              const partnerInfo = firstMsg.sender.id === user.id ? firstMsg.receiver : firstMsg.sender;
              setActivePartner(partnerInfo);
            } else {
              // Stub a partner info placeholder
              setActivePartner({ id: queryIdNum, fullName: 'Item Owner/Finder', email: '' });
            }
          } catch (err) {
            console.error('Failed to load chat history for new partner', err);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load messaging contacts', err);
      showError('Could not retrieve active contacts list');
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [routerLocation.search]);

  // Load chat history when active partner changes
  useEffect(() => {
    if (!activePartner) return;
    const fetchChatHistory = async () => {
      setLoadingChat(true);
      try {
        const response = await axios.get(`/api/messages/history/${activePartner.id}`);
        setMessages(response.data || []);
      } catch (err) {
        console.error('Failed to load message history logs', err);
      } finally {
        setLoadingChat(false);
      }
    };

    fetchChatHistory();
    const interval = setInterval(fetchChatHistory, 5000); // Poll messages every 5s
    return () => clearInterval(interval);
  }, [activePartner]);

  // Auto scroll to bottom of chat log
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activePartner) return;

    try {
      const response = await axios.post('/api/messages', {
        receiverId: activePartner.id,
        content: newMessage
      });
      setMessages((prev) => [...prev, response.data]);
      setNewMessage('');
      
      // Refresh contacts list to ensure active partner goes to top
      const contactsRes = await axios.get('/api/messages/contacts');
      setContacts(contactsRes.data || []);
    } catch (err) {
      showError('Failed to deliver message');
    }
  };

  return (
    <div className="card glass" style={{
      display: 'flex',
      height: '75vh',
      padding: 0,
      overflow: 'hidden',
      border: '1px solid hsl(var(--border) / 0.5)'
    }}>
      
      {/* Left Pane: Contacts List */}
      <div style={{
        width: '280px',
        borderRight: '1px solid hsl(var(--border))',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid hsl(var(--border))' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Recent Chats</h3>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {loadingContacts ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner"></div></div>
          ) : contacts.length === 0 && !activePartner ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))', fontSize: '0.85rem' }}>
              No messages found. Report/claim items or start a chat from item details pages!
            </div>
          ) : (
            <>
              {contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => { setActivePartner(contact); navigate(`/chat?partnerId=${contact.id}`); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '1rem 1.25rem',
                    border: 'none',
                    borderBottom: '1px solid hsl(var(--border) / 0.3)',
                    background: activePartner?.id === contact.id ? 'hsl(var(--primary) / 0.1)' : 'transparent',
                    color: 'hsl(var(--foreground))',
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    transition: 'background var(--transition-fast)'
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'hsl(var(--primary) / 0.15)',
                    color: 'hsl(var(--primary))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700
                  }}>
                    {contact.fullName.charAt(0)}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontWeight: 650, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{contact.fullName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{contact.email}</div>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Right Pane: Chat Window */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {activePartner ? (
          <>
            {/* Active Partner Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1rem 1.5rem',
              borderBottom: '1px solid hsl(var(--border))',
              gap: '1rem'
            }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'hsl(var(--primary) / 0.2)',
                color: 'hsl(var(--primary))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}>
                {activePartner.fullName.charAt(0)}
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{activePartner.fullName}</h3>
                <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>Active Chat Logs</p>
              </div>
            </div>

            {/* Scrolling Chat Log */}
            <div style={{
              flex: 1,
              padding: '1.5rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backgroundColor: 'hsl(var(--muted) / 0.2)'
            }}>
              {loadingChat && messages.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner"></div></div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const isSelf = msg.sender.id === user.id;
                    return (
                      <div 
                        key={msg.id} 
                        style={{
                          display: 'flex',
                          justifyContent: isSelf ? 'end' : 'start',
                          width: '100%'
                        }}
                      >
                        <div style={{
                          maxWidth: '70%',
                          padding: '0.75rem 1rem',
                          borderRadius: isSelf ? '1rem 1rem 0 1rem' : '1rem 1rem 1rem 0',
                          backgroundColor: isSelf ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                          color: isSelf ? 'white' : 'hsl(var(--foreground))',
                          boxShadow: 'var(--shadow-sm)',
                          border: isSelf ? 'none' : '1px solid hsl(var(--border))'
                        }}>
                          <div style={{ fontSize: '0.9rem', wordBreak: 'break-word', fontWeight: 500 }}>{msg.content}</div>
                          <div style={{ 
                            fontSize: '0.7rem', 
                            color: isSelf ? 'rgba(255,255,255,0.7)' : 'hsl(var(--muted-foreground))', 
                            textAlign: 'right', 
                            marginTop: '0.25rem' 
                          }}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Message Form */}
            <form onSubmit={handleSendMessage} style={{
              display: 'flex',
              padding: '1rem',
              borderTop: '1px solid hsl(var(--border))',
              gap: '0.75rem',
              backgroundColor: 'hsl(var(--card))'
            }}>
              <input 
                type="text" 
                className="form-control"
                placeholder="Type your message here..."
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                style={{ flex: 1, borderRadius: 'var(--radius)' }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', borderRadius: 'var(--radius)' }}>
                <Send size={16} /> Send
              </button>
            </form>
          </>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            gap: '1rem',
            color: 'hsl(var(--muted-foreground))'
          }}>
            <span style={{ fontSize: '3rem' }}>💬</span>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>No Chat Selected</div>
            <p style={{ fontSize: '0.85rem', maxWidth: '300px', textAlign: 'center' }}>
              Select an existing contact from the recent list pane or click "Contact Owner/Finder" on item details page.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
