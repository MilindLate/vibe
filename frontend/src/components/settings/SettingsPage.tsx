// src/components/settings/SettingsPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FaArrowLeft, FaUserEdit, FaLock, FaShieldAlt } from 'react-icons/fa';
import { userApi } from '../../services/api';
import { useAuthStore } from '../../context/AuthContext';
import { Loading } from '../common/Loading';
import ProfileEditSection from './ProfileEditSection';
import PrivacySection from './PrivacySection';
import SecuritySection from './SecuritySection';

type SettingsTab = 'profile' | 'privacy' | 'security';

const TABS: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'profile', label: 'Edit Profile', icon: FaUserEdit },
  { id: 'privacy', label: 'Privacy', icon: FaLock },
  { id: 'security', label: 'Security & Account', icon: FaShieldAlt },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: me, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => userApi.getMe().then((r) => r.data.data),
    enabled: !!user,
  });

  if (isLoading && !user) return <Loading fullScreen />;

  const profileData = me || user;

  if (!profileData) {
    return (
      <div className="flex items-center justify-center h-full bg-black text-gray-400">
        Please log in to access settings.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-black text-white pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        {/* Top bar */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(`/profile/${profileData.username}`)}
            className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
            aria-label="Back to profile"
          >
            <FaArrowLeft />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Settings</h1>
            <p className="text-xs text-gray-400">@{profileData.username}</p>
          </div>
        </div>

        {/* Layout: Sidebar tabs on desktop, horizontal tabs on mobile */}
        <div className="flex flex-col md:flex-row gap-6">
          <nav className="flex md:flex-col gap-1.5 md:w-56 flex-shrink-0 overflow-x-auto pb-1 md:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-vibe-card text-white border border-vibe-border'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className={active ? 'text-primary' : 'text-gray-500'} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main panel */}
          <div className="flex-1 bg-vibe-card border border-vibe-border rounded-2xl p-5 md:p-6">
            {activeTab === 'profile' && <ProfileEditSection profile={profileData} />}
            {activeTab === 'privacy' && <PrivacySection profile={profileData} />}
            {activeTab === 'security' && <SecuritySection email={profileData.email || user?.email} />}
          </div>
        </div>
      </div>
    </div>
  );
}
