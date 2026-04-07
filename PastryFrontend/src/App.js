import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './home';
import Menu from './menu';
import About from './about';
import Order from './order';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import NotFound from './NotFound';
import WhatsAppButton from './WhatsAppButton';
import './App.css';

function App() {
    return (
        <Router>
            <WhatsAppButton />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/about" element={<About />} />
                <Route path="/order" element={<Order />} />
                <Route path="/admin" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Router>
    );
}

export default App;
