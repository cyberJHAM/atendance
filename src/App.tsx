import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BarChart3,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Download,
  FileUp,
  ListChecks,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react';

type Student = { id: number; name: string };
type Attendance = Record<string, Record<number, boolean>>;
type Page = 'today' | 'history' | 'students' | 'settings';

const studentNames = [
  'ABISHEK R', 'AISWARYA A', 'AJAY BRITTO', 'AKSHAYA K A', 'AN S T YCHIC', 'ANTO VIGIL F',
  'ANTONY RAJ A', 'ARJETH', 'ASHWIN N', 'ASHWIN P', 'BARATH P', 'BLESTO BALRAJ P',
  'DANAPA D', 'DHANALAKSHMI K', 'DHARSHINI S', 'DINISHA R K', 'DIVYA SRI R', 'DOWSIK AHAMAD S',
  'GEDDHAN M', 'GUDWIDAN DENNIMMA', 'GUNAPRIYA G', 'ILARISH E', 'ILARISH KUMAR R S',
  'JAGADISAN S', 'JAI BALAJI S', 'JEEVAN RAGAV B', 'JEVANESI', 'JERALD STEPHAN T', 'JOB ARABHAMA A',
  'KUMARESI KANNAN T', 'KANISHK H', 'KIRTHIK AB', 'KEERTHIVASAN', 'MITTLESHILK M K', 'MOHAMMED ESAMO',
  'MONESH R', 'NANDHA GOPAL A', 'NARESH R', 'PANDI PRAKASH R', 'PATRICK P', 'PETER OLIVER MARCUS R',
  'POOJASRI J', 'PRAWIN B', 'PRIYADHARSHINI B', 'RAHULE', 'RESHAIAN AZATH I', 'RETHISH', 'SAKTHI S',
  'SALAI THIRUMAGAL R', 'SANJAY ROOTHERS M',
].map((name, index) => ({ id: index + 1, name }));

const todayKey = () => new Date().toISOString().slice(0, 10);
const formatDate = (value: string) => new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
const shortDate = (value: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

function App() {
  const [page, setPage] = useState<Page>('today');
  const [date, setDate] = useState(todayKey);
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('ece-students');
    return saved ? JSON.parse(saved) as Student[] : studentNames;
  });
  const [attendance, setAttendance] = useState<Attendance>(() => {
    const saved = localStorage.getItem('ece-attendance');
    return saved ? JSON.parse(saved) as Attendance : {};
  });
  const [query, setQuery] = useState('');
  const [savedAt, setSavedAt] = useState('All changes saved');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => { localStorage.setItem('ece-students', JSON.stringify(students)); }, [students]);
  useEffect(() => {
    localStorage.setItem('ece-attendance', JSON.stringify(attendance));
    setSavedAt('Saved just now');
    const timer = window.setTimeout(() => setSavedAt('All changes saved'), 1800);
    return () => window.clearTimeout(timer);
  }, [attendance]);

  const dayRecord = attendance[date] ?? {};
  const presentCount = students.filter((student) => dayRecord[student.id] !== false).length;
  const absentStudents = students.filter((student) => dayRecord[student.id] === false);
  const filteredStudents = students.filter((student) => `${student.id} ${student.name}`.toLowerCase().includes(query.toLowerCase()));
  const history = Object.keys(attendance).sort((a, b) => b.localeCompare(a));

  const toggleAttendance = (id: number) => {
    setAttendance((current) => ({ ...current, [date]: { ...current[date], [id]: dayRecord[id] === false } }));
  };
  const markAllPresent = () => setAttendance((current) => ({ ...current, [date]: {} }));
  const changeDate = (amount: number) => {
    const next = new Date(`${date}T00:00:00`);
    next.setDate(next.getDate() + amount);
    setDate(next.toISOString().slice(0, 10));
  };
  const renameStudent = (id: number, name: string) => {
    setStudents((current) => current.map((student) => student.id === id ? { ...student, name: name.trim().toUpperCase() || student.name } : student));
  };
  const addStudent = () => {
    const name = newName.trim().toUpperCase();
    if (!name) return;
    setStudents((current) => [...current, { id: Math.max(0, ...current.map((student) => student.id)) + 1, name }]);
    setNewName('');
    setShowAdd(false);
  };
  const exportBackup = () => {
    const data = JSON.stringify({ students, attendance, exportedAt: new Date().toISOString() }, null, 2);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    link.download = `ece-attendance-backup-${todayKey()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><ListChecks size={22} /></div><div><strong>Attendly</strong><span>Classroom tools</span></div></div>
        <div className="class-card"><div className="class-icon"><Sparkles size={16} /></div><div><small>ACTIVE CLASS</small><strong>ECE · 1st Year</strong></div><MoreHorizontal size={18} /></div>
        <nav className="side-nav">
          <p>WORKSPACE</p>
          <NavButton icon={<CalendarDays size={18} />} label="Today" active={page === 'today'} onClick={() => setPage('today')} />
          <NavButton icon={<BarChart3 size={18} />} label="Attendance history" active={page === 'history'} onClick={() => setPage('history')} />
          <NavButton icon={<Users size={18} />} label="Students" active={page === 'students'} onClick={() => setPage('students')} />
          <p>MANAGE</p>
          <NavButton icon={<Settings size={18} />} label="Settings" active={page === 'settings'} onClick={() => setPage('settings')} />
        </nav>
        <div className="sidebar-footer"><div className="avatar">EC</div><div><strong>ECE Coordinator</strong><span>Class admin</span></div><MoreHorizontal size={17} /></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="mobile-brand"><div className="brand-mark"><ListChecks size={20} /></div><strong>Attendly</strong></div><div className="top-actions"><span className="save-state"><span className="save-dot" />{savedAt}</span><button className="icon-button"><CircleHelp size={19} /></button><div className="avatar small">EC</div></div></header>
        {page === 'today' && <TodayView date={date} setDate={setDate} changeDate={changeDate} students={filteredStudents} query={query} setQuery={setQuery} dayRecord={dayRecord} presentCount={presentCount} absentStudents={absentStudents} toggleAttendance={toggleAttendance} markAllPresent={markAllPresent} setPage={setPage} />}
        {page === 'history' && <HistoryView history={history} attendance={attendance} students={students} setDate={(selected) => { setDate(selected); setPage('today'); }} />}
        {page === 'students' && <StudentsView students={filteredStudents} query={query} setQuery={setQuery} setShowAdd={setShowAdd} renameStudent={renameStudent} />}
        {page === 'settings' && <SettingsView exportBackup={exportBackup} />}
      </main>
      {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><div className="modal" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">ADD STUDENT</p><h2>Add a student</h2></div><button className="icon-button" onClick={() => setShowAdd(false)}><X size={18} /></button></div><input autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && addStudent()} placeholder="Student name" /><button className="primary-button full" onClick={addStudent}><Plus size={17} />Add to class</button></div></div>}
      <nav className="mobile-nav"><NavButton icon={<CalendarDays size={20} />} label="Today" active={page === 'today'} onClick={() => setPage('today')} /><NavButton icon={<BarChart3 size={20} />} label="History" active={page === 'history'} onClick={() => setPage('history')} /><NavButton icon={<Users size={20} />} label="Students" active={page === 'students'} onClick={() => setPage('students')} /><NavButton icon={<Settings size={20} />} label="Settings" active={page === 'settings'} onClick={() => setPage('settings')} /></nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) { return <button className={`nav-button ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span></button>; }

function TodayView({ date, setDate, changeDate, students, query, setQuery, dayRecord, presentCount, absentStudents, toggleAttendance, markAllPresent, setPage }: { date: string; setDate: (value: string) => void; changeDate: (amount: number) => void; students: Student[]; query: string; setQuery: (value: string) => void; dayRecord: Record<number, boolean>; presentCount: number; absentStudents: Student[]; toggleAttendance: (id: number) => void; markAllPresent: () => void; setPage: (page: Page) => void }) {
  return <>
    <div className="page-heading"><div><p className="eyebrow">DAILY ATTENDANCE</p><h1>Good morning, coordinator</h1><p className="muted">Keep your class record up to date in a few taps.</p></div><button className="primary-button" onClick={markAllPresent}><Check size={17} />Mark all present</button></div>
    <div className="date-row"><button className="date-arrow" onClick={() => changeDate(-1)}><ChevronLeft size={18} /></button><div className="date-picker"><CalendarDays size={17} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /><span>{formatDate(date)}</span></div><button className="date-arrow" onClick={() => changeDate(1)}><ChevronRight size={18} /></button><button className="today-button" onClick={() => setDate(todayKey())}>Today</button></div>
    <section className="summary-grid"><StatCard label="Present" value={presentCount} total={students.length} tone="green" icon={<Check size={18} />} /><StatCard label="Absent" value={absentStudents.length} total={students.length} tone="red" icon={<X size={18} />} /><StatCard label="Attendance rate" value={`${students.length ? Math.round((presentCount / students.length) * 100) : 0}%`} tone="blue" icon={<BarChart3 size={18} />} /></section>
    <div className="content-grid"><section className="panel attendance-panel"><div className="panel-header"><div><h2>Class roster</h2><p>{students.length} students · Tap a row to mark absent</p></div><div className="header-actions"><div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search roster" /></div><button className="filter-button"><SlidersHorizontal size={17} /><span>Filter</span></button></div></div><div className="roster-head"><span>STUDENT</span><span>STATUS</span></div><div className="roster-list">{students.map((student) => <StudentRow key={student.id} student={student} present={dayRecord[student.id] !== false} onToggle={() => toggleAttendance(student.id)} />)}</div></section><aside className="right-column"><section className="panel absentee-panel"><div className="panel-header compact"><div><h2>Absent today</h2><p>{absentStudents.length ? `${absentStudents.length} students need follow-up` : 'Everyone is present today'}</p></div><span className="count-badge red">{absentStudents.length}</span></div>{absentStudents.length ? <div className="absentee-list">{absentStudents.map((student) => <div className="absentee" key={student.id}><div className="student-avatar">{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div><strong>{student.name}</strong><span>Roll no. {String(student.id).padStart(2, '0')}</span></div><span className="absent-label">Absent</span></div>)}</div> : <div className="empty-state"><div className="empty-icon"><Check size={20} /></div><strong>Perfect attendance</strong><span>No absences recorded for this day.</span></div>}<div className="panel-footnote"><CalendarDays size={14} />{shortDate(date)}</div></section><section className="tip-card"><div className="tip-icon"><Sparkles size={18} /></div><div><strong>Quick tip</strong><p>Use the search box to find a student instantly.</p></div></section><button className="text-button" onClick={() => setPage('history')}>View attendance history <ChevronRight size={16} /></button></aside></div>
  </>;
}

function StatCard({ label, value, total, tone, icon }: { label: string; value: string | number; total?: number; tone: string; icon: React.ReactNode }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}{total !== undefined && <small> / {total}</small>}</strong></div>{tone === 'green' && <div className="mini-chart green-chart"><i /><i /><i /><i /><i /></div>}{tone === 'red' && <div className="mini-chart red-chart"><i /><i /><i /><i /><i /></div>}{tone === 'blue' && <div className="rate-ring" style={{ '--rate': '82%' } as React.CSSProperties}><span /></div>}</div>; }
function StudentRow({ student, present, onToggle }: { student: Student; present: boolean; onToggle: () => void }) { return <button className="student-row" onClick={onToggle}><div className="student-number">{String(student.id).padStart(2, '0')}</div><div className="student-avatar large">{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div><div className="student-info"><strong>{student.name}</strong><span>ECE 1st Year</span></div><div className={`status-pill ${present ? 'present' : 'absent'}`}>{present ? <Check size={14} /> : <X size={14} />}{present ? 'Present' : 'Absent'}</div><div className={`toggle ${present ? 'on' : ''}`}><span /></div></button>; }

function HistoryView({ history, attendance, students, setDate }: { history: string[]; attendance: Attendance; students: Student[]; setDate: (date: string) => void }) { return <><div className="page-heading"><div><p className="eyebrow">RECORDS</p><h1>Attendance history</h1><p className="muted">Review previous attendance by date.</p></div></div><section className="panel history-panel"><div className="panel-header"><div><h2>Daily records</h2><p>{history.length} saved attendance {history.length === 1 ? 'record' : 'records'}</p></div><Archive size={20} className="panel-icon" /></div>{history.length ? <div className="history-list">{history.map((day) => { const absent = students.filter((student) => attendance[day]?.[student.id] === false).length; return <button className="history-row" key={day} onClick={() => setDate(day)}><div className="history-date"><span>{new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(new Date(`${day}T00:00:00`))}</span><strong>{new Date(`${day}T00:00:00`).getDate()}</strong></div><div><strong>{formatDate(day)}</strong><span>ECE 1st Year</span></div><div className="history-metrics"><span className="metric-present"><Check size={14} />{students.length - absent} present</span><span className="metric-absent"><X size={14} />{absent} absent</span></div><ChevronRight size={17} /></button>; })}</div> : <div className="big-empty"><div className="empty-icon"><CalendarDays size={21} /></div><h3>No history yet</h3><p>Complete today's attendance to see records here.</p></div>}</section></>; }
function StudentsView({ students, query, setQuery, setShowAdd, renameStudent }: { students: Student[]; query: string; setQuery: (value: string) => void; setShowAdd: (value: boolean) => void; renameStudent: (id: number, name: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const startEditing = () => {
    setDrafts(Object.fromEntries(students.map((student) => [student.id, student.name])));
    setIsEditing(true);
  };
  const cancelEditing = () => { setIsEditing(false); setDrafts({}); };
  const saveAll = () => {
    Object.entries(drafts).forEach(([id, name]) => { const original = students.find((s) => s.id === Number(id)); if (original && name.trim() && name.trim().toUpperCase() !== original.name) renameStudent(Number(id), name); });
    setIsEditing(false); setDrafts({});
  };
  const updateDraft = (id: number, value: string) => setDrafts((current) => ({ ...current, [id]: value }));

  return <>
    <div className="page-heading"><div><p className="eyebrow">CLASS DIRECTORY</p><h1>Students</h1><p className="muted">Your ECE 1st Year roster, all in one place.</p></div>{isEditing ? <div className="edit-actions"><button className="secondary-button" onClick={cancelEditing}><X size={16} />Cancel</button><button className="primary-button" onClick={saveAll}><Check size={16} />Save changes</button></div> : <button className="primary-button" onClick={() => setShowAdd(true)}><Plus size={17} />Add student</button>}</div>
    <section className="panel students-panel"><div className="panel-header"><div><h2>Class roster</h2><p>{students.length} students enrolled{isEditing ? ' · Editing names' : ''}</p></div><div className="header-actions">{isEditing ? <button className="edit-toggle active" onClick={saveAll}><Check size={15} />Save</button> : <button className="edit-toggle" onClick={startEditing}><Pencil size={15} />Edit</button>}<div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search students" /></div></div></div><div className="student-directory">{students.map((student) => <div className="directory-row" key={student.id}><span className="directory-number">{String(student.id).padStart(2, '0')}</span><div className="student-avatar large">{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>{isEditing ? <input className="name-edit-input" value={drafts[student.id] ?? student.name} onChange={(event) => updateDraft(student.id, event.target.value)} onKeyDown={(event) => event.key === 'Enter' && saveAll()} placeholder="Student name" /> : <div className="student-info"><strong>{student.name}</strong><span>ECE 1st Year</span></div>}{isEditing ? <span className="editing-pill">Editing</span> : <span className="enrolled-pill">Enrolled</span>}</div>)}</div>{isEditing && <div className="edit-footer"><span className="muted">Tap Save changes to confirm all edits</span><button className="primary-button" onClick={saveAll}><Check size={16} />Save changes</button></div>}</section>
  </>;
}
function SettingsView({ exportBackup }: { exportBackup: () => void }) { return <><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="muted">Keep your records safe and your workspace tidy.</p></div></div><section className="settings-grid"><div className="panel setting-card"><div className="setting-icon blue"><Download size={19} /></div><div><h2>Export a backup</h2><p>Download your student list and attendance history as a safe copy.</p></div><button className="secondary-button" onClick={exportBackup}><Download size={16} />Export JSON</button></div><div className="panel setting-card"><div className="setting-icon green"><FileUp size={19} /></div><div><h2>Data protection</h2><p>Your changes are saved automatically on this device after every tap.</p></div><span className="safe-label"><Check size={15} />Protected</span></div><div className="panel setting-card"><div className="setting-icon orange"><UserRound size={19} /></div><div><h2>Class details</h2><p>ECE 1st Year · 60 student seats · Single roster</p></div><button className="secondary-button"><Settings size={16} />Manage</button></div></section></>; }

export default App;
