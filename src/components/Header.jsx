
import { Menu, Search, Bell, ChevronDown } from 'lucide-react'

function Header({ onToggleSidebar, onSwitchRole }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="menu-button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={21} />
        </button>

        <div className="search-box">
          <Search size={17} />
          <input type="text" placeholder="Search..." />
        </div>
      </div>

      <div className="topbar-right">
        <button
          className="role-switch-button"
          onClick={onSwitchRole}
        >
          Student View
        </button>

        <button className="notification-button" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button className="profile-button">
          <div className="profile-avatar">A</div>
          <div className="profile-details">
            <strong>Administrator</strong>
            <span>Organizer</span>
          </div>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  )
}

export default Header
