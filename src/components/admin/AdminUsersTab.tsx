import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Shield,
  Search,
  Plus,
  Trash2,
  Check,
  CheckCircle2,
  XCircle,
  UserX,
  UserCheck,
  Download,
  Mail,
  Building,
  RefreshCw,
  Edit2,
  Eye,
  KeyRound,
  X,
  AlertTriangle,
  Tv,
  MapPin,
  Filter,
  RotateCcw,
  BadgeCheck,
  Phone,
  Radio,
  FileSpreadsheet,
  Upload,
  Camera,
} from 'lucide-react';
import { Channel } from '../../types';
import { INDIA_LOCATIONS, StateLocation } from '../../data/indiaLocations';

export interface AdminUserRecord {
  id: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: 'Çhannel Admin' | 'admin' | 'city_reporter' | 'user';
  status: 'active' | 'suspended';
  assignedState: string;
  assignedDistrict: string;
  assignedCity: string;
  accreditationNumber: string;
  phone?: string;
  createdAt: number;
  lastLogin?: string;
  totalUploads?: number;
}

const INITIAL_USERS: AdminUserRecord[] = [
  {
    id: 'chan-admin-wg-01',
    displayName: 'K. Venkata Raman',
    email: 'raman.wg@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Çhannel Admin',
    status: 'active',
    assignedState: 'Andhra Pradesh',
    assignedDistrict: 'West Godavari',
    assignedCity: 'Bhimavaram',
    accreditationNumber: 'CA-AP-WG-01',
    phone: '+91 98480 12345',
    createdAt: Date.now() - 60 * 86400000,
    lastLogin: '2026-08-31 22:15',
    totalUploads: 68,
  },
  {
    id: 'rep-ap-vz-02',
    displayName: 'P. Anand Kumar',
    email: 'anand.vizag@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Visakhapatnam',
    assignedCity: 'Visakhapatnam',
    accreditationNumber: 'CR-AP-VZ-8812',
    phone: '+91 98480 23456',
    createdAt: Date.now() - 55 * 86400000,
    lastLogin: '2026-08-31 20:30',
    totalUploads: 84,
  },
  {
    id: 'rep-ap-kr-03',
    displayName: 'S. Nageswara Rao',
    email: 'nageswar.vja@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Krishna',
    assignedCity: 'Vijayawada',
    accreditationNumber: 'CR-AP-KR-1029',
    phone: '+91 98480 34567',
    createdAt: Date.now() - 40 * 86400000,
    lastLogin: '2026-08-30 18:40',
    totalUploads: 39,
  },
  {
    id: 'rep-ap-gt-04',
    displayName: 'M. Haritha Devi',
    email: 'haritha.guntur@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Guntur',
    assignedCity: 'Guntur',
    accreditationNumber: 'CR-AP-GT-5542',
    phone: '+91 98480 45678',
    createdAt: Date.now() - 30 * 86400000,
    lastLogin: '2026-08-29 11:10',
    totalUploads: 52,
  },
  {
    id: 'rep-ap-wg-05',
    displayName: 'Ravi Teja Varma',
    email: 'raviteja.tpg@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Andhra Pradesh',
    assignedDistrict: 'West Godavari',
    assignedCity: 'Tadepalligudem',
    accreditationNumber: 'CR-AP-WG-3310',
    phone: '+91 98480 56789',
    createdAt: Date.now() - 15 * 86400000,
    lastLogin: '2026-08-28 14:20',
    totalUploads: 24,
  },
  {
    id: 'rep-tg-hyd-06',
    displayName: 'K. Srikanth Reddy',
    email: 'srikanth.vizag@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Andhra Pradesh',
    assignedDistrict: 'Visakhapatnam',
    assignedCity: 'Visakhapatnam',
    accreditationNumber: 'CR-AP-VZG-9901',
    phone: '+91 99890 67890',
    createdAt: Date.now() - 25 * 86400000,
    lastLogin: '2026-08-31 16:45',
    totalUploads: 91,
  },
  {
    id: 'rep-ap-eg-07',
    displayName: 'Ch. Sai Prakash',
    email: 'sai.rjy@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'East Godavari',
    assignedCity: 'Rajahmundry',
    accreditationNumber: 'CR-AP-EG-7721',
    phone: '+91 98480 78901',
    createdAt: Date.now() - 20 * 86400000,
    lastLogin: '2026-08-30 09:15',
    totalUploads: 43,
  },
  {
    id: 'rep-ap-kn-08',
    displayName: 'B. Sandhya Rani',
    email: 'sandhya.kurnool@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Kurnool',
    assignedCity: 'Kurnool',
    accreditationNumber: 'CR-AP-KN-2204',
    phone: '+91 98480 89012',
    createdAt: Date.now() - 18 * 86400000,
    lastLogin: '2026-08-29 19:50',
    totalUploads: 31,
  },
  {
    id: 'rep-tg-wgl-09',
    displayName: 'D. Mahesh Babu',
    email: 'mahesh.warangal@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Warangal',
    assignedCity: 'Warangal',
    accreditationNumber: 'CR-TG-WGL-6619',
    phone: '+91 99890 90123',
    createdAt: Date.now() - 12 * 86400000,
    lastLogin: '2026-08-28 17:30',
    totalUploads: 18,
  },
  {
    id: 'rep-ap-tpt-10',
    displayName: 'V. Suresh Kumar',
    email: 'suresh.tirupati@videxnews.org',
    photoURL: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    role: 'city_reporter',
    status: 'active',
    assignedState: 'Telangana',
    assignedDistrict: 'Tirupati',
    assignedCity: 'Tirupati',
    accreditationNumber: 'CR-AP-TPT-1193',
    phone: '+91 98480 01234',
    createdAt: Date.now() - 10 * 86400000,
    lastLogin: '2026-08-27 12:10',
    totalUploads: 15,
  }
];

const CHIEF_ADMIN_EMAIL = 'gvksign@gmail.com';

interface AdminUsersTabProps {
  channels?: Channel[];
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({ channels = [] }) => {
  const [users, setUsers] = useState<AdminUserRecord[]>(() => {
    try {
      const saved = localStorage.getItem('videx_admin_city_reporters_list');
      if (saved) {
        const parsed: AdminUserRecord[] = JSON.parse(saved);
        return parsed
          .filter((u) => u.email.toLowerCase() !== CHIEF_ADMIN_EMAIL.toLowerCase())
          .map((u) => ({
            ...u,
            role: u.role || 'Çhannel Admin',
            assignedState: u.assignedState || ((u.assignedDistrict || '').toLowerCase() === 'west godavari' ? 'Andhra Pradesh' : 'Telangana'),
            assignedDistrict: u.assignedDistrict || 'West Godavari',
            assignedCity: u.assignedCity || u.assignedDistrict || 'Bhimavaram',
            accreditationNumber: u.accreditationNumber || `CA-${Date.now().toString().slice(-4)}`
          }));
      }
    } catch (e) {}
    return INITIAL_USERS;
  });

  // Filter States: State, District, City
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [selectedUserForDetail, setSelectedUserForDetail] = useState<AdminUserRecord | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New User Form State
  const [newUserData, setNewUserData] = useState({
    displayName: '',
    email: '',
    phone: '',
    photoURL: '',
    role: 'Çhannel Admin' as 'Çhannel Admin' | 'admin' | 'city_reporter' | 'user',
    assignedState: 'Andhra Pradesh',
    assignedDistrict: 'West Godavari',
    assignedCity: 'Bhimavaram',
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('videx_admin_city_reporters_list', JSON.stringify(users));
    } catch (e) {}
  }, [users]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // 1. Available States from India Locations data
  const availableStates = useMemo(() => {
    return [...INDIA_LOCATIONS]
      .map((s) => s.state)
      .sort((a, b) => a.localeCompare(b));
  }, []);

  // 2. Available Districts based on selected state in filter
  const availableDistrictsForFilter = useMemo(() => {
    if (stateFilter === 'all') {
      // Gather all unique districts from user records and top districts
      const set = new Set<string>();
      users.forEach((u) => {
        if (u.assignedDistrict) set.add(u.assignedDistrict);
      });
      return Array.from(set).sort((a, b) => a.localeCompare(b));
    }
    const stateObj = INDIA_LOCATIONS.find((s) => s.state === stateFilter);
    if (!stateObj) return [];
    return stateObj.districts.map((d) => d.name).sort((a, b) => a.localeCompare(b));
  }, [stateFilter, users]);

  // 3. Available Cities based on selected district / state in filter
  const availableCitiesForFilter = useMemo(() => {
    if (districtFilter !== 'all') {
      // Find district in selected state or across all states
      for (const st of INDIA_LOCATIONS) {
        if (stateFilter !== 'all' && st.state !== stateFilter) continue;
        const d = st.districts.find((dist) => dist.name === districtFilter);
        if (d && d.cities && d.cities.length > 0) {
          return [...d.cities].sort((a, b) => a.localeCompare(b));
        }
      }
    }
    // Fallback: list cities found in current user list matching current state
    const set = new Set<string>();
    users.forEach((u) => {
      if (stateFilter === 'all' || u.assignedState === stateFilter) {
        if (u.assignedCity) set.add(u.assignedCity);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stateFilter, districtFilter, users]);

  // Handle State Filter Change (resets dependent district & city filters)
  const handleStateFilterChange = (newState: string) => {
    setStateFilter(newState);
    setDistrictFilter('all');
    setCityFilter('all');
  };

  // Handle District Filter Change (resets dependent city filter)
  const handleDistrictFilterChange = (newDistrict: string) => {
    setDistrictFilter(newDistrict);
    setCityFilter('all');
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setStateFilter('all');
    setDistrictFilter('all');
    setCityFilter('all');
    setStatusFilter('all');
  };

  const isFiltered = searchQuery !== '' || stateFilter !== 'all' || districtFilter !== 'all' || cityFilter !== 'all' || statusFilter !== 'all';

  // Toggle reporter active status
  const handleStatusToggle = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const nextStatus = u.status === 'active' ? 'suspended' : 'active';
          showToast(`✓ Reporter status set to ${nextStatus.toUpperCase()}`);
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
  };

  // Delete reporter
  const handleDeleteUser = (userId: string) => {
    if (!confirm('Are you sure you want to remove this City Reporter accreditation?')) return;
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    showToast('✓ City Reporter accreditation removed.');
  };

  // Create new City Reporter
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.displayName.trim() || !newUserData.email.trim()) return;

    const stateInitials = newUserData.assignedState.slice(0, 2).toUpperCase();
    const districtInitials = newUserData.assignedDistrict.slice(0, 2).toUpperCase();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = newUserData.role === 'Çhannel Admin' ? 'CA' : 'CR';
    const record: AdminUserRecord = {
      id: `user-${stateInitials.toLowerCase()}-${Date.now().toString().slice(-5)}`,
      displayName: newUserData.displayName.trim(),
      email: newUserData.email.trim().toLowerCase(),
      phone: newUserData.phone.trim() || '+91 98480 00000',
      photoURL: newUserData.photoURL || undefined,
      role: newUserData.role,
      status: 'active',
      assignedState: newUserData.assignedState,
      assignedDistrict: newUserData.assignedDistrict,
      assignedCity: newUserData.assignedCity || newUserData.assignedDistrict,
      accreditationNumber: `${prefix}-${stateInitials}-${districtInitials}-${randomSuffix}`,
      createdAt: Date.now(),
      lastLogin: 'Just now',
      totalUploads: 0,
    };

    setUsers([record, ...users]);
    setShowAddModal(false);
    setNewUserData({
      displayName: '',
      email: '',
      phone: '',
      photoURL: '',
      role: 'Çhannel Admin',
      assignedState: 'Andhra Pradesh',
      assignedDistrict: 'West Godavari',
      assignedCity: 'Bhimavaram',
    });
    showToast(`✓ Assigned ${record.displayName} as accredited ${record.role} for ${record.assignedCity}, ${record.assignedDistrict}`);
  };

  // User image upload handlers
  const handleUserPhotoUpload = (userId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ Image file is too large (max 5MB)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, photoURL: dataUrl } : u))
      );
      if (selectedUserForDetail && selectedUserForDetail.id === userId) {
        setSelectedUserForDetail((prev) => (prev ? { ...prev, photoURL: dataUrl } : null));
      }
      if (editingUser && editingUser.id === userId) {
        setEditingUser((prev) => (prev ? { ...prev, photoURL: dataUrl } : null));
      }
      showToast('✓ User image uploaded successfully!');
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be chosen again if needed
    e.target.value = '';
  };

  const handleNewUserPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ Image file is too large (max 5MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNewUserData((prev) => ({ ...prev, photoURL: reader.result as string }));
      showToast('✓ Image uploaded for new City Reporter');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEditUserPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ Image file is too large (max 5MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (editingUser) {
        setEditingUser({ ...editingUser, photoURL: dataUrl });
      }
      showToast('✓ Image updated for reporter');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Save edits to existing City Reporter
  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === editingUser.id ? { ...editingUser } : u))
    );
    showToast(`✓ Updated details for ${editingUser.displayName}`);
    setEditingUser(null);
  };

  // Export CSV
  const handleExportUsers = () => {
    const headers = [
      'Reporter ID',
      'Accreditation No',
      'Name',
      'Email',
      'Phone',
      'Role',
      'Assigned State',
      'Assigned District',
      'Assigned City / Bureau',
      'Status',
      'Stories Filed',
      'Joined Date',
    ];
    const rows = filteredUsers.map((u) => [
      u.id,
      u.accreditationNumber,
      `"${u.displayName.replace(/"/g, '""')}"`,
      u.email,
      u.phone || '',
      'City Reporter',
      `"${(u.assignedState || '').replace(/"/g, '""')}"`,
      `"${(u.assignedDistrict || '').replace(/"/g, '""')}"`,
      `"${(u.assignedCity || '').replace(/"/g, '""')}"`,
      u.status,
      u.totalUploads || 0,
      new Date(u.createdAt).toISOString().slice(0, 10),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Videx_City_Reporters_Directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('📥 Exported City Reporters roster as CSV.');
  };

  // Filtered Users computation
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.assignedState && u.assignedState.toLowerCase().includes(q)) ||
        (u.assignedDistrict && u.assignedDistrict.toLowerCase().includes(q)) ||
        (u.assignedCity && u.assignedCity.toLowerCase().includes(q)) ||
        (u.accreditationNumber && u.accreditationNumber.toLowerCase().includes(q));

      const matchesState = stateFilter === 'all' || u.assignedState === stateFilter;
      const matchesDistrict = districtFilter === 'all' || u.assignedDistrict === districtFilter;
      const matchesCity = cityFilter === 'all' || u.assignedCity === cityFilter;
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;

      return matchesSearch && matchesState && matchesDistrict && matchesCity && matchesStatus;
    });
  }, [users, searchQuery, stateFilter, districtFilter, cityFilter, statusFilter]);

  // Aggregate Stats
  const activeCount = useMemo(() => users.filter((u) => u.status === 'active').length, [users]);
  const statesCovered = useMemo(() => new Set(users.map((u) => u.assignedState)).size, [users]);
  const districtsCovered = useMemo(() => new Set(users.map((u) => u.assignedDistrict)).size, [users]);
  const citiesCovered = useMemo(() => new Set(users.map((u) => u.assignedCity)).size, [users]);

  // Modal District & City cascading options for Add User
  const modalDistricts = useMemo(() => {
    const stateObj = INDIA_LOCATIONS.find((s) => s.state === newUserData.assignedState);
    if (!stateObj) return [];
    return stateObj.districts.map((d) => d.name).sort((a, b) => a.localeCompare(b));
  }, [newUserData.assignedState]);

  const modalCities = useMemo(() => {
    const stateObj = INDIA_LOCATIONS.find((s) => s.state === newUserData.assignedState);
    if (!stateObj) return [];
    const districtObj = stateObj.districts.find((d) => d.name === newUserData.assignedDistrict);
    if (!districtObj || !districtObj.cities) return [];
    return [...districtObj.cities].sort((a, b) => a.localeCompare(b));
  }, [newUserData.assignedState, newUserData.assignedDistrict]);

  // Modal District & City cascading options for Edit User
  const editModalDistricts = useMemo(() => {
    if (!editingUser) return [];
    const stateObj = INDIA_LOCATIONS.find((s) => s.state === editingUser.assignedState);
    if (!stateObj) return [];
    return stateObj.districts.map((d) => d.name).sort((a, b) => a.localeCompare(b));
  }, [editingUser?.assignedState]);

  const editModalCities = useMemo(() => {
    if (!editingUser) return [];
    const stateObj = INDIA_LOCATIONS.find((s) => s.state === editingUser.assignedState);
    if (!stateObj) return [];
    const districtObj = stateObj.districts.find((d) => d.name === editingUser.assignedDistrict);
    if (!districtObj || !districtObj.cities) return [];
    return [...districtObj.cities].sort((a, b) => a.localeCompare(b));
  }, [editingUser?.assignedState, editingUser?.assignedDistrict]);

  // West Godavari user counts & metrics
  const westGodavariReporters = useMemo(() => {
    return users.filter(
      (u) => (u.assignedDistrict || '').toLowerCase() === 'west godavari'
    );
  }, [users]);

  const westGodavariUsersCount = westGodavariReporters.length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-xl shadow-2xl text-xs font-bold border border-zinc-700 animate-in fade-in slide-in-from-bottom-2 duration-200 flex items-center gap-2">
          <BadgeCheck className="w-4 h-4 text-emerald-500" />
          {toastMsg}
        </div>
      )}

      {/* Top Banner & Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total City Reporters</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <Tv className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-zinc-900 dark:text-white mt-2">{users.length}</div>
          <div className="text-xs text-zinc-500 mt-1 flex items-center gap-1 font-medium">
            <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />
            Accredited Field Correspondents
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Active In Field</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">{activeCount}</div>
          <div className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1 font-medium">
            {Math.round((activeCount / (users.length || 1)) * 100)}% Operational Readiness
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Districts Covered</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-2">{districtsCovered}</div>
          <div className="text-xs text-zinc-500 mt-1 font-medium">
            Across {statesCovered} States / Regions
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Cities & Bureaus</span>
            <div className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-red-600 dark:text-red-400 mt-2">{citiesCovered}</div>
          <div className="text-xs text-zinc-500 mt-1 font-medium">
            Active Municipal Reporting Desks
          </div>
        </div>

        {/* West Godavari Users Stat Card */}
        <div
          onClick={() => {
            setStateFilter('Andhra Pradesh');
              setDistrictFilter('West Godavari');
            setCityFilter('all');
          }}
          className={`p-4 rounded-2xl border transition-all cursor-pointer shadow-sm flex flex-col justify-between ${
            districtFilter === 'West Godavari'
              ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/30'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-600'
          }`}
          title="Click to view West Godavari reporters & users count"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">West Godavari Users</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {westGodavariUsersCount}
            </span>
            <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Field Reporters</span>
          </div>
          <div className="text-xs text-zinc-500 mt-1 flex items-center justify-between font-medium">
            <span>142K Channel Subs</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold hover:underline">
              View Roster
            </span>
          </div>
        </div>
      </div>

      {/* Filter Control Bar: State, District, City & Search */}
      <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">City Reporters Filter & Directory</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Filter field correspondents by State, District, City, or accreditation ID</p>
            </div>
          </div>

          {/* Action Buttons: Add Reporter & Export */}
          <div className="flex items-center gap-2 self-start lg:self-center">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add City Reporter
            </button>
            <button
              onClick={handleExportUsers}
              className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Export as CSV"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* District Quick Jump Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
          <span className="text-zinc-400 text-xs font-bold uppercase tracking-wider shrink-0">District Quick Jump:</span>
          <button
            type="button"
            onClick={() => {
              setStateFilter('Andhra Pradesh');
              setDistrictFilter('West Godavari');
              setCityFilter('all');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              districtFilter === 'West Godavari'
                ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-400/40'
                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>West Godavari ({westGodavariUsersCount} Field Reporters)</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-600/20 text-xs font-mono">142K Audience</span>
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              districtFilter === 'all'
                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200'
            }`}
          >
            All Districts ({users.length} Users)
          </button>
        </div>

        {/* Cascading Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
          {/* 1. Search Query */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search reporter or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500"
            />
          </div>

          {/* 2. State Filter */}
          <div>
            <select
              value={stateFilter}
              onChange={(e) => handleStateFilterChange(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 font-semibold cursor-pointer"
            >
              <option value="all">🇮🇳 All States ({availableStates.length})</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* 3. District Filter (Cascading with User Count) */}
          <div>
            <select
              value={districtFilter}
              onChange={(e) => handleDistrictFilterChange(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 font-semibold cursor-pointer"
            >
              <option value="all">
                🏛️ {stateFilter === 'all' ? 'All Districts' : `All ${stateFilter} Districts`} ({availableDistrictsForFilter.length})
              </option>
              {availableDistrictsForFilter.map((dist) => {
                const count = users.filter((u) => u.assignedDistrict === dist).length;
                return (
                  <option key={dist} value={dist}>
                    {dist} ({count} {count === 1 ? 'user' : 'users'})
                  </option>
                );
              })}
            </select>
          </div>

          {/* 4. City Filter (Cascading) */}
          <div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 font-semibold cursor-pointer"
            >
              <option value="all">
                📍 {districtFilter === 'all' ? 'All Cities' : `All ${districtFilter} Cities`} ({availableCitiesForFilter.length})
              </option>
              {availableCitiesForFilter.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Status Filter & Reset */}
          <div className="flex items-center gap-1.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500 font-semibold cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>

            {isFiltered && (
              <button
                onClick={handleResetFilters}
                className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-xl transition-colors cursor-pointer"
                title="Reset all filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Summary Tags */}
        {isFiltered && (
          <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
            <span className="text-zinc-400 font-semibold">Active filters:</span>
            {stateFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 font-bold flex items-center gap-1">
                State: {stateFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => handleStateFilterChange('all')} />
              </span>
            )}
            {districtFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-bold flex items-center gap-1">
                District: {districtFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => setDistrictFilter('all')} />
              </span>
            )}
            {cityFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold flex items-center gap-1">
                City: {cityFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => setCityFilter('all')} />
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold flex items-center gap-1">
                Status: {statusFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => setStatusFilter('all')} />
              </span>
            )}
            {searchQuery && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold flex items-center gap-1">
                Search: "{searchQuery}"
                <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
            <span className="text-zinc-500 font-mono">({filteredUsers.length} results)</span>
          </div>
        )}
      </div>

      {/* West Godavari Users & Correspondents Spotlight Banner */}
      {districtFilter === 'West Godavari' && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-center justify-between flex-wrap gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>West Godavari Users Roster</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-extrabold">
                  {westGodavariUsersCount} Accredited City Reporters
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 text-xs font-extrabold">
                  142,000 (142K) Channel Subscribers & Users
                </span>
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                Active Bureaus: Bhimavaram Bureau (K. Venkata Raman • 38 stories) & Tadepalligudem Bureau (Ravi Teja Varma • 24 stories) with 24 active district telecasts.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleResetFilters}
              className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold transition-colors cursor-pointer"
            >
              Show All Districts ({users.length} Users)
            </button>
          </div>
        </div>
      )}

      {/* City Reporters Table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-zinc-50 dark:bg-zinc-950/50 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-5 py-3.5 font-semibold">User / Reporter & ID</th>
              <th className="px-5 py-3.5 font-semibold">Role</th>
              <th className="px-5 py-3.5 font-semibold">State</th>
              <th className="px-5 py-3.5 font-semibold">District Jurisdiction</th>
              <th className="px-5 py-3.5 font-semibold">Assigned City / Bureau</th>
              <th className="px-5 py-3.5 font-semibold">Field Status</th>
              <th className="px-5 py-3.5 font-semibold text-center">Stories</th>
              <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-zinc-500">
                  <Tv className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-700 mb-2" />
                  <p className="font-bold">No accredited City Reporters found matching current filters.</p>
                  <button
                    onClick={handleResetFilters}
                    className="mt-3 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
                  >
                    Clear Filter Parameters
                  </button>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                  {/* Reporter Profile & Press Card ID */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative group shrink-0">
                        <img
                          src={user.photoURL || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80`}
                          alt={user.displayName}
                          className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shadow-sm"
                        />
                        <label
                          htmlFor={`table-avatar-upload-${user.id}`}
                          className="absolute inset-0 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                          title="Upload user image"
                        >
                          <Camera className="w-4 h-4" />
                          <input
                            id={`table-avatar-upload-${user.id}`}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUserPhotoUpload(user.id, e)}
                          />
                        </label>
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                          {user.displayName}
                          <span className="px-1.5 py-0.2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold rounded">
                            {user.accreditationNumber}
                          </span>
                        </div>
                        <div className="text-zinc-500 text-xs font-mono">{user.email}</div>
                        <div className="mt-1 flex items-center gap-2">
                          <label
                            htmlFor={`table-btn-upload-${user.id}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200/60 dark:border-blue-800/60 cursor-pointer transition-colors"
                            title="Upload reporter photo"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload Image</span>
                            <input
                              id={`table-btn-upload-${user.id}`}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleUserPhotoUpload(user.id, e)}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-5 py-3.5">
                    {((user.role as string) === 'Çhannel Admin' || (user.role as string) === 'channel_admin' || (user.role as string) === 'Channel Admin') ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 uppercase">
                        <Shield className="w-3.5 h-3.5 text-amber-600" />
                        Çhannel Admin
                      </span>
                    ) : user.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 uppercase">
                        <Shield className="w-3.5 h-3.5 text-purple-600" />
                        Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 uppercase">
                        <Tv className="w-3.5 h-3.5 text-blue-600" />
                        City Reporter
                      </span>
                    )}
                  </td>

                  {/* State */}
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700">
                      {user.assignedState}
                    </span>
                  </td>

                  {/* District Jurisdiction */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200 font-semibold">
                      <Building className="w-3.5 h-3.5 text-purple-500" />
                      <span>{user.assignedDistrict}</span>
                    </div>
                  </td>

                  {/* Assigned City / Bureau */}
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      {user.assignedCity}
                    </div>
                  </td>

                  {/* Field Status Toggle */}
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => handleStatusToggle(user.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-transform active:scale-95 cursor-pointer ${
                        user.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border border-red-200 dark:border-red-800'
                      }`}
                    >
                      {user.status === 'active' ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                      {user.status.toUpperCase()}
                    </button>
                  </td>

                  {/* Total Stories Filed */}
                  <td className="px-5 py-3.5 text-center font-bold text-zinc-900 dark:text-white">
                    {user.totalUploads || 0}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedUserForDetail(user)}
                        className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                        title="View accreditation details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingUser({ ...user })}
                        className="p-1.5 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Edit assigned district/city"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Remove City Reporter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Role Governance & Accreditation Notice */}
      <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 rounded-xl">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-zinc-900 dark:text-white">Field Personnel Role Policy: City Reporter Only</div>
            <div className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">
              All appointed field correspondents are assigned the designated <span className="font-bold text-blue-600 dark:text-blue-400">City Reporter</span> role, enabling on-ground telecasting, city municipal reports, and regional news uploads under Admin governance.
            </div>
          </div>
        </div>
      </div>

      {/* Add City Reporter Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-xl">
                  <Tv className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-white text-base">Appoint City Reporter</h3>
                  <p className="text-xs text-zinc-500">Accredit a new field correspondent with State, District, and City jurisdiction</p>
                </div>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Reporter Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. K. Venkata Raman"
                    value={newUserData.displayName}
                    onChange={(e) => setNewUserData({ ...newUserData, displayName: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. raman.wg@videxnews.org"
                    value={newUserData.email}
                    onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">User Role / Designation</label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value as any })}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold cursor-pointer"
                >
                  <option value="Çhannel Admin">Çhannel Admin</option>
                  <option value="admin">Admin</option>
                  <option value="city_reporter">City Reporter</option>
                  <option value="user">User</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Contact Phone (Press Desk)</label>
                <input
                  type="text"
                  placeholder="+91 98480 12345"
                  value={newUserData.phone}
                  onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none"
                />
              </div>

              {/* User Image Upload */}
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1.5">Reporter Accreditation Photo</label>
                <div className="flex items-center gap-3">
                  <img
                    src={newUserData.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                    alt="Preview"
                    className="w-12 h-12 rounded-full object-cover border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shrink-0 shadow-2xs"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="px-3 py-1.5 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Upload User Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleNewUserPhotoUpload}
                      />
                    </label>
                    {newUserData.photoURL && (
                      <button
                        type="button"
                        onClick={() => setNewUserData({ ...newUserData, photoURL: '' })}
                        className="text-xs text-red-500 hover:text-red-600 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* State, District, and City Cascading Selectors */}
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  Jurisdiction Assignment (State, District & City)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* 1. State */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">State</label>
                    <select
                      value={newUserData.assignedState}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        const stObj = INDIA_LOCATIONS.find((s) => s.state === nextState);
                        const firstDist = stObj?.districts[0]?.name || '';
                        const firstCity = stObj?.districts[0]?.cities[0] || firstDist;
                        setNewUserData({
                          ...newUserData,
                          assignedState: nextState,
                          assignedDistrict: firstDist,
                          assignedCity: firstCity,
                        });
                      }}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {availableStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. District */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">District</label>
                    <select
                      value={newUserData.assignedDistrict}
                      onChange={(e) => {
                        const nextDist = e.target.value;
                        const stObj = INDIA_LOCATIONS.find((s) => s.state === newUserData.assignedState);
                        const distObj = stObj?.districts.find((d) => d.name === nextDist);
                        const firstCity = distObj?.cities[0] || nextDist;
                        setNewUserData({
                          ...newUserData,
                          assignedDistrict: nextDist,
                          assignedCity: firstCity,
                        });
                      }}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {modalDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 3. City */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">City / Municipal Bureau</label>
                    <select
                      value={newUserData.assignedCity}
                      onChange={(e) => setNewUserData({ ...newUserData, assignedCity: e.target.value })}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {modalCities.length > 0 ? (
                        modalCities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))
                      ) : (
                        <option value={newUserData.assignedDistrict}>{newUserData.assignedDistrict}</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-md active:scale-95"
                >
                  Accredit City Reporter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-white text-base">Edit Reporter Assignment</h3>
                  <p className="text-xs text-zinc-500">Update State, District, City jurisdiction and status</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingUser.displayName}
                    onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* User Image Upload */}
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1.5">Reporter Photo</label>
                <div className="flex items-center gap-3">
                  <img
                    src={editingUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                    alt={editingUser.displayName}
                    className="w-12 h-12 rounded-full object-cover border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shrink-0 shadow-2xs"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="px-3 py-1.5 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Upload User Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleEditUserPhotoUpload}
                      />
                    </label>
                    {editingUser.photoURL && (
                      <button
                        type="button"
                        onClick={() => setEditingUser({ ...editingUser, photoURL: undefined })}
                        className="text-xs text-red-500 hover:text-red-600 font-semibold cursor-pointer"
                      >
                        Reset to Default
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* State, District & City Selectors */}
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  Assigned Jurisdiction (State, District & City)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">State</label>
                    <select
                      value={editingUser.assignedState}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        const stObj = INDIA_LOCATIONS.find((s) => s.state === nextState);
                        const firstDist = stObj?.districts[0]?.name || '';
                        const firstCity = stObj?.districts[0]?.cities[0] || firstDist;
                        setEditingUser({
                          ...editingUser,
                          assignedState: nextState,
                          assignedDistrict: firstDist,
                          assignedCity: firstCity,
                        });
                      }}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {availableStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">District</label>
                    <select
                      value={editingUser.assignedDistrict}
                      onChange={(e) => {
                        const nextDist = e.target.value;
                        const stObj = INDIA_LOCATIONS.find((s) => s.state === editingUser.assignedState);
                        const distObj = stObj?.districts.find((d) => d.name === nextDist);
                        const firstCity = distObj?.cities[0] || nextDist;
                        setEditingUser({
                          ...editingUser,
                          assignedDistrict: nextDist,
                          assignedCity: firstCity,
                        });
                      }}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {editModalDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-500 block mb-1">City / Bureau</label>
                    <select
                      value={editingUser.assignedCity}
                      onChange={(e) => setEditingUser({ ...editingUser, assignedCity: e.target.value })}
                      className="w-full px-2.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold text-xs cursor-pointer"
                    >
                      {editModalCities.length > 0 ? (
                        editModalCities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))
                      ) : (
                        <option value={editingUser.assignedDistrict}>{editingUser.assignedDistrict}</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">User Role / Designation</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold cursor-pointer"
                >
                  <option value="Çhannel Admin">Çhannel Admin</option>
                  <option value="admin">Admin</option>
                  <option value="city_reporter">City Reporter</option>
                  <option value="user">User</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Accreditation Status</label>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as 'active' | 'suspended' })}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-white outline-none font-semibold"
                >
                  <option value="active">Active (Full Reporting Clearance)</option>
                  <option value="suspended">Suspended (Temporary Freeze)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Press Card Modal */}
      {selectedUserForDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-zinc-900 dark:text-white text-base">Press Accreditation Card</h3>
              </div>
              <button onClick={() => setSelectedUserForDetail(null)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <img
                  src={selectedUserForDetail.photoURL || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80`}
                  alt={selectedUserForDetail.displayName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/40 shadow"
                />
                <label
                  htmlFor={`card-avatar-upload-${selectedUserForDetail.id}`}
                  className="absolute inset-0 rounded-2xl bg-black/60 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Upload User Image"
                >
                  <Camera className="w-5 h-5" />
                  <span className="text-[10px] font-bold mt-0.5">Upload</span>
                  <input
                    id={`card-avatar-upload-${selectedUserForDetail.id}`}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUserPhotoUpload(selectedUserForDetail.id, e)}
                  />
                </label>
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{selectedUserForDetail.displayName}</h4>
                    <p className="text-xs text-zinc-500 font-mono">{selectedUserForDetail.email}</p>
                  </div>
                  <label
                    htmlFor={`card-btn-upload-${selectedUserForDetail.id}`}
                    className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-2xs shrink-0"
                    title="Upload user image"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                    <input
                      id={`card-btn-upload-${selectedUserForDetail.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUserPhotoUpload(selectedUserForDetail.id, e)}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 font-black text-xs uppercase">
                    <Tv className="w-3 h-3" />
                    City Reporter
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono font-bold text-xs">
                    {selectedUserForDetail.accreditationNumber}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-zinc-50 dark:bg-zinc-950/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <div>
                <span className="text-zinc-400 block text-xs">Assigned State</span>
                <span className="font-bold text-zinc-900 dark:text-white">{selectedUserForDetail.assignedState}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-xs">District Jurisdiction</span>
                <span className="font-bold text-zinc-900 dark:text-white">{selectedUserForDetail.assignedDistrict}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-xs">Municipal City / Bureau</span>
                <span className="font-bold text-red-600 dark:text-red-400">{selectedUserForDetail.assignedCity}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-xs">Field Status</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">{selectedUserForDetail.status}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-xs">Stories Telecast</span>
                <span className="font-bold text-zinc-900 dark:text-white">{selectedUserForDetail.totalUploads || 0}</span>
              </div>
              <div>
                <span className="text-zinc-400 block text-xs">Contact Phone</span>
                <span className="font-bold text-zinc-900 dark:text-white font-mono">{selectedUserForDetail.phone || 'N/A'}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedUserForDetail(null)}
                className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Close Press Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
