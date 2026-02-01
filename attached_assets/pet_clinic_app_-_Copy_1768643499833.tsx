// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Search, Bell, User, Calendar, FileText, MessageSquare, BarChart3, Settings, LogOut, Plus, X, Upload, Download, Trash2, Edit, Save, ChevronDown, Menu, Home, Users, PawPrint } from 'lucide-react';

// ============================================================================
// ZUSTAND STORES (State Management)
// ============================================================================

// Simple store implementation (Zustand-like pattern)
const createStore = (initialState) => {
  let state = initialState;
  const listeners = new Set();
  
  return {
    getState: () => state,
    setState: (newState) => {
      state = typeof newState === 'function' ? newState(state) : { ...state, ...newState };
      listeners.forEach(listener => listener(state));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
};

const useStore = (store) => {
  const [state, setState] = useState(store.getState());
  
  useEffect(() => {
    return store.subscribe(setState);
  }, [store]);
  
  return [state, store.setState];
};

// Auth Store
const authStore = createStore({
  user: null,
  token: null,
  isAuthenticated: false
});

// UI Store
const uiStore = createStore({
  sidebarOpen: true,
  currentPage: 'dashboard',
  notifications: []
});

// Data Cache Store
const dataStore = createStore({
  pets: [],
  appointments: [],
  reports: null
});

// ============================================================================
// API SERVICE LAYER
// ============================================================================

const API_BASE_URL = 'https://api.petclinic.example.com/v1';

const api = {
  // Auth endpoints
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  },
  
  // Pets endpoints
  getPets: async (search = '', page = 1, limit = 20) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/pets/list?search=${search}&page=${page}&limit=${limit}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.json();
  },
  
  getPetDetails: async (petId) => {
    const token = authStore.getState().token;
    const response = await fetch(`${API_BASE_URL}/pets/${petId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },
  
  // Calendar endpoints
  getAppointments: async (start, end) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/calendar/appointments?start=${start}&end=${end}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.json();
  },
  
  // Reports endpoints
  getCustomerInteractions: async (from, to) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/reports/customer-interactions?from=${from}&to=${to}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.json();
  },
  
  // Conversations endpoints
  getAllConversations: async (filters = {}) => {
    const token = authStore.getState().token;
    const params = new URLSearchParams(filters);
    const response = await fetch(
      `${API_BASE_URL}/conversations/list?${params}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.json();
  },
  
  getConversationById: async (conversationId) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/conversations/${conversationId}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    return response.json();
  },
  
  updateConversationNotes: async (conversationId, notes) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/conversations/${conversationId}/notes`,
      {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      }
    );
    return response.json();
  },
  
  tagConversation: async (conversationId, tags) => {
    const token = authStore.getState().token;
    const response = await fetch(
      `${API_BASE_URL}/conversations/${conversationId}/tags`,
      {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ tags })
      }
    );
    return response.json();
  },
  
  // AI Chat endpoint
  sendMessage: async (message, petId = null) => {
    const token = authStore.getState().token;
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message, petId })
    });
    return response.json();
  }
};

// ============================================================================
// MOCK DATA (for demonstration)
// ============================================================================

const mockPets = [
  { id: '1', number: 'PET001', name: 'Max', species: 'Dog', breed: 'Golden Retriever', owner: 'John Smith', lastVisit: '2026-01-10' },
  { id: '2', number: 'PET002', name: 'Luna', species: 'Cat', breed: 'Persian', owner: 'Sarah Johnson', lastVisit: '2026-01-09' },
  { id: '3', number: 'PET003', name: 'Charlie', species: 'Dog', breed: 'Beagle', owner: 'Mike Davis', lastVisit: '2026-01-08' }
];

const mockReportsData = {
  totalContacts: 150,
  aiResponses: 145,
  scheduledAppointments: 45,
  hotLeads: 25,
  warmLeads: 35,
  coldLeads: 40,
  returningCustomers: 30,
  newCustomers: 70,
  lostLeads: 20,
  conversionRate: 30,
  avgResponseTime: 2.5,
  monthlyTrends: [
    { month: 'Aug', contacts: 120, conversions: 35 },
    { month: 'Sep', contacts: 135, conversions: 40 },
    { month: 'Oct', contacts: 140, conversions: 38 },
    { month: 'Nov', contacts: 145, conversions: 42 },
    { month: 'Dec', contacts: 150, conversions: 45 }
  ]
};

const mockConversations = [
  {
    id: 'conv_001',
    customerName: 'Sarah Johnson',
    petName: 'Luna',
    status: 'completed',
    category: 'hot_lead',
    startTime: '2026-01-12 09:30 AM',
    duration: '5 min',
    messageCount: 12,
    tags: ['appointment_booked', 'vaccination'],
    sentiment: 'positive',
    lastMessage: 'Thank you! See you on Thursday.',
    notes: '',
    messages: [
      { role: 'customer', content: 'Hi, I need to book a vaccination for my cat Luna', timestamp: '09:30 AM' },
      { role: 'ai', content: 'Hello! I\'d be happy to help you book a vaccination appointment for Luna. What type of vaccination does Luna need?', timestamp: '09:30 AM' },
      { role: 'customer', content: 'Annual rabies vaccine', timestamp: '09:31 AM' },
      { role: 'ai', content: 'Great! I have availability this Thursday at 2 PM or Friday at 10 AM. Which works better for you?', timestamp: '09:31 AM' },
      { role: 'customer', content: 'Thursday at 2 PM works perfectly', timestamp: '09:32 AM' },
      { role: 'ai', content: 'Perfect! I\'ve booked Luna for a rabies vaccination on Thursday, January 16th at 2:00 PM. You\'ll receive a confirmation email shortly.', timestamp: '09:32 AM' },
      { role: 'customer', content: 'Thank you! See you on Thursday.', timestamp: '09:33 AM' }
    ]
  },
  {
    id: 'conv_002',
    customerName: 'Mike Davis',
    petName: 'Charlie',
    status: 'in_progress',
    category: 'warm_lead',
    startTime: '2026-01-12 10:15 AM',
    duration: '3 min',
    messageCount: 8,
    tags: ['inquiry', 'pricing'],
    sentiment: 'neutral',
    lastMessage: 'Let me think about it and get back to you.',
    notes: '',
    messages: [
      { role: 'customer', content: 'How much does a dental cleaning cost?', timestamp: '10:15 AM' },
      { role: 'ai', content: 'Our dental cleaning services range from $200-$400 depending on the complexity. This includes anesthesia, scaling, polishing, and a post-procedure checkup. Would you like to schedule a consultation?', timestamp: '10:15 AM' },
      { role: 'customer', content: 'That\'s a bit more than I expected', timestamp: '10:16 AM' },
      { role: 'ai', content: 'I understand. Dental health is very important for pets. We also offer payment plans if that would help. Would you like to hear more about our financing options?', timestamp: '10:16 AM' },
      { role: 'customer', content: 'Let me think about it and get back to you.', timestamp: '10:17 AM' }
    ]
  },
  {
    id: 'conv_003',
    customerName: 'Emily Brown',
    petName: 'Max',
    status: 'completed',
    category: 'cold_lead',
    startTime: '2026-01-11 02:30 PM',
    duration: '2 min',
    messageCount: 4,
    tags: ['general_inquiry'],
    sentiment: 'neutral',
    lastMessage: 'Okay, thanks for the info.',
    notes: '',
    messages: [
      { role: 'customer', content: 'What are your hours?', timestamp: '02:30 PM' },
      { role: 'ai', content: 'We\'re open Monday-Friday 8 AM - 6 PM, and Saturday 9 AM - 3 PM. We\'re closed on Sundays. Is there anything specific you\'d like to schedule?', timestamp: '02:30 PM' },
      { role: 'customer', content: 'Okay, thanks for the info.', timestamp: '02:31 PM' }
    ]
  },
  {
    id: 'conv_004',
    customerName: 'John Smith',
    petName: 'Buddy',
    status: 'completed',
    category: 'hot_lead',
    startTime: '2026-01-11 11:00 AM',
    duration: '7 min',
    messageCount: 15,
    tags: ['emergency', 'appointment_booked'],
    sentiment: 'urgent',
    lastMessage: 'We\'ll be there in 20 minutes!',
    notes: 'Emergency case - limping dog',
    messages: [
      { role: 'customer', content: 'My dog is limping badly and won\'t put weight on his back leg', timestamp: '11:00 AM' },
      { role: 'ai', content: 'I\'m sorry to hear Buddy is having trouble. This could be serious. Can you bring him in right away? We have an emergency slot available in the next 30 minutes.', timestamp: '11:00 AM' },
      { role: 'customer', content: 'Yes! We can come now', timestamp: '11:01 AM' },
      { role: 'ai', content: 'Perfect. I\'ve reserved an emergency appointment for Buddy at 11:30 AM. Please bring him in carefully and try to keep him calm. Dr. Smith will be ready to see you.', timestamp: '11:01 AM' },
      { role: 'customer', content: 'We\'ll be there in 20 minutes!', timestamp: '11:02 AM' }
    ]
  }
];

// ============================================================================
// UI COMPONENTS
// ============================================================================

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon }) => {
  const baseStyles = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent hover:bg-gray-100'
  };
  
  return (
    <button onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

const Card = ({ children, className = '', title }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${className}`}>
    {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
    {children}
  </div>
);

const StatCard = ({ title, value, icon: Icon, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colors[color]}`}>
          <Icon size={24} />
        </div>
      </div>
    </Card>
  );
};

const PieChart = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;
  
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  
  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-center">{title}</h4>
      <div className="flex flex-col md:flex-row items-center gap-6">
        <svg viewBox="0 0 200 200" className="w-48 h-48">
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100;
            const angle = (percentage / 100) * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            
            const x1 = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
            const y1 = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);
            const x2 = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
            const y2 = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);
            
            const largeArc = angle > 180 ? 1 : 0;
            const path = `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`;
            
            currentAngle = endAngle;
            
            return (
              <path
                key={index}
                d={path}
                fill={colors[index % colors.length]}
                stroke="white"
                strokeWidth="2"
              />
            );
          })}
        </svg>
        
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: colors[index % colors.length] }} />
              <span className="text-sm">{item.label}: <strong>{item.value}</strong> ({((item.value / total) * 100).toFixed(1)}%)</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const BarChart = ({ data, title, xKey, yKey }) => {
  const maxValue = Math.max(...data.map(item => item[yKey]));
  
  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-center">{title}</h4>
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-24 text-sm text-gray-600">{item[xKey]}</div>
            <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                style={{ width: `${(item[yKey] / maxValue) * 100}%` }}
              >
                <span className="text-white text-xs font-semibold">{item[yKey]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const LineChart = ({ data, title, xKey, yKey }) => {
  const maxValue = Math.max(...data.map(item => item[yKey]));
  const width = 400;
  const height = 200;
  const padding = 30;
  
  const points = data.map((item, index) => {
    const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((item[yKey] / maxValue) * (height - 2 * padding));
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-center">{title}</h4>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-md mx-auto">
        <polyline
          points={points}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((item, index) => {
          const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
          const y = height - padding - ((item[yKey] / maxValue) * (height - 2 * padding));
          return (
            <g key={index}>
              <circle cx={x} cy={y} r="5" fill="#3b82f6" />
              <text x={x} y={height - 10} textAnchor="middle" className="text-xs fill-gray-600">
                {item[xKey]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ============================================================================
// PAGE COMPONENTS
// ============================================================================

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      authStore.setState({
        user: { name: 'Dr. Smith', email, role: 'doctor' },
        token: 'mock-jwt-token',
        isAuthenticated: true
      });
      onLogin();
      setLoading(false);
    }, 1000);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full mb-4">
            <PawPrint size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Pet Clinic AI Assistant</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="doctor@clinic.com"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>
          
          <Button variant="primary" className="w-full justify-center" onClick={handleSubmit}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
          
          <div className="text-center">
            <a href="#" className="text-sm text-blue-600 hover:underline">Forgot password?</a>
          </div>
        </form>
      </Card>
    </div>
  );
};

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Pets" value="156" icon={PawPrint} color="blue" />
        <StatCard title="Today's Appointments" value="8" icon={Calendar} color="green" />
        <StatCard title="Open Reminders" value="12" icon={Bell} color="orange" />
        <StatCard title="Active Patients" value="89" icon={Users} color="purple" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Today's Appointments">
          <div className="space-y-3">
            {[
              { time: '09:00 AM', pet: 'Max', owner: 'John Smith', type: 'Checkup' },
              { time: '10:30 AM', pet: 'Luna', owner: 'Sarah Johnson', type: 'Vaccination' },
              { time: '02:00 PM', pet: 'Charlie', owner: 'Mike Davis', type: 'Surgery' }
            ].map((apt, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">{apt.pet} - {apt.owner}</p>
                  <p className="text-sm text-gray-600">{apt.type}</p>
                </div>
                <div className="text-sm font-medium text-blue-600">{apt.time}</div>
              </div>
            ))}
          </div>
        </Card>
        
        <Card title="Customer Interaction Overview">
          <PieChart 
            title="Lead Categories"
            data={[
              { label: 'Hot Leads', value: 25 },
              { label: 'Warm Leads', value: 35 },
              { label: 'Cold Leads', value: 40 },
              { label: 'Lost Leads', value: 20 }
            ]}
          />
        </Card>
      </div>
      
      <Card title="Quick Actions">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button variant="primary" icon={Plus}>New Appointment</Button>
          <Button variant="secondary" icon={MessageSquare}>AI Assistant</Button>
          <Button variant="secondary" icon={FileText}>View Reports</Button>
        </div>
      </Card>
    </div>
  );
};

const PatientsPage = ({ onSelectPet }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pets] = useState(mockPets);
  
  const filteredPets = pets.filter(pet => 
    pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pet.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pet.number.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Patients</h1>
        <Button variant="primary" icon={Plus}>Add New Pet</Button>
      </div>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by name, owner, or pet number..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPets.map(pet => (
          <Card key={pet.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onSelectPet(pet)}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-lg font-semibold">{pet.name}</h3>
                <p className="text-sm text-gray-600">{pet.species} - {pet.breed}</p>
              </div>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                {pet.number}
              </span>
            </div>
            <div className="space-y-1 text-sm">
              <p><strong>Owner:</strong> {pet.owner}</p>
              <p><strong>Last Visit:</strong> {pet.lastVisit}</p>
            </div>
            <Button variant="ghost" className="w-full mt-3 justify-center" onClick={() => onSelectPet(pet)}>
              View Details
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

const PetDetailPage = ({ pet, onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'history', label: 'Checkup History', icon: FileText },
    { id: 'notes', label: 'Notes & Prescriptions', icon: Edit },
    { id: 'files', label: 'Medical Files', icon: Upload },
    { id: 'chat', label: 'Chat History', icon: MessageSquare },
    { id: 'reminders', label: 'Reminders', icon: Bell }
  ];
  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{pet.name}</h1>
          <p className="text-gray-600">{pet.species} - {pet.breed}</p>
        </div>
        <span className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg">
          {pet.number}
        </span>
      </div>
      
      <div className="border-b border-gray-200">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      
      <div>
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Owner Details">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Owner Name</label>
                  <p className="text-lg">{pet.owner}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Contact</label>
                  <p className="text-lg">+1 (555) 123-4567</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-lg">owner@email.com</p>
                </div>
              </div>
            </Card>
            
            <Card title="Medical Alerts">
              <div className="space-y-2">
                <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded">
                  <p className="font-semibold text-red-800">Allergy: Penicillin</p>
                </div>
                <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                  <p className="font-semibold text-yellow-800">Chronic Condition: Arthritis</p>
                </div>
              </div>
            </Card>
          </div>
        )}
        
        {activeTab === 'history' && (
          <Card title="Checkup History">
            <div className="space-y-4">
              {[
                { date: '2026-01-10', symptoms: 'Limping, reduced appetite', diagnosis: 'Sprained paw', notes: 'Rest recommended for 2 weeks' },
                { date: '2025-12-15', symptoms: 'Routine checkup', diagnosis: 'Healthy', notes: 'All vitals normal' }
              ].map((visit, i) => (
                <div key={i} className="border-l-4 border-blue-500 pl-4 py-2">
                  <p className="text-sm font-semibold text-blue-600">{visit.date}</p>
                  <p className="font-semibold mt-2">{visit.diagnosis}</p>
                  <p className="text-sm text-gray-600">Symptoms: {visit.symptoms}</p>
                  <p className="text-sm mt-1">{visit.notes}</p>
                </div>
              ))}
              <Button variant="primary" icon={Plus}>Add New Checkup</Button>
            </div>
          </Card>
        )}
        
        {activeTab === 'files' && (
          <Card title="Medical Files">
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
                <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                <p className="text-gray-600">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">Prescriptions, X-rays, Lab Reports, PDFs</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'X-Ray-2026-01-10.jpg', date: '2026-01-10', type: 'X-Ray' },
                  { name: 'Lab-Results.pdf', date: '2025-12-15', type: 'Lab Report' }
                ].map((file, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                    <FileText className="text-blue-600" size={24} />
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{file.name}</p>
                      <p className="text-xs text-gray-600">{file.type} - {file.date}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-1 hover:bg-gray-100 rounded"><Download size={16} /></button>
                      <button className="p-1 hover:bg-gray-100 rounded"><Trash2 size={16} className="text-red-600" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

const ReportsPage = () => {
  const [reports] = useState(mockReportsData);
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Customer Interaction Reports</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Contacts" value={reports.totalContacts} icon={Users} color="blue" />
        <StatCard title="AI Responses" value={reports.aiResponses} icon={MessageSquare} color="green" />
        <StatCard title="Scheduled" value={reports.scheduledAppointments} icon={Calendar} color="purple" />
        <StatCard title="Conversion Rate" value={`${reports.conversionRate}%`} icon={BarChart3} color="orange" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <PieChart 
            title="Lead Distribution"
            data={[
              { label: 'Hot Leads', value: reports.hotLeads },
              { label: 'Warm Leads', value: reports.warmLeads },
              { label: 'Cold Leads', value: reports.coldLeads },
              { label: 'Lost Leads', value: reports.lostLeads }
            ]}
          />
        </Card>
        
        <Card>
          <BarChart 
            title="Customer Types"
            data={[
              { category: 'New Customers', count: reports.newCustomers },
              { category: 'Returning', count: reports.returningCustomers },
              { category: 'Scheduled', count: reports.scheduledAppointments },
              { category: 'Lost Leads', count: reports.lostLeads }
            ]}
            xKey="category"
            yKey="count"
          />
        </Card>
      </div>
      
      <Card>
        <LineChart 
          title="Monthly Contact Trends"
          data={reports.monthlyTrends}
          xKey="month"
          yKey="contacts"
        />
      </Card>
    </div>
  );
};

const ConversationsPage = ({ onSelectConversation }) => {
  const [conversations] = useState(mockConversations);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.petName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || conv.category === filter || conv.status === filter;
    return matchesSearch && matchesFilter;
  });
  
  const getCategoryBadge = (category) => {
    const styles = {
      hot_lead: 'bg-red-100 text-red-800',
      warm_lead: 'bg-orange-100 text-orange-800',
      cold_lead: 'bg-blue-100 text-blue-800',
      returning: 'bg-green-100 text-green-800'
    };
    const labels = {
      hot_lead: 'Hot Lead',
      warm_lead: 'Warm Lead',
      cold_lead: 'Cold Lead',
      returning: 'Returning'
    };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded ${styles[category] || 'bg-gray-100 text-gray-800'}`}>
        {labels[category] || category}
      </span>
    );
  };
  
  const getSentimentIcon = (sentiment) => {
    if (sentiment === 'positive') return '😊';
    if (sentiment === 'urgent') return '🚨';
    return '😐';
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Customer Conversations</h1>
        <div className="text-sm text-gray-600">
          Total: {conversations.length} conversations
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer or pet name..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Conversations</option>
          <option value="hot_lead">Hot Leads</option>
          <option value="warm_lead">Warm Leads</option>
          <option value="cold_lead">Cold Leads</option>
          <option value="completed">Completed</option>
          <option value="in_progress">In Progress</option>
        </select>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {filteredConversations.map(conv => (
          <Card 
            key={conv.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => onSelectConversation(conv)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">{conv.customerName}</h3>
                  {getCategoryBadge(conv.category)}
                  <span className="text-2xl">{getSentimentIcon(conv.sentiment)}</span>
                </div>
                <p className="text-sm text-gray-600">Pet: <strong>{conv.petName}</strong></p>
              </div>
              <div className="text-right text-sm text-gray-600">
                <p>{conv.startTime}</p>
                <p>{conv.duration}</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg mb-3">
              <p className="text-sm text-gray-700 italic">"{conv.lastMessage}"</p>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex gap-2 flex-wrap">
                {conv.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="text-gray-600">
                {conv.messageCount} messages
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ConversationDetailPage = ({ conversation, onBack }) => {
  const [notes, setNotes] = useState(conversation.notes);
  const [tags, setTags] = useState(conversation.tags);
  const [newTag, setNewTag] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);
  
  const handleSaveNotes = () => {
    // In production, call api.updateConversationNotes(conversation.id, notes)
    setEditingNotes(false);
  };
  
  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()];
      setTags(updatedTags);
      setNewTag('');
      // In production, call api.tagConversation(conversation.id, updatedTags)
    }
  };
  
  const handleRemoveTag = (tagToRemove) => {
    const updatedTags = tags.filter(tag => tag !== tagToRemove);
    setTags(updatedTags);
    // In production, call api.tagConversation(conversation.id, updatedTags)
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>← Back to Conversations</Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation Details */}
        <div className="lg:col-span-2">
          <Card title="Conversation Details">
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Customer</label>
                  <p className="text-lg font-semibold">{conversation.customerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Pet</label>
                  <p className="text-lg font-semibold">{conversation.petName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Time</label>
                  <p className="text-sm">{conversation.startTime}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Duration</label>
                  <p className="text-sm">{conversation.duration}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  <p className="text-sm">{conversation.category.replace('_', ' ').toUpperCase()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Sentiment</label>
                  <p className="text-sm">{conversation.sentiment.toUpperCase()}</p>
                </div>
              </div>
            </div>
            
            {/* Messages */}
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-4">Chat Messages</h4>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {conversation.messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'customer' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] ${msg.role === 'customer' ? 'order-2' : 'order-1'}`}>
                      <div className={`p-3 rounded-lg ${
                        msg.role === 'customer' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm">{msg.content}</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 px-1">
                        {msg.role === 'customer' ? 'Customer' : 'AI'} • {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
        
        {/* Sidebar - Notes & Tags */}
        <div className="space-y-6">
          <Card title="Training Notes">
            {editingNotes ? (
              <div className="space-y-3">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this conversation to improve AI training..."
                  className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <div className="flex gap-2">
                  <Button variant="primary" icon={Save} onClick={handleSaveNotes}>Save</Button>
                  <Button variant="secondary" onClick={() => setEditingNotes(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-700 mb-3 whitespace-pre-wrap">
                  {notes || 'No notes yet. Click Edit to add training notes.'}
                </p>
                <Button variant="secondary" icon={Edit} onClick={() => setEditingNotes(true)}>
                  Edit Notes
                </Button>
              </div>
            )}
          </Card>
          
          <Card title="Tags">
            <div className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                {tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2">
                    #{tag}
                    <button onClick={() => handleRemoveTag(tag)} className="hover:text-blue-600">
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="Add new tag..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <Button variant="primary" onClick={handleAddTag}>Add</Button>
              </div>
            </div>
          </Card>
          
          <Card title="Actions">
            <div className="space-y-2">
              <Button variant="secondary" className="w-full justify-center" icon={Download}>
                Export Conversation
              </Button>
              <Button variant="secondary" className="w-full justify-center" icon={FileText}>
                Generate Report
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AIChat = () => {
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: 'Hello! I am Anubis, your AI assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = { id: Date.now(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    // Simulate AI response
    setTimeout(() => {
      const aiMessage = { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: 'This is a simulated response. In production, this will connect to your n8n AI workflow.' 
      };
      setMessages(prev => [...prev, aiMessage]);
      setLoading(false);
    }, 1000);
  };
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">AI Assistant (Anubis)</h1>
      
      <Card className="h-[600px] flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 p-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-900'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 p-3 rounded-lg">
                <span className="animate-pulse">Thinking...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="border-t p-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <Button variant="primary" onClick={sendMessage}>Send</Button>
        </div>
      </Card>
    </div>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const App = () => {
  const [authState] = useStore(authStore);
  const [uiState, setUiState] = useStore(uiStore);
  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  
  if (!authState.isAuthenticated) {
    return <LoginPage onLogin={() => {}} />;
  }
  
  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'conversations', label: 'Conversations', icon: MessageSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'ai-chat', label: 'AI Assistant', icon: MessageSquare },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];
  
  const handleLogout = () => {
    authStore.setState({
      user: null,
      token: null,
      isAuthenticated: false
    });
  };
  
  const renderPage = () => {
    if (selectedConversation) {
      return <ConversationDetailPage conversation={selectedConversation} onBack={() => setSelectedConversation(null)} />;
    }
    
    if (selectedPet) {
      return <PetDetailPage pet={selectedPet} onBack={() => setSelectedPet(null)} />;
    }
    
    switch (uiState.currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'patients':
        return <PatientsPage onSelectPet={setSelectedPet} />;
      case 'conversations':
        return <ConversationsPage onSelectConversation={setSelectedConversation} />;
      case 'ai-chat':
        return <AIChat />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${uiState.sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-gray-200 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center">
            <PawPrint size={24} />
          </div>
          {uiState.sidebarOpen && <span className="font-bold text-lg">Pet Clinic</span>}
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navigation.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setUiState({ currentPage: item.id });
                setSelectedPet(null);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                uiState.currentPage === item.id
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <item.icon size={20} />
              {uiState.sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            {uiState.sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setUiState({ sidebarOpen: !uiState.sidebarOpen })}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search pets..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>
              
              <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                <Bell size={24} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{authState.user?.name}</p>
                  <p className="text-xs text-gray-600">Doctor</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;