import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Browse from './pages/Browse.jsx';
import ShiftDetail from './pages/ShiftDetail.jsx';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/shifts" element={<Browse />} />
        <Route path="/shifts/:id" element={<ShiftDetail />} />
        <Route path="*" element={<Landing />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  </React.StrictMode>,
);
