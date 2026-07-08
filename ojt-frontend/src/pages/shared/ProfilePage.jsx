import React, { useState } from 'react';
import { User, Lock, Mail, Phone, Shield, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sharedAPI } from '../../api/shared';
import toast from 'react-hot-toast';

export const ProfilePage = () => {
  const { user } = useAuth();
  
  // Profile Info Form
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  // Password Update Form
  const [passData, setPassData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await sharedAPI.updateProfile(profileData);
      if (res.success) {
        toast.success(res.message || 'Profile information updated successfully!');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passData.new_password !== passData.new_password_confirmation) {
      toast.error('New passwords do not match.');
      return;
    }

    setSavingPass(true);
    try {
      const res = await sharedAPI.updatePassword(passData);
      if (res.success) {
        toast.success(res.message || 'Credentials password updated!');
        setPassData({
          current_password: '',
          new_password: '',
          new_password_confirmation: ''
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Account Settings</h1>
        <p className="text-xs text-neutral-500 mt-1">Configure your personal profile options and manage access credentials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Profile Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="dashboard-card space-y-5">
            {/* Avatar Preview */}
            <div className="flex items-center gap-4 py-2">
              <div className="w-16 h-16 bg-gradient-to-tr from-primary to-orange-400 rounded-full flex items-center justify-center font-extrabold text-white text-2xl shadow-premium shrink-0">
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-extrabold text-neutral-900 text-sm leading-none">{user?.name}</h3>
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block mt-1.5">
                  Role: {user?.role} | Department: {user?.department?.name || 'Unassigned'}
                </span>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-neutral-400" />
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-neutral-400" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary text-xs font-bold py-2.5 px-6 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  {savingProfile ? 'Saving Details...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Password Form */}
        <div className="dashboard-card h-fit space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-neutral-800 text-sm">Security credentials</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 pt-1">
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Current Password</label>
              <input
                type="password"
                required
                value={passData.current_password}
                onChange={(e) => setPassData({ ...passData, current_password: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">New Password</label>
              <input
                type="password"
                required
                value={passData.new_password}
                onChange={(e) => setPassData({ ...passData, new_password: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Confirm New Password</label>
              <input
                type="password"
                required
                value={passData.new_password_confirmation}
                onChange={(e) => setPassData({ ...passData, new_password_confirmation: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-100">
              <button
                type="submit"
                disabled={savingPass}
                className="w-full btn-primary py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                {savingPass ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
