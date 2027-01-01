import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Archive, ArrowDown, ArrowLeft, ArrowRight, Bell, Bot, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, Command, Crown,
  FileText, Filter, Hash, Headphones, LayoutDashboard, LogOut, Menu, MessageCircle,
  MessagesSquare, MoreHorizontal, Paperclip, Plus, Search, Send, Settings, Shield,
  ShieldCheck, Smartphone, Sparkles, User, UserPlus, Users, Video, X, Image as ImageIcon,
  Mic, Smile, Pin, Star, Lock, Globe, SlidersHorizontal, Ellipsis, PanelLeftClose,
  CalendarDays, Database, KeyRound, LifeBuoy, Zap, ChevronUp, ExternalLink, QrCode
} from 'lucide-react';
import { supabase, supabaseConfigured } from './supabase';
import { apiRequest, getBotHealth } from './api';
import { getCountries, getCountryCallingCode } from 'libphonenumber-js';

const navGroups = [
  { title: 'WORKSPACE', items: [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/inbox', label: 'Private inbox', icon: MessageCircle, badge: '4' },
    { to: '/groups', label: 'Group chats', icon: MessagesSquare },
    { to: '/ai', label: 'THANXIE AI', icon: Sparkles, accent: true },
  ]},
  { title: 'BOT & COMMUNITY', items: [
    { to: '/sessions', label: 'WhatsApp sessions', icon: Smartphone },
    { to: '/members', label: 'Members', icon: Users },
    { to: '/vip', label: 'VIP management', icon: Crown },
    { to: '/activity', label: 'Activity logs', icon: Activity },
  ]},
  { title: 'PREFERENCES', items: [
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/help', label: 'Help & support', icon: CircleHelp },
  ]},
];
function readLocal(key, fallback) {
  try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function writeLocal(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn('Local preview storage unavailable:', error); }
}

const conversations = [
  { id: 1, name: 'Tariro M.', initials: 'TM', color: 'lavender', message: 'I have sent the project files.', time: '10:42', unread: 2, online: true },
  { id: 2, name: 'Brian Chikomo', initials: 'BC', color: 'blue', message: 'Thanks, that fixed the issue.', time: '09:18', unread: 1, online: true },
  { id: 3, name: 'Nyasha Dube', initials: 'ND', color: 'peach', message: 'Are we still meeting today?', time: 'Yesterday', unread: 0 },
  { id: 4, name: 'Tendai Moyo', initials: 'TM', color: 'green', message: 'Voice message · 0:18', time: 'Yesterday', unread: 0 },
  { id: 5, name: 'Rudo N.', initials: 'RN', color: 'pink', message: 'You: Perfect, thank you!', time: 'Mon', unread: 0 },
];
const groups = [
  { id: 1, name: 'Developers Hub', members: 128, initials: 'DH', color: 'lavender', message: 'Kuda: Anyone tested the new build?', time: '10:24', unread: 5 },
  { id: 2, name: 'Tech & Cybersecurity', members: 86, initials: 'TC', color: 'blue', message: 'Nyasha shared a document', time: '09:50', unread: 2 },
  { id: 3, name: 'Community Lounge', members: 243, initials: 'CL', color: 'peach', message: 'Tariro: Welcome everyone!', time: 'Yesterday', unread: 0 },
  { id: 4, name: 'Announcements', members: 312, initials: 'AN', color: 'green', message: 'Admin: Weekly update is live.', time: 'Mon', unread: 0 },
];

function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!supabaseConfigured);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!supabaseConfigured) return;
    supabase.auth.getSession().then(({ data, error }) => { if (error) console.error('Session check failed:', error); setSession(data?.session ?? null); setAuthReady(true); }).catch(error => { console.error('Session check failed:', error); setAuthReady(true); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => { setMobileOpen(false); setWorkspaceOpen(false); setProfileOpen(false); setNotificationsOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onKey = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setGlobalSearch(v => !v); } if (e.key === 'Escape') { setGlobalSearch(false); setMobileOpen(false); setNotificationsOpen(false); } };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);
  async function signOut() { if (supabaseConfigured) { const { error } = await supabase.auth.signOut(); if (error) { window.alert(`Could not sign out: ${error.message}`); return; } } setSession(null); navigate('/'); }
  if (!authReady) return <div className="loading-screen"><div className="brand-mark">T</div><span>Opening your workspace…</span></div>;
  if (supabaseConfigured && !session) return <Login onLogin={setSession}/>;
  const userLetter = session?.user?.email?.[0]?.toUpperCase() || 'T';
  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-row"><div className="brand"><div className="brand-mark">T</div><div><div className="brand-name">THANXIEE <span>DEV</span></div><div className="brand-caption">COMMUNITY WORKSPACE</div></div></div><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={17}/></button></div>
      <div className="workspace-wrap"><button className={`workspace-switch ${workspaceOpen ? 'is-open' : ''}`} onClick={() => setWorkspaceOpen(v => !v)}><div className="workspace-avatar">TD</div><div className="workspace-copy"><b>THANXIEE DEV</b><small>Personal workspace</small></div><ChevronDown size={15}/></button>{workspaceOpen && <div className="dropdown workspace-dropdown"><div className="dropdown-label">WORKSPACES</div><button className="dropdown-item selected"><span className="workspace-avatar small">TD</span><span><b>THANXIEE DEV</b><small>Current workspace</small></span><Check size={15}/></button><button className="dropdown-item" onClick={() => setWorkspaceOpen(false)}><span className="add-workspace"><Plus size={15}/></span><span><b>Create workspace</b><small>Coming soon</small></span></button></div>}</div>
      <nav className="side-nav">{navGroups.map(group => <div className="nav-group" key={group.title}><div className="nav-heading">{group.title}</div>{group.items.map(item => <NavLink end={item.to === '/'} to={item.to} key={item.to} className={({isActive}) => `nav-link ${isActive ? 'active' : ''} ${item.accent ? 'ai-link' : ''}`}><item.icon size={16} strokeWidth={1.8}/><span>{item.label}</span>{item.badge && <em>{item.badge}</em>}{item.accent && <span className="new-pill">AI</span>}</NavLink>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-status"><span className="status-pulse"/><span>Workspace preview</span><button title="Status details" onClick={() => navigate('/settings')}><ChevronRight size={14}/></button></div><div className="user-mini"><div className="user-avatar">{userLetter}</div><div className="user-copy"><b>{session?.user?.email?.split('@')[0] || 'Workspace owner'}</b><small>{session?.user?.email || 'Local preview mode'}</small></div><button className="icon-button tiny" onClick={() => setProfileOpen(v => !v)} aria-label="Profile menu"><MoreHorizontal size={17}/></button>{profileOpen && <div className="dropdown profile-menu"><button className="dropdown-item" onClick={() => navigate('/settings')}><Settings size={15}/>Account settings</button><button className="dropdown-item" onClick={signOut}><LogOut size={15}/>Sign out</button></div>}</div></div><div className="sidebar-social"><a href="https://wa.me/263780706629" target="_blank" rel="noreferrer" aria-label="WhatsApp support"><img src="/whatsapp.svg" alt="WhatsApp"/></a><a href="https://github.com/ThanxieeDev" target="_blank" rel="noreferrer" aria-label="GitHub"><img src="/github.svg" alt="GitHub"/></a><a className="sidebar-dashboard-link" href="https://thanxie-dev.vercel.app" target="_blank" rel="noreferrer">Dashboard link <ExternalLink size={12}/></a></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><div className="crumb"><span>Workspace</span><ChevronRight size={13}/><b>{pageName(location.pathname)}</b></div></div><div className="topbar-actions"><button className="top-search" onClick={() => setGlobalSearch(true)}><Search size={15}/><span>Search anything</span><kbd>⌘ K</kbd></button><div className="notification-wrap"><button className="icon-button notification-button" onClick={() => setNotificationsOpen(v => !v)} aria-label="Notifications"><Bell size={17}/><i/></button>{notificationsOpen && <div className="dropdown notification-panel"><div className="notification-head"><b>Notifications</b><button onClick={() => setNotificationsOpen(false)}>Close</button></div><div className="notification-item"><span className="notice-icon purple"><Users size={15}/></span><span><b>New community activity</b><small>There are new messages in Developers Hub.</small><em>12 minutes ago</em></span></div><div className="notification-item"><span className="notice-icon green"><ShieldCheck size={15}/></span><span><b>Security reminder</b><small>Complete your workspace security setup.</small><em>Yesterday</em></span></div><button className="notification-footer" onClick={() => {setNotificationsOpen(false);navigate('/activity')}}>View activity <ArrowRight size={13}/></button></div>}</div><button className="top-avatar" onClick={() => setProfileOpen(v => !v)}>{userLetter}</button></div></header>
      <div className="page-wrap"><Routes><Route path="/" element={<Overview/>}/><Route path="/inbox" element={<Inbox/>}/><Route path="/groups" element={<Groups/>}/><Route path="/ai" element={<AIPage/>}/><Route path="/sessions" element={<Sessions/>}/><Route path="/members" element={<Members/>}/><Route path="/vip" element={<VIP/>}/><Route path="/activity" element={<ActivityPage/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="/help" element={<Help/>}/><Route path="*" element={<Overview/>}/></Routes></div>
    </main>
    {globalSearch && <div className="search-overlay" onMouseDown={e => {if(e.target===e.currentTarget)setGlobalSearch(false)}}><div className="search-modal"><div className="search-modal-input"><Search size={18}/><input autoFocus placeholder="Search pages, messages, members…" value={query} onChange={e=>setQuery(e.target.value)}/><kbd>ESC</kbd></div><div className="search-results-label">QUICK NAVIGATION</div>{navGroups.flatMap(g=>g.items).filter(i=>!query || i.label.toLowerCase().includes(query.toLowerCase())).map(i=><button className="search-result" key={i.to} onClick={()=>{navigate(i.to);setGlobalSearch(false);setQuery('')}}><i><i.icon size={16}/></i><span>{i.label}</span><ArrowRight size={14}/></button>)}{query && !navGroups.flatMap(g=>g.items).some(i=>i.label.toLowerCase().includes(query.toLowerCase())) && <div className="search-empty">No matching pages found.</div>}</div></div>}
  </div>;
}
function pageName(path){return ({'/':'Overview','/inbox':'Private inbox','/groups':'Group chats','/ai':'THANXIE AI','/sessions':'WhatsApp sessions','/members':'Members','/vip':'VIP management','/activity':'Activity logs','/settings':'Settings','/help':'Help & support'})[path]||'Overview'}
function PageTitle({eyebrow,title,description,action}) { return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>; }
function Overview(){const navigate=useNavigate();const [botHealth,setBotHealth]=useState(null);useEffect(()=>{getBotHealth().then(setBotHealth).catch(()=>setBotHealth(null));},[]);return <><PageTitle eyebrow="YOUR WORKSPACE" title="Welcome back." description="Your community, conversations and tools — all in one place." action={<button className="primary-button" onClick={()=>navigate('/sessions')}><Plus size={15}/> Connect session</button>}/><div className="welcome-banner"><div className="banner-orb orb-one"/><div className="banner-orb orb-two"/><div className="banner-content"><div className="banner-label"><Sparkles size={13}/> YOUR SPACE. YOUR COMMUNITY.</div><h2>Build, connect and get things done.</h2><p>Bring your conversations, community and AI tools together in one workspace.</p><div className="banner-actions"><button type="button" className="banner-button" onClick={()=>navigate('/ai')}>Explore THANXIE AI <ArrowRight size={14}/></button><span className="banner-note"><ShieldCheck size={13}/> Private by design</span></div></div><div className="banner-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><Bot size={36}/></div><div className="float-chip chip-a"><MessageCircle size={15}/></div><div className="float-chip chip-b"><Sparkles size={15}/></div></div></div><div className="stats-grid"><Stat icon={Smartphone} label="Connected sessions" value="—" note="Connect your bot"/><Stat icon={Users} label="Community members" value="—" note="Member data pending"/><Stat icon={MessagesSquare} label="Messages today" value="—" note="Live data pending"/><Stat icon={Crown} label="VIP members" value="—" note="Membership data pending"/></div><div className="content-grid"><section className="panel quick-panel"><div className="panel-heading"><div><h3>Quick access</h3><p>Go straight to what you need</p></div><span className="soft-label">YOUR TOOLS</span></div><div className="quick-grid"><QuickLink icon={MessageCircle} title="Private inbox" desc="One-to-one conversations" href="/inbox"/><QuickLink icon={MessagesSquare} title="Group chats" desc="Talk with your community" href="/groups"/><QuickLink icon={Sparkles} title="THANXIE AI" desc="Ask, learn and create" href="/ai"/><QuickLink icon={Smartphone} title="Bot sessions" desc="Manage WhatsApp connections" href="/sessions"/></div></section><section className="panel status-panel"><div className="panel-heading"><div><h3>Platform status</h3><p>Connection overview</p></div><span className="status-tag"><i/> Preview</span></div><div className="status-row"><span>Dashboard interface</span><b className="status-live">Ready</b></div><div className="status-row"><span>Supabase</span><b className={supabaseConfigured?'status-live':'status-pending'}>{supabaseConfigured?'Configured':'Needs setup'}</b></div><div className="status-row"><span>Bot API</span><b className={botHealth?.status==='ok'?'status-live':'status-pending'}>{botHealth?.status==='ok'?'Connected':'Unavailable'}</b></div><div className="status-row"><span>AI service</span><b className="status-pending">Not connected</b></div><div className="status-foot"><Lock size={14}/> Private keys stay on the server.</div></section></div><div className="bottom-note"><Zap size={14}/> Your dashboard is in preview mode. Connect services to activate live data and actions.</div></>;}
function Stat({icon:Icon,label,value,note}){return <div className="stat-card"><div className="stat-top"><span className="stat-icon"><Icon size={16}/></span><span className="stat-more">•••</span></div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></div>}
function QuickLink({icon:Icon,title,desc,href}){return <NavLink className="quick-link" to={href}><span className="quick-icon"><Icon size={17}/></span><span><b>{title}</b><small>{desc}</small></span><ArrowRight className="quick-arrow" size={14}/></NavLink>}
function Inbox(){return <MessagingPage mode="inbox"/>}
function Groups(){return <MessagingPage mode="groups"/>}
function MessagingPage({mode}){
 const isGroup=mode==='groups'; const [selected,setSelected]=useState(1); const [filter,setFilter]=useState('All'); const [draft,setDraft]=useState(''); const [mobileDetail,setMobileDetail]=useState(false); const [moreOpen,setMoreOpen]=useState(false); const [searchTerm,setSearchTerm]=useState(''); const storageKey=`thanxiee-preview-${mode}-messages`; const [localMessages,setLocalMessages]=useState(()=>readLocal(storageKey,{}));
 useEffect(()=>{writeLocal(storageKey,localMessages)},[storageKey,localMessages]);
 const list=isGroup?groups:conversations; const active=list.find(x=>x.id===selected)||list[0];
 const title=isGroup?'Group chats':'Private inbox';
 const seedMessages=isGroup?[
  {by:'Kuda M.',text:'Morning everyone! Has anyone tested the latest dashboard build?',time:'10:14',mine:false,initials:'KM'},
  {by:'You',text:'I am checking the mobile layout now. Navigation is much cleaner.',time:'10:17',mine:true},
  {by:'Nyasha D.',text:'The new drawer feels much better on smaller screens.',time:'10:20',mine:false,initials:'ND'},
  {by:'You',text:'Great feedback. I will share the updated preview shortly.',time:'10:24',mine:true},
 ]:[
  {by:active.name,text:'Hey! Hope you are doing well. I wanted to follow up on the update.',time:'10:32',mine:false,initials:active.initials},
  {by:'You',text:'Hi! Yes, I am working through the final details. I will keep you posted.',time:'10:36',mine:true},
  {by:active.name,text:active.message,time:'10:42',mine:false,initials:active.initials},
 ];
 const messages=[...seedMessages,...(localMessages[selected]||[])];
 function send(){const text=draft.trim();if(!text)return;setLocalMessages(items=>({...items,[selected]:[...(items[selected]||[]),{by:'You',text,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),mine:true}]}));setDraft('');}
 return <><PageTitle eyebrow={isGroup?'COMMUNITY':'MESSAGING'} title={title} description={isGroup?'Connect with your communities and shared-interest groups.':'Your one-to-one conversations with the THANXIEE DEV community.'} action={isGroup?<button className="primary-button" disabled title="Group creation will be available after database setup"><Plus size={15}/> Create group</button>:<button className="primary-button" disabled title="New conversations will be available after member accounts are connected"><Plus size={15}/> New message</button>}/><div className={`messaging-shell panel ${mobileDetail?'show-detail':''}`}><aside className="chat-list"><div className="chat-list-head"><div className="chat-list-title"><b>{isGroup?'Your groups':'Messages'}</b><span>{list.length}</span></div><button className="icon-button tiny" title="More filters"><SlidersHorizontal size={15}/></button></div><div className="chat-search"><Search size={14}/><input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder={isGroup?'Find a group':'Search conversations'} aria-label={isGroup?'Find a group':'Search conversations'}/>{searchTerm&&<button type="button" className="clear-search" onClick={()=>setSearchTerm('')} aria-label="Clear search"><X size={13}/></button>}</div><div className="filter-tabs">{['All','Unread','Pinned'].map(f=><button className={filter===f?'selected':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><div className="chat-items">{list.filter(x=>(filter!=='Unread'||x.unread>0)&&(filter!=='Pinned'||x.id===1)&&(!searchTerm||x.name.toLowerCase().includes(searchTerm.toLowerCase()))).map(item=><button key={item.id} className={`chat-item ${selected===item.id?'selected':''}`} onClick={()=>{setSelected(item.id);setMobileDetail(true)}}><Avatar item={item}/><span className="chat-item-copy"><b>{item.name}</b><small>{item.message}</small></span><span className="chat-item-meta"><small>{item.time}</small>{item.unread>0&&<em>{item.unread}</em>}</span></button>)}</div><div className="chat-list-foot"><ShieldCheck size={13}/> Conversations are private</div></aside><section className="chat-main"><div className="conversation-head"><button className="back-to-list" onClick={()=>setMobileDetail(false)}><ArrowLeft size={17}/></button><Avatar item={active}/><div className="conversation-person"><b>{active.name}</b><small>{isGroup?`${active.members} members · Group conversation`:active.online?'Online now':'Last active recently'}</small></div><div className="conversation-actions"><button className="icon-button tiny" title="Search in conversation"><Search size={15}/></button><button className="icon-button tiny" title="More options" onClick={()=>setMoreOpen(v=>!v)}><MoreHorizontal size={17}/></button>{moreOpen&&<div className="dropdown conversation-menu"><button onClick={()=>setMoreOpen(false)}>View profile</button><button onClick={()=>setMoreOpen(false)}>Mute conversation</button><button onClick={()=>setMoreOpen(false)}>Report conversation</button></div>}</div></div><div className="message-date"><span>TODAY</span></div><div className="message-stream">{messages.map((m,i)=><div className={`message-row ${m.mine?'mine':''}`} key={i}>{!m.mine&&<div className="message-avatar">{m.initials||'U'}</div>}<div className="message-content">{!m.mine&&<b>{m.by}</b>}<div className="bubble">{m.text}</div><small>{m.time} {m.mine&&<CheckCheck size={12}/>}</small></div></div>)}</div><div className="composer-tools"><button title="Attach file"><Paperclip size={16}/></button><button title="Add image"><ImageIcon size={16}/></button><button title="Emoji"><Smile size={16}/></button><span className="composer-hint">Messages are a UI preview until chat services are connected.</span></div><form className="message-composer" onSubmit={e=>{e.preventDefault();send()}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={isGroup?'Message this group…':'Write a message…'}/><button type="button" title="Voice message"><Mic size={16}/></button><button type="submit" className="send-button" disabled={!draft.trim()}><Send size={15}/></button></form></section></div></>;
}
function Avatar({item}){return <span className={`avatar ${item.color||'lavender'}`}>{item.initials}</span>}
function AIPage(){
 const [prompt,setPrompt]=useState('');
 const [messages,setMessages]=useState(()=>readLocal('thanxiee-ai-messages',[]));
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{writeLocal('thanxiee-ai-messages',messages)},[messages]);
 async function send(e){e.preventDefault();const question=prompt.trim();if(!question||busy)return;setPrompt('');setError('');setMessages(m=>[...m,{text:question,by:'you'}]);setBusy(true);try{const result=await apiRequest('/api/chat/assistant',{method:'POST',body:{message:question}});setMessages(m=>[...m,{text:result.answer||'No response was returned.',by:'ai'}]);}catch(err){setError(err.message||'THANXIE AI is temporarily unavailable.');}finally{setBusy(false);}}
 return <><PageTitle eyebrow="AI COMPANION" title="THANXIE AI Assistance" description="Ask questions and get answers from the secure WANNA-CRY bot service."/><div className="ai-workspace"><aside className="ai-side panel"><div className="ai-side-brand"><div className="ai-glow"><Bot size={26}/></div><div><b>THANXIE AI</b><small>Connected assistant</small></div></div><button className="new-chat-button" onClick={()=>setMessages([])}><Plus size={15}/> New conversation</button><div className="ai-side-label">YOUR AI TOOLS</div><button className="ai-side-link active"><MessageCircle size={15}/> General assistant</button><button className="ai-side-link"><CodeIcon/> Coding help</button><button className="ai-side-link"><Shield size={15}/> Cybersecurity</button><button className="ai-side-link"><FileText size={15}/> Writing & learning</button><div className="ai-side-bottom"><ShieldCheck size={14}/> Requests are sent to the authenticated bot API.</div></aside><section className="ai-chat panel"><div className="ai-chat-top"><div><b>General assistant</b><small>Powered by the bot's configured AI provider</small></div><span className="preview-pill">LIVE API</span></div><div className="ai-chat-body">{messages.length===0?<div className="ai-welcome"><div className="ai-large"><Sparkles size={26}/></div><span className="feature-tag">THANXIE AI</span><h2>What can I help you with?</h2><p>Ask about WANNA-CRY, coding, learning, security or everyday questions.</p><div className="prompt-suggestions">{['Explain a technical concept','Help me debug some code','Give me cybersecurity tips','How do I pair my WhatsApp?'].map(s=><button key={s} onClick={()=>setPrompt(s)}>{s}<ArrowUpRightIcon/></button>)}</div></div>:<div className="ai-message-list">{messages.map((m,i)=><div className={m.by==='ai'?'ai-user-message ai-assistant-message':'ai-user-message'} key={i}><span className="user-avatar">{m.by==='ai'?'AI':'T'}</span><div><small>{m.by==='ai'?'THANXIE AI':'You'}</small><p>{m.text}</p></div></div>)}{busy&&<div className="ai-pending"><div className="ai-mini"><Sparkles size={15}/></div><div><b>THANXIE AI</b><p>Thinking…</p></div></div>}</div>}</div>{error&&<div className="form-error" role="alert">{error}</div>}<form className="ai-prompt-box" onSubmit={send}><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Message THANXIE AI…" rows={2}/><div className="ai-prompt-footer"><span><Lock size={12}/> Authenticated AI session</span><button className="send-button" disabled={!prompt.trim()||busy}><Send size={15}/></button></div></form><div className="ai-disclaimer">THANXIE AI can make mistakes. Check important information.</div></section></div></>}

function CodeIcon(){return <Command size={15}/>};function ArrowUpRightIcon(){return <ArrowRight size={13}/>}
function FeaturePage({eyebrow,title,description,icon:Icon,tag='SETUP REQUIRED',children,actions}){return <><PageTitle eyebrow={eyebrow} title={title} description={description} action={actions}/><div className="feature-layout panel"><div className="feature-icon"><Icon size={24}/></div><span className="feature-tag">{tag}</span><h2>{title} workspace</h2><p>{children}</p><div className="feature-checks"><span><ShieldCheck size={14}/> Permission-aware access</span><span><Activity size={14}/> Live data integration</span><span><Smartphone size={14}/> Mobile-friendly controls</span></div></div></>}
const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
// NANP territories have a shared +1 country calling code; include their familiar area-code prefix.
const dialOverrides = { AG:'+1-268', AI:'+1-264', AS:'+1-684', BB:'+1-246', BM:'+1-441', BS:'+1-242', DM:'+1-767', DO:'+1-809', GD:'+1-473', GU:'+1-671', JM:'+1-876', KN:'+1-869', KY:'+1-345', LC:'+1-758', MP:'+1-670', MS:'+1-664', PR:'+1-787', SX:'+1-721', TC:'+1-649', TT:'+1-868', VC:'+1-784', VG:'+1-284', VI:'+1-340' };
const callingCountries = getCountries().map(iso => ({ iso, name: countryNames.of(iso) || iso, dial: dialOverrides[iso] || `+${getCountryCallingCode(iso)}` })).sort((a,b) => a.name.localeCompare(b.name));
function CountryPicker({value,onChange}) {
 const [open,setOpen]=useState(false); const [query,setQuery]=useState(''); const selected=callingCountries.find(c=>c.iso===value)||callingCountries.find(c=>c.iso==='ZW');
 const filtered=callingCountries.filter(c=>`${c.name} ${c.dial} ${c.iso}`.toLowerCase().includes(query.toLowerCase()));
 return <div className="country-picker">
  <button type="button" className="country-trigger" aria-expanded={open} aria-haspopup="listbox" onClick={()=>{setOpen(v=>!v);setQuery('')}}><span className={`fi fi-${selected.iso.toLowerCase()}`}/><span className="country-trigger-name">{selected.name}</span><b>{selected.dial}</b><ChevronDown size={14}/></button>
  {open&&<><button type="button" className="country-dismiss" aria-label="Close country list" onClick={()=>setOpen(false)}/><div className="country-menu"><div className="country-search"><Search size={14}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search country or calling code" aria-label="Search countries"/></div><div className="country-options" role="listbox" aria-label="Country calling codes">{filtered.map(c=><button type="button" role="option" aria-selected={c.iso===value} key={c.iso} className={`country-option ${c.iso===value?'active':''}`} onClick={()=>{onChange(c.iso);setOpen(false);setQuery('')}}><span className={`fi fi-${c.iso.toLowerCase()}`}/><span>{c.name}</span><b>{c.dial}</b></button>)}{filtered.length===0&&<div className="country-empty">No matching countries found.</div>}</div></div></>}
 </div>
}
function Sessions(){
 const [pairOpen,setPairOpen]=useState(false);
 const [phone,setPhone]=useState('');
 const [country,setCountry]=useState('ZW');
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [health,setHealth]=useState(null);
 const [sessions,setSessions]=useState([]);
 const [error,setError]=useState('');
 const [pairingCode,setPairingCode]=useState('');
 const selectedCountry=callingCountries.find(c=>c.iso===country)||callingCountries.find(c=>c.iso==='ZW');
 const fullPhone=`${selectedCountry.dial}${phone.replace(/\\D/g,'')}`;
 async function refreshData(){
  setLoading(true);setError('');
  try{
   const [healthResult,sessionResult]=await Promise.allSettled([getBotHealth(),apiRequest('/api/account/sessions')]);
   if(healthResult.status==='fulfilled')setHealth(healthResult.value);else setHealth(null);
   if(sessionResult.status==='fulfilled')setSessions(sessionResult.value.sessions||[]);
   else {setSessions([]);setError(sessionResult.reason?.message||'Could not load your WhatsApp sessions.');}
   if(healthResult.status==='rejected'&&!error)setError(healthResult.reason?.message||'Bot API is unavailable.');
  }catch(e){setError(e.message||'Could not connect to the bot API.');}
  finally{setLoading(false);}
 }
 useEffect(()=>{refreshData();const timer=setInterval(refreshData,30000);return()=>clearInterval(timer);},[]);
 async function startPairing(){
  setBusy(true);setError('');setPairingCode('');
  try{
   const started=await apiRequest('/api/pairing/start',{auth:false,method:'POST',body:{phoneNumber:fullPhone,country}});
   await apiRequest('/api/account/sessions/claim',{method:'POST',body:{sessionId:started.sessionId,claimToken:started.claimToken}});
   setPairingCode(started.pairingCode||'');
   await refreshData();
  }catch(e){setError(e.message||'Pairing could not be started.');}
  finally{setBusy(false);}
 }
 async function sessionAction(action,sessionId){
  setBusy(true);setError('');
  try{await apiRequest(`/api/account/sessions/${action}`,{method:'POST',body:{sessionId}});await refreshData();}
  catch(e){setError(e.message||'The session action failed.');}
  finally{setBusy(false);}
 }
 function closePair(){setPairOpen(false);setPhone('');setCountry('ZW');setPairingCode('');}
 const online=sessions.filter(s=>s.status==='online').length;
 return <><PageTitle eyebrow="BOT MANAGEMENT" title="WhatsApp sessions" description="Pair and manage the WhatsApp accounts linked to your dashboard." action={<button className="primary-button" onClick={()=>setPairOpen(true)}><Plus size={15}/> Add session</button>}/>
 <div className="stats-grid compact-stats"><Stat icon={Smartphone} label="Your sessions" value={String(sessions.length)} note="Linked to your account"/><Stat icon={Activity} label="Online" value={String(online)} note="Currently connected"/><Stat icon={ShieldCheck} label="Bot API" value={health?.status==='ok'?'Online':'Unavailable'} note={health?.serverId||'Connection status'}/></div>
 <section className="panel" style={{padding:20,marginBottom:18}}>
  <div className="panel-heading"><div><h3>Bot connection</h3><p>Live status from your Render service.</p></div><span className={health?.status==='ok'?'status-tag':'soft-label'}>{health?.status==='ok'?'Connected':'Checking'}</span></div>
  <div className="status-row"><span>Service</span><b>{health?.service||'WANNA-CRY THANXIEE'}</b></div>
  <div className="status-row"><span>Server</span><b>{health?.serverId||'—'}</b></div>
  <div className="status-row"><span>Region</span><b>{health?.region||'—'}</b></div>
  <div className="status-row"><span>Uptime</span><b>{health?.uptimeSeconds?Math.floor(health.uptimeSeconds/3600)+'h '+Math.floor((health.uptimeSeconds%3600)/60)+'m':'—'}</b></div>
 </section>
 <section className="panel" style={{padding:20}}>
  <div className="panel-heading"><div><h3>Your WhatsApp accounts</h3><p>Only sessions claimed by your signed-in account appear here.</p></div><button className="secondary-button" onClick={refreshData} disabled={loading}>Refresh</button></div>
  {error&&<div className="form-error" role="alert">{error}</div>}
  {loading?<p>Loading sessions…</p>:sessions.length===0?<div className="feature-layout"><div className="feature-icon"><Smartphone size={24}/></div><h3>No WhatsApp sessions yet</h3><p>Connect your first account using a WhatsApp pairing code.</p></div>:<div className="session-list">{sessions.map(s=><div className="settings-row" key={s.session_id}><span className="settings-row-icon"><Smartphone size={16}/></span><div><b>{s.phone_number||s.session_id}</b><p>{s.status} · {s.connected_at?new Date(s.connected_at).toLocaleString():'Not connected yet'}</p></div><div style={{display:'flex',gap:8}}>{s.status!=='online'&&<button className="secondary-button" disabled={busy} onClick={()=>sessionAction('resume',s.session_id)}>Resume</button>}<button className="secondary-button" disabled={busy} onClick={()=>sessionAction('disconnect',s.session_id)}>Disconnect</button></div></div>)}</div>}
 </section>
 {pairOpen&&<div className="pair-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)closePair()}}><section className="pair-modal" role="dialog" aria-modal="true" aria-labelledby="pair-title"><div className="pair-modal-head"><div><span className="eyebrow">NEW WHATSAPP CONNECTION</span><h2 id="pair-title">Link your WhatsApp</h2><p>Use WhatsApp's linked-device pairing code flow.</p></div><button className="icon-button" onClick={closePair} aria-label="Close pairing"><X size={18}/></button></div>
  <div className="otp-panel"><label>WhatsApp phone number</label><div className="phone-entry"><CountryPicker value={country} onChange={setCountry}/><input id="pair-phone" value={phone} onChange={e=>setPhone(e.target.value.replace(/[^0-9\\s()-]/g,''))} placeholder="Phone number" inputMode="tel" autoComplete="tel-national" aria-label="Phone number without country code"/></div><small className="phone-preview">International number: <b>{phone.trim()?fullPhone:'Select a country and enter your number'}</b></small><button className="primary-button" disabled={busy||phone.replace(/\\D/g,'').length<5} onClick={startPairing}>{busy?'Requesting code…':'Request pairing code'} <ArrowRight size={14}/></button>
   {pairingCode&&<div className="pair-code-result"><span className="eyebrow">YOUR WHATSAPP PAIRING CODE</span><h2>{pairingCode}</h2><p>On WhatsApp, open Linked devices → Link a device → Link with phone number instead. Enter this code.</p></div>}
   {error&&<p className="form-error" role="alert">{error}</p>}
  </div><div className="pair-modal-foot"><span><ShieldCheck size={14}/> Session credentials remain on the bot service.</span><button className="secondary-button" onClick={closePair}>Close</button></div></section></div>}</>;
}

function Members(){
 const [members,setMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[email,setEmail]=useState(''),[role,setRole]=useState('member'),[search,setSearch]=useState('');
 async function load(){setLoading(true);setError('');try{const data=await apiRequest('/api/dashboard/members');setMembers(data.members||[]);}catch(e){setError(e.message||'Could not load members.');}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function invite(e){e.preventDefault();setBusy(true);setError('');try{await apiRequest('/api/dashboard/members/invite',{method:'POST',body:{email,role}});setEmail('');setRole('member');await load();}catch(e){setError(e.message||'Invitation failed.');}finally{setBusy(false);}}
 async function changeRole(memberId,nextRole){setBusy(true);setError('');try{await apiRequest('/api/dashboard/members/'+memberId+'/role',{method:'PATCH',body:{role:nextRole}});await load();}catch(e){setError(e.message||'Role update failed.');}finally{setBusy(false);}}
 async function removeMember(member){if(!window.confirm('Remove '+(member.email||member.display_name)+' from this workspace?'))return;setBusy(true);setError('');try{await apiRequest('/api/dashboard/members/'+member.id,{method:'DELETE'});await load();}catch(e){setError(e.message||'Could not remove member.');}finally{setBusy(false);}}
 const filtered=members.filter(m=>[m.email,m.display_name,m.username,m.role].join(' ').toLowerCase().includes(search.toLowerCase()));
 return <><PageTitle eyebrow="COMMUNITY" title="Members" description="Invite people, manage workspace roles and review access." action={<button className="secondary-button" onClick={load} disabled={loading}>Refresh</button>}/>
 <section className="panel" style={{padding:20,marginBottom:18}}>
  <div className="panel-heading"><div><h3>Invite a member</h3><p>Send a secure Supabase invitation to join your workspace.</p></div><span className="soft-label">OWNER CONTROL</span></div>
  <form onSubmit={invite} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,alignItems:'end'}}>
   <label style={{display:'grid',gap:6}}>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="member@example.com" required/></label>
   <label style={{display:'grid',gap:6}}>Workspace role<select value={role} onChange={e=>setRole(e.target.value)}><option value="member">Member</option><option value="admin">Admin</option></select></label>
   <button className="primary-button" disabled={busy||!email.trim()}><UserPlus size={15}/> {busy?'Sending…':'Send invite'}</button>
  </form>
  {error&&<div className="form-error" role="alert" style={{marginTop:12}}>{error}</div>}
 </section>
 <section className="panel" style={{padding:20}}>
  <div className="panel-heading"><div><h3>Workspace directory</h3><p>{members.length} registered workspace member(s)</p></div><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search members…" style={{maxWidth:220}}/></div>
  {loading?<p>Loading members…</p>:filtered.length===0?<div className="feature-layout"><div className="feature-icon"><Users size={22}/></div><h3>No members found</h3><p>Invite a teammate or adjust your search.</p></div>:<div className="session-list">{filtered.map(m=><div className="settings-row" key={m.id}>
   <span className="settings-row-icon"><User size={16}/></span><div style={{minWidth:0,flex:1}}><b>{m.display_name||m.email||m.user_id}</b><p>{m.email||m.username||m.user_id} · Joined {m.joined_at?new Date(m.joined_at).toLocaleDateString():'—'}</p></div>
   {m.role==='owner'?<span className="soft-label">OWNER</span>:<><select aria-label="Member role" value={m.role} disabled={busy} onChange={e=>changeRole(m.id,e.target.value)}><option value="member">Member</option><option value="admin">Admin</option></select><button className="secondary-button" disabled={busy} onClick={()=>removeMember(m)}>Remove</button></>}
  </div>)}</div>}
 </section></>;
}
function VIP(){
 const [members,setMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[number,setNumber]=useState(''),[codeMinutes,setCodeMinutes]=useState('10'),[sessionMinutes,setSessionMinutes]=useState('1440'),[search,setSearch]=useState(''),[issued,setIssued]=useState(null);
 async function load(){setLoading(true);setError('');try{const data=await apiRequest('/api/dashboard/vip-members?limit=200'+(search?'&search='+encodeURIComponent(search):''));setMembers(data.members||[]);}catch(e){setError(e.message||'Could not load VIP members.');}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function createCode(e){e.preventDefault();setBusy(true);setError('');setIssued(null);try{const data=await apiRequest('/api/dashboard/vip-members/create',{method:'POST',body:{number,codeMinutes:Number(codeMinutes),sessionMinutes:Number(sessionMinutes)}});setIssued(data);setNumber('');await load();}catch(e){setError(e.message||'Could not create VIP passcode.');}finally{setBusy(false);}}
 async function revoke(member){if(!window.confirm('Revoke VIP access for '+member.jid+'?'))return;setBusy(true);setError('');try{await apiRequest('/api/dashboard/vip-members/revoke',{method:'POST',body:{number:member.jid}});await load();}catch(e){setError(e.message||'Could not revoke VIP access.');}finally{setBusy(false);}}
 return <><PageTitle eyebrow="MEMBERSHIP" title="VIP management" description="Issue time-limited VIP access codes and manage active memberships." action={<button className="secondary-button" onClick={load} disabled={loading}>Refresh</button>}/>
 <section className="panel" style={{padding:20,marginBottom:18}}><div className="panel-heading"><div><h3>Generate VIP passcode</h3><p>Codes are generated securely by the bot service and shown only once.</p></div><span className="soft-label">OWNER ONLY</span></div>
 <form onSubmit={createCode} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:10,alignItems:'end'}}>
 <label style={{display:'grid',gap:6}}>WhatsApp number<input value={number} onChange={e=>setNumber(e.target.value)} placeholder="2637XXXXXXXX" required/></label>
 <label style={{display:'grid',gap:6}}>Code expiry (min)<input type="number" min="1" max="1440" value={codeMinutes} onChange={e=>setCodeMinutes(e.target.value)}/></label>
 <label style={{display:'grid',gap:6}}>VIP duration (min)<input type="number" min="1" max="525600" value={sessionMinutes} onChange={e=>setSessionMinutes(e.target.value)}/></label>
 <button className="primary-button" disabled={busy||number.replace(/\D/g,'').length<8}>{busy?'Creating…':'Generate code'}</button></form>
 {issued&&<div className="pair-code-result" style={{marginTop:16}}><span className="eyebrow">NEW VIP PASSCODE — COPY NOW</span><h2>{issued.code}</h2><p>For {issued.number}. Code expires {new Date(issued.codeExpiresAt).toLocaleString()}.</p><button className="secondary-button" onClick={()=>navigator.clipboard.writeText(issued.code).then(()=>window.alert('VIP code copied.')).catch(()=>window.alert('Copy failed. Please copy the code manually.'))}>Copy code</button></div>}
 {error&&<div className="form-error" role="alert" style={{marginTop:12}}>{error}</div>}</section>
 <section className="panel" style={{padding:20}}><div className="panel-heading"><div><h3>VIP register</h3><p>Active, expired and revoked VIP accounts.</p></div><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')load()}} placeholder="Search WhatsApp number…" style={{maxWidth:230}}/></div>
 {loading?<p>Loading VIP register…</p>:members.length===0?<div className="feature-layout"><div className="feature-icon"><Crown size={22}/></div><h3>No VIP members found</h3><p>Generate a passcode to grant VIP access.</p></div>:<div className="session-list">{members.map(m=><div className="settings-row" key={m.jid}><span className="settings-row-icon"><Crown size={16}/></span><div style={{flex:1,minWidth:0}}><b>{m.display_name||m.jid}</b><p>{m.jid} · Expires {m.expires_at?new Date(m.expires_at).toLocaleString():'—'}</p></div><span className="soft-label">{m.status||'unknown'}</span><button className="secondary-button" disabled={busy||m.status==='revoked'} onClick={()=>revoke(m)}>Revoke</button></div>)}</div>}</section></>;
}
function ActivityPage(){
 const [events,setEvents]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function load(){setLoading(true);setError('');try{const data=await apiRequest('/api/dashboard/activity?limit=150');setEvents(data.events||[]);}catch(e){setError(e.message||'Could not load activity logs.');}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 return <><PageTitle eyebrow="AUDIT TRAIL" title="Activity logs" description="Review workspace invitations, role changes and administrative actions." action={<button className="secondary-button" onClick={load} disabled={loading}>Refresh</button>}/>
 <section className="panel" style={{padding:20}}><div className="panel-heading"><div><h3>Recent workspace activity</h3><p>Newest events appear first. Access is restricted to workspace owners and admins.</p></div><span className="soft-label">{events.length} EVENTS</span></div>
 {error&&<div className="form-error" role="alert">{error}</div>}
 {loading?<p>Loading activity…</p>:events.length===0?<div className="feature-layout"><div className="feature-icon"><ClipboardList size={22}/></div><h3>No activity recorded yet</h3><p>Member invitations and role changes will appear here.</p></div>:<div className="session-list">{events.map(event=><div className="settings-row" key={event.id}><span className="settings-row-icon"><Activity size={16}/></span><div style={{flex:1,minWidth:0}}><b>{String(event.action||'activity').replace(/[._]/g,' ')}</b><p>{event.target_type||'workspace'}{event.target_id?' · '+event.target_id:''} · Actor {event.actor_user_id||'system'}</p></div><span className="soft-label">{event.created_at?new Date(event.created_at).toLocaleString():'—'}</span></div>)}</div>}</section></>;
}
function SettingsPage(){
 const [tab,setTab]=useState('General');
 const [prefs,setPrefs]=useState(()=>readLocal('thanxiee-dashboard-preferences',{compact:false,desktop:true,notifications:true,groupActivity:true,securityAlerts:true}));
 const [profile,setProfile]=useState({email:'',name:''}),[password,setPassword]=useState(''),[profileBusy,setProfileBusy]=useState(false),[profileMessage,setProfileMessage]=useState(''),[integrations,setIntegrations]=useState(null),[integrationError,setIntegrationError]=useState(''),[integrationLoading,setIntegrationLoading]=useState(false);
 const compact=prefs.compact,desktop=prefs.desktop;
 function updatePref(key,value){setPrefs(current=>{const next={...current,[key]:value};writeLocal('thanxiee-dashboard-preferences',next);return next;});}
 useEffect(()=>{if(!supabaseConfigured)return;supabase.auth.getUser().then(({data})=>{const user=data?.user;if(user)setProfile({email:user.email||'',name:user.user_metadata?.display_name||user.user_metadata?.full_name||''});}).catch(()=>{});},[]);
 async function saveProfile(e){e.preventDefault();setProfileBusy(true);setProfileMessage('');try{const changes={data:{display_name:profile.name.trim()}};if(password.trim())changes.password=password;const {error}=await supabase.auth.updateUser(changes);if(error)throw error;setPassword('');setProfileMessage('Account details saved securely.');}catch(e){setProfileMessage(e.message||'Could not update your account.');}finally{setProfileBusy(false);}}
 async function loadIntegrations(){setIntegrationLoading(true);setIntegrationError('');try{const [data,health]=await Promise.all([apiRequest('/api/dashboard/integrations'),getBotHealth()]);setIntegrations({...data,health});}catch(e){setIntegrationError(e.message||'Could not check integrations.');setIntegrations(null);}finally{setIntegrationLoading(false);}}
 useEffect(()=>{if(tab==='Integrations')loadIntegrations();},[tab]);
 return <><PageTitle eyebrow="PREFERENCES" title="Settings" description="Manage your profile, security, workspace preferences and connected services."/>
 <div className="settings-layout"><aside className="settings-tabs panel">{['General','Account','Appearance','Notifications','Security','Integrations'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t==='General'?<SlidersHorizontal size={15}/>:t==='Account'?<User size={15}/>:t==='Appearance'?<Sparkles size={15}/>:t==='Notifications'?<Bell size={15}/>:t==='Security'?<Shield size={15}/>:<Database size={15}/>}<span>{t}</span><ChevronRight size={13}/></button>)}</aside>
 <section className="settings-content panel"><div className="settings-content-head"><div><h3>{tab} settings</h3><p>Adjust how THANXIEE DEV works for you.</p></div><span className="soft-label">WORKSPACE</span></div>
 {tab==='General'?<><SettingRow icon={Globe} title="Language" desc="Dashboard language." state="English"/><SettingRow icon={CalendarDays} title="Time zone" desc="Dates and times use your browser locale." state={Intl.DateTimeFormat().resolvedOptions().timeZone||'Auto'}/><SettingRow icon={LayoutDashboard} title="Default landing page" desc="Your workspace opens on the overview." state="Overview"/></>
 :tab==='Account'?<form onSubmit={saveProfile} style={{display:'grid',gap:14}}><label style={{display:'grid',gap:6}}>Display name<input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))} placeholder="Your display name"/></label><label style={{display:'grid',gap:6}}>Email address<input type="email" value={profile.email} readOnly disabled/></label><label style={{display:'grid',gap:6}}>New password<input type="password" minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Leave blank to keep current password"/></label><div style={{display:'flex',gap:10,alignItems:'center'}}><button className="primary-button" disabled={profileBusy}>{profileBusy?'Saving…':'Save account'}</button>{profileMessage&&<span className="soft-label">{profileMessage}</span>}</div></form>
 :tab==='Appearance'?<><ToggleRow title="Compact layout" desc="Reduce spacing in dense tables and lists." value={compact} onChange={v=>updatePref('compact',v)}/><ToggleRow title="Show desktop sidebar" desc="Keep the main navigation visible on larger screens." value={desktop} onChange={v=>updatePref('desktop',v)}/></>
 :tab==='Notifications'?<><ToggleRow title="Message notifications" desc="Get notified when someone sends you a message." value={prefs.notifications} onChange={v=>updatePref('notifications',v)}/><ToggleRow title="Group activity" desc="Updates from groups you have joined." value={prefs.groupActivity} onChange={v=>updatePref('groupActivity',v)}/><ToggleRow title="Security alerts" desc="Important account and login notifications." value={prefs.securityAlerts} onChange={v=>updatePref('securityAlerts',v)}/></>
 :tab==='Security'?<><SettingRow icon={KeyRound} title="Sign-in protection" desc="Authentication is handled by Supabase Auth." state={supabaseConfigured?'Connected':'Setup required'}/><SettingRow icon={ShieldCheck} title="Password security" desc="Change your password from the Account tab." state="Available"/><button className="secondary-button" onClick={async()=>{const {error}=await supabase.auth.signOut({scope:'global'});if(error)window.alert(error.message);else window.location.reload();}}>Sign out all devices</button></>
 :<><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,marginBottom:12}}><p>Connection checks are read-only. Secret keys remain on Render and are never shown here.</p><button className="secondary-button" onClick={loadIntegrations} disabled={integrationLoading}>Check again</button></div>{integrationError&&<div className="form-error" role="alert">{integrationError}</div>}{integrationLoading?<p>Checking connected services…</p>:integrations?<><SettingRow icon={Database} title="Supabase" desc="Auth and database service." state={integrations.supabase?.configured?'Connected':'Not configured'}/><SettingRow icon={Smartphone} title="WANNA-CRY Bot API" desc="Render service health endpoint." state={integrations.health?.status==='ok'?'Connected':'Unavailable'}/><SettingRow icon={Sparkles} title="AI provider" desc="Configured on the server; provider credentials stay private." state={integrations.ai?.configured?integrations.ai.provider:'Not configured'}/><SettingRow icon={Globe} title="Media provider" desc="Optional media integration." state={integrations.media?.configured?'Configured':'Not configured'}/><SettingRow icon={ShieldCheck} title="Bot runtime" desc="WhatsApp runtime status." state={integrations.bot?.enabled?'Enabled':'Disabled'}/></>:<p>Integration status has not been checked.</p>}</>}
 </section></div></>;
}
function SettingRow({icon:Icon,title,desc,state}){return <div className="settings-row"><span className="settings-row-icon"><Icon size={16}/></span><div><b>{title}</b><p>{desc}</p></div><button className="settings-value">{state}<ChevronDown size={12}/></button></div>}
function ToggleRow({title,desc,value,onChange=()=>{}}){return <div className="settings-row"><div className="toggle-copy"><b>{title}</b><p>{desc}</p></div><button type="button" className={`toggle ${value?'on':''}`} onClick={()=>onChange(!value)} aria-pressed={value} aria-label={`Toggle ${title}`}><span/></button></div>}
function Help(){return <><PageTitle eyebrow="SUPPORT" title="Help & support" description="Guidance for using THANXIEE DEV and its tools."/><div className="help-grid"><div className="help-tile"><span><BookOpenIcon/></span><b>Getting started</b><p>Learn the basics of your workspace and its tools.</p><NavLink to="/settings">Workspace setup <ArrowRight size={13}/></NavLink></div><div className="help-tile"><span><LifeBuoy size={19}/></span><b>Technical support</b><p>Find help with account access and platform issues.</p><span className="support-coming-soon">Support contact will be published here.</span></div><div className="help-tile"><span><ShieldCheck size={19}/></span><b>Safety & privacy</b><p>Understand security, moderation and privacy controls.</p><NavLink to="/settings">Review security <ArrowRight size={13}/></NavLink></div></div></>}
function BookOpenIcon(){return <FileText size={19}/>}
function Login({onLogin}){const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');async function submit(e){e.preventDefault();setBusy(true);setError('');try{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)setError(error.message);else onLogin(data.session);}catch(err){setError(err?.message||'Unable to sign in. Check your connection and try again.');}finally{setBusy(false)}}return <div className="login-screen"><div className="login-card"><div className="brand login-brand"><div className="brand-mark">T</div><div><div className="brand-name">THANXIEE <span>DEV</span></div><div className="brand-caption">COMMUNITY WORKSPACE</div></div></div><div className="login-eyebrow">WELCOME BACK</div><h1>Sign in to your workspace.</h1><p>Enter your account details to continue.</p><form onSubmit={submit}><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/>{error&&<div className="form-error">{error}</div>}<button className="primary-button login-submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={15}/></button></form><div className="login-secure"><ShieldCheck size={14}/> Protected by Supabase authentication</div></div><div className="login-footer">THANXIEE DEV · CONNECT. COLLABORATE. CREATE.</div></div>}
export default App;
