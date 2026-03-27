import { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TaskCard } from './components/TaskCard';
import { FocusTimer } from './components/FocusTimer';
import { BrainDump } from './components/BrainDump';
import { TaskModal } from './components/TaskModal';
import { Task, TaskPriority, TaskStatus, FocusSession, UserProfile } from './types';
import { 
  Plus, 
  Filter, 
  SortAsc, 
  Sparkles, 
  BrainCircuit, 
  User as UserIcon, 
  Shield, 
  Bell, 
  Moon, 
  LogIn, 
  LogOut,
  Loader2,
  AlertCircle,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ExtractedTask } from './services/gemini';
import { 
  auth, 
  db, 
  signInWithGoogle, 
  logout, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  orderBy, 
  doc, 
  setDoc, 
  getDoc,
  updateDoc, 
  deleteDoc, 
  handleFirestoreError, 
  OperationType,
  testFirestoreConnection
} from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

// Error Boundary Component
const ErrorBoundary = ({ error, onRetry }: { error: string, onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-50">
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center border border-red-100">
      <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
      <p className="text-gray-500 text-sm mb-6 leading-relaxed">
        We encountered an error while connecting to the database. This might be due to security rules or network issues.
      </p>
      <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left overflow-auto max-h-32">
        <code className="text-xs text-red-600 break-all">{error}</code>
      </div>
      <button 
        onClick={onRetry}
        className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
      >
        Try Again
      </button>
    </div>
  </div>
);

// Login Component
const Login = ({ onLogin }: { onLogin: () => void }) => (
  <div className="split-layout bg-zinc-50 dark:bg-zinc-950">
    {/* Left Section: Branding & Social Proof */}
    <div className="hidden lg:flex flex-col justify-between p-16 bg-zinc-900 dark:bg-zinc-900 text-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2 bg-indigo-500 rounded-xl">
            <BrainCircuit className="w-8 h-8 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">FocusFlow AI</span>
        </div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-7xl font-extrabold tracking-tighter leading-[0.9] mb-8">
            MASTER YOUR <br />
            <span className="text-indigo-400">ATTENTION.</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-md leading-relaxed">
            Join a global community of high-performers who use FocusFlow to reclaim their time and achieve deep work every single day.
          </p>
        </motion.div>
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-8 mb-8">
          <div>
            <div className="text-4xl font-bold mb-1 tracking-tight">1M+</div>
            <div className="text-sm text-zinc-500 uppercase font-bold tracking-widest">Global Users</div>
          </div>
          <div className="w-px h-12 bg-zinc-800" />
          <div>
            <div className="text-4xl font-bold mb-1 tracking-tight">99.9%</div>
            <div className="text-sm text-zinc-500 uppercase font-bold tracking-widest">Focus Uptime</div>
          </div>
        </div>
        
        <div className="flex -space-x-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <img 
              key={i}
              src={`https://i.pravatar.cc/100?u=${i}`} 
              className="w-12 h-12 rounded-full border-4 border-zinc-900" 
              alt="User"
              referrerPolicy="no-referrer"
            />
          ))}
          <div className="w-12 h-12 rounded-full border-4 border-zinc-900 bg-zinc-800 flex items-center justify-center text-xs font-bold">
            +1M
          </div>
        </div>
      </div>
    </div>

    {/* Right Section: Login Action */}
    <div className="flex flex-col items-center justify-center p-8 lg:p-24 relative">
      <div className="lg:hidden absolute top-8 left-8 flex items-center gap-2">
        <BrainCircuit className="w-6 h-6 text-indigo-600" />
        <span className="font-bold text-zinc-900 dark:text-white">FocusFlow AI</span>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">Get Started</h2>
          <p className="text-zinc-500 dark:text-zinc-400">Welcome back! Please sign in to continue your focus journey.</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={onLogin}
            className="w-full flex items-center justify-center gap-4 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-zinc-200 dark:shadow-none"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
            Continue with Google
          </button>
          
          <button className="w-full py-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-bold rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
            Continue with Email
          </button>
        </div>

        <div className="mt-12 pt-12 border-t border-zinc-100 dark:border-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            "FocusFlow has completely changed how I work. I'm getting twice as much done in half the time."
          </p>
          <div className="mt-4 flex items-center gap-3">
            <img src="https://i.pravatar.cc/100?u=9" className="w-8 h-8 rounded-full" alt="Testimonial" referrerPolicy="no-referrer" />
            <div>
              <div className="text-sm font-bold text-zinc-900 dark:text-white">Sarah Jenkins</div>
              <div className="text-xs text-zinc-500">Product Designer at Meta</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      if (currentUser) {
        testFirestoreConnection();
        // Initialize user profile if it doesn't exist
        const userRef = doc(db, 'users', currentUser.uid);
        getDoc(userRef).then(docSnap => {
          if (!docSnap.exists()) {
            const profile: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || '',
              photoURL: currentUser.photoURL || '',
              dailyGoalMinutes: 120,
              onboardingCompleted: true,
            };
            setDoc(userRef, profile).catch(err => handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`));
          }
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time Tasks
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const q = query(
      collection(db, 'tasks'), 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => doc.data() as Task);
      setTasks(taskList);
    }, (err) => {
      setError(err.message);
      handleFirestoreError(err, OperationType.LIST, 'tasks');
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  // Real-time Sessions
  useEffect(() => {
    if (!user || !isAuthReady) return;

    const q = query(
      collection(db, 'sessions'), 
      where('userId', '==', user.uid),
      orderBy('startTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessionList = snapshot.docs.map(doc => doc.data() as FocusSession);
      setSessions(sessionList);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'sessions');
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    try {
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, { 
        status, 
        completedAt: status === TaskStatus.DONE ? new Date().toISOString() : null 
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tasks/${id}`);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `tasks/${id}`);
    }
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (!user) return;
    
    try {
      if (editingTask) {
        const taskRef = doc(db, 'tasks', editingTask.id);
        await updateDoc(taskRef, taskData);
      } else {
        const taskId = `task-${Date.now()}`;
        const newTask: Task = {
          id: taskId,
          title: taskData.title!,
          description: taskData.description || '',
          priority: taskData.priority || TaskPriority.MEDIUM,
          status: TaskStatus.TODO,
          createdAt: new Date().toISOString(),
          tags: taskData.tags || [],
          userId: user.uid,
        };
        await setDoc(doc(db, 'tasks', taskId), newTask);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'tasks');
    }
    setEditingTask(undefined);
  };

  const handleTasksExtracted = async (extractedTasks: ExtractedTask[]) => {
    if (!user) return;
    
    try {
      for (const [i, et] of extractedTasks.entries()) {
        const taskId = `ai-${Date.now()}-${i}`;
        const newTask: Task = {
          id: taskId,
          title: et.title,
          description: et.description,
          priority: et.priority,
          status: TaskStatus.TODO,
          createdAt: new Date().toISOString(),
          tags: et.tags,
          estimatedTime: et.estimatedTime,
          userId: user.uid,
        };
        await setDoc(doc(db, 'tasks', taskId), newTask);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'tasks');
    }
  };

  const handleSessionComplete = async (duration: number) => {
    if (!user) return;
    
    try {
      const sessionId = `s-${Date.now()}`;
      const newSession: FocusSession = {
        id: sessionId,
        startTime: new Date(Date.now() - duration * 60000).toISOString(),
        duration,
        userId: user.uid,
      };
      await setDoc(doc(db, 'sessions', sessionId), newSession);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'sessions');
    }
  };

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return <ErrorBoundary error={error} onRetry={() => window.location.reload()} />;
  }

  if (!user) {
    return <Login onLogin={signInWithGoogle} />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={logout}>
      <AnimatePresence mode="wait">
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">Welcome back, {user.displayName?.split(' ')[0]}</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-1">You have {tasks.filter(t => t.status !== TaskStatus.DONE).length} tasks pending today.</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all shadow-sm">
                  <Filter className="w-4 h-4" />
                  Filter
                </button>
                <button 
                  onClick={() => setIsTaskModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  <Plus className="w-4 h-4" />
                  New Task
                </button>
              </div>
            </div>

            <Dashboard tasks={tasks} sessions={sessions} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Priority Tasks</h2>
                  <button 
                    onClick={() => setActiveTab('tasks')}
                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-4">
                  {tasks.filter(t => t.status !== TaskStatus.DONE).slice(0, 3).map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                      onClick={(t) => {
                        setEditingTask(t);
                        setIsTaskModalOpen(true);
                      }}
                    />
                  ))}
                  {tasks.filter(t => t.status !== TaskStatus.DONE).length === 0 && (
                    <div className="text-center py-12 glass rounded-3xl border-dashed">
                      <p className="text-zinc-400 dark:text-zinc-500 text-sm">No pending tasks. Time to relax or plan ahead!</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <BrainDump onTasksExtracted={handleTasksExtracted} />
                
                <div className="bg-indigo-900 dark:bg-indigo-950 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl">
                  <div className="relative z-10">
                    <div className="p-3 bg-white/10 w-fit rounded-2xl mb-6">
                      <Sparkles className="w-6 h-6 text-indigo-200" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">AI Insights</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed mb-6">
                      You're most productive between 9 AM and 11 AM. Try scheduling your "Deep Work" sessions then for maximum impact.
                    </p>
                    <button className="text-xs font-bold uppercase tracking-widest text-indigo-300 hover:text-white transition-colors">
                      View Full Analysis
                    </button>
                  </div>
                  <div className="absolute -right-4 -bottom-4 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'tasks' && (
          <motion.div
            key="tasks"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">All Tasks</h1>
              <div className="flex items-center gap-3">
                <button className="p-2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg">
                  <SortAsc className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsTaskModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                >
                  <Plus className="w-4 h-4" />
                  Add Task
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteTask}
                  onClick={(t) => {
                    setEditingTask(t);
                    setIsTaskModalOpen(true);
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'focus' && (
          <motion.div
            key="focus"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-[60vh] space-y-12"
          >
            <div className="text-center max-w-md">
              <h1 className="text-4xl font-bold text-zinc-900 dark:text-white mb-3">Pomodoro Session</h1>
              <p className="text-zinc-500 dark:text-zinc-400">Eliminate distractions and focus on your most important task for 25 minutes.</p>
            </div>
            
            <FocusTimer onSessionComplete={handleSessionComplete} />

            <div className="w-full max-w-md glass rounded-[2rem] p-8">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-3">
                <BrainCircuit className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Current Focus Task
              </h3>
              {tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length > 0 ? (
                <TaskCard task={tasks.find(t => t.status === TaskStatus.IN_PROGRESS)!} />
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-2xl">
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">No active task. Start one to focus.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Deep Analytics</h1>
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl">
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Value Created: ${Math.round((sessions.reduce((acc, s) => acc + s.duration, 0) / 60) * 50)}</span>
              </div>
            </div>
            
            <Dashboard tasks={tasks} sessions={sessions} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass p-8 rounded-[2rem]">
                <h3 className="text-lg font-bold mb-6">Focus Distribution</h3>
                <div className="space-y-4">
                  {['Work', 'Personal', 'Learning', 'Health'].map((tag) => (
                    <div key={tag} className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>{tag}</span>
                        <span>{Math.floor(Math.random() * 100)}%</span>
                      </div>
                      <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.floor(Math.random() * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="glass p-8 rounded-[2rem]">
                <h3 className="text-lg font-bold mb-6">Peak Performance</h3>
                <div className="flex flex-col items-center justify-center h-48">
                  <div className="text-5xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">9:42 AM</div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Your average peak focus time</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto space-y-8"
          >
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Account Settings</h1>
            
            <div className="space-y-6">
              <div className="glass rounded-[2rem] p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                      <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-zinc-900 dark:text-white">Profile Information</p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{user.email}</p>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline">Edit</button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-zinc-900 dark:text-white">Security & Privacy</p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">Two-factor authentication enabled</p>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline">Manage</button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-2xl">
                      <Bell className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-zinc-900 dark:text-white">Notifications</p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">Daily focus reminders active</p>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline">Configure</button>
                </div>
              </div>

              <div className="glass rounded-[2rem] p-8 flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-2xl">
                    <LogOut className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-base font-bold text-zinc-900 dark:text-white">Sign Out</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Log out of your current session</p>
                  </div>
                </div>
                <button 
                  onClick={logout}
                  className="px-6 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm font-bold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  Logout
                </button>
              </div>

              <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-[2rem] p-8 flex items-center justify-between">
                <div>
                  <p className="text-base font-bold text-rose-900 dark:text-rose-400">Danger Zone</p>
                  <p className="text-sm text-rose-600 dark:text-rose-500/80">Permanently delete your account and all data</p>
                </div>
                <button className="px-6 py-3 bg-rose-600 text-white text-sm font-bold rounded-xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 dark:shadow-none">
                  Delete Account
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(undefined);
        }} 
        onSave={handleSaveTask}
        initialTask={editingTask}
      />
    </Layout>
  );
}
