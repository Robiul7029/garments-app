import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const COMPANY_NAME = 'ART BOUTIQUE SRL';

export default function Header() {
  const { user, logout, pendingManagers, approveManager, usersVersion } = useAuth();
  const { getData } = useData();
  const isAdmin = user?.role === 'admin';
  const [accountOpen, setAccountOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const pendingLeave = getData('leave-requests').filter((r) => r.status === 'Pending');
  const pendingMgrs = user?.isSuperAdmin ? pendingManagers() : [];
  const notifCount = pendingLeave.length + pendingMgrs.length;

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-logo">AB</div>
        <div className="brand-name">{COMPANY_NAME}</div>
      </div>

      <div className="header-actions">
        <div className="account-menu">
          <button className="account-btn" onClick={() => { setBellOpen(!bellOpen); setAccountOpen(false); }}>
            🔔
            {notifCount > 0 && <span className="notif-badge">{notifCount}</span>}
          </button>
          {bellOpen && (
            <div className="account-dropdown notif-dropdown">
              <div className="account-dropdown-title">Notifications</div>
              {notifCount === 0 && <div className="hint" style={{ padding: '6px 10px' }}>Nothing new right now.</div>}
              {pendingLeave.map((r) => (
                <div key={r.id} className="notif-item">🗓️ Leave request from {r.employee} is pending</div>
              ))}
              {pendingMgrs.map((m) => (
                <div key={m.id} className="notif-item notif-approve">
                  <span>🧑‍💼 {m.username} requested manager access</span>
                  <button className="btn btn-primary notif-approve-btn" onClick={() => approveManager(m.id)}>Approve</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="account-menu">
          <button className="account-btn" onClick={() => { setAccountOpen(!accountOpen); setBellOpen(false); }}>
            <span className="account-avatar">{isAdmin ? '🧑‍💼' : '🙂'}</span>
          </button>
          {accountOpen && (
            <div className="account-dropdown">
              <div className="account-dropdown-title">{user?.username || user?.email}</div>
              <button className="account-dropdown-item account-dropdown-logout" onClick={() => { setAccountOpen(false); logout('signin'); }}>
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
