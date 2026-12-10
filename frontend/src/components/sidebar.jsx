import './sidebar.css';

import {
    BookOpen,
    LayoutDashboard,
    Layers,
    Users,
    ClipboardList,
    Undo2,
    Sun,
    Moon
} from 'lucide-react';

import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function Sidebar() {

    const { theme, toggleTheme } = useTheme();

    return (
        <div className="sidebar">

            <div className="sidebar-brand">
                <BookOpen size={24} className="brand-icon" />

                <div>
                    <h2>Folio<span>desk</span></h2>
                    <p>Library Management</p>
                </div>
            </div>

            <p className="sidebar-section-title">
                WORKSPACE
            </p>

            <ul>
                <li>
                    <NavLink to="/" end>
                        <LayoutDashboard size={20} />
                        Dashboard
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/books">
                        <BookOpen size={20} />
                        Books
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/categories">
                        <Layers size={20} />
                        Categories
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/members">
                        <Users size={20} />
                        Members
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/borrow-records">
                        <ClipboardList size={20} />
                        Borrow Records
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/returns">
                        <Undo2 size={20} />
                        Returns
                    </NavLink>
                </li>
            </ul>

            <div className="sidebar-footer">

                <button
                    type="button"
                    className="theme-toggle"
                    onClick={toggleTheme}
                >
                    {theme === 'dark' ? (
                        <>
                            <Sun size={20} />
                            <span>Light mode</span>
                        </>
                    ) : (
                        <>
                            <Moon size={20} />
                            <span>Dark mode</span>
                        </>
                    )}
                </button>

            </div>

        </div>
    );
}

export default Sidebar;