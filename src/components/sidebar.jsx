
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  Trophy,
  ChartNoAxesCombined
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Participants', icon: Users },
  { name: 'Word Bank', icon: BookOpen },
  { name: 'Practice', icon: GraduationCap },
  { name: 'Competition', icon: Trophy },
  { name: 'Results', icon: ChartNoAxesCombined },
  { name: 'Judges', icon: Users }
]

function Sidebar({ collapsed, currentPage, onNavigate }) {
  return (
    <aside className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      <div className="brand">
        <BookOpenCheckIcon />
        <span className="brand-mdt">MDT</span>
        <span className="brand-spell">Spell</span>
      </div>

      <nav>
        <ul>
          {navigation.map((item) => {
            const Icon = item.icon
            const isAvailable = [
  'Dashboard',
  'Participants',
  'Word Bank',
  'Practice',
  'Competition',
  'Results',
  'Judges'
].includes(item.name)

            return (
              <li
                key={item.name}
                className={`${currentPage === item.name ? 'active' : ''} ${
                  !isAvailable ? 'coming-soon' : ''
                }`}
                onClick={() => {
                  if (isAvailable) onNavigate(item.name)
                }}
                title={
                  collapsed
                    ? isAvailable
                      ? item.name
                      : `${item.name} — coming soon`
                    : ''
                }
              >
                <Icon size={19} />
                {!collapsed && <span>{item.name}</span>}
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}

function BookOpenCheckIcon() {
  return <BookOpen size={25} className="brand-mark" />
}

export default Sidebar
