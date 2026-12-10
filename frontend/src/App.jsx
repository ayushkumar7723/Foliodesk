import './App.css';
import { Routes, Route } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';

import Sidebar from './components/sidebar';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Categories from './pages/Categories';
import Members from './pages/Members';
import BorrowRecords from './pages/BorrowRecords';
import Returns from './pages/Returns';

function App() {
    return (
        <ThemeProvider>
            <div className="app-layout">

                <Sidebar />

                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/books" element={<Books />} />
                        <Route path="/categories" element={<Categories />} />
                        <Route path="/members" element={<Members />} />
                        <Route path="/borrow-records" element={<BorrowRecords />} />
                        <Route path="/returns" element={<Returns />} />
                    </Routes>
                </main>

            </div>
        </ThemeProvider>
    );
}

export default App;

//cd .\library-frontend