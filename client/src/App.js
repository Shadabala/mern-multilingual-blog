import { useState } from 'react';
import { Box } from '@mui/material';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// components
import DataProvider from './context/DataProvider';
import Header from './components/header/Header';
import CategoryNav from './components/header/CategoryNav';
import Home from './components/home/Home';
import CreatePost from './components/create/CreatePost';
import DetailView from './components/details/DetailView';
import Update from './components/create/Update';
import About from './components/about/About';
import Contact from './components/contact/Contact';
import Login from './components/account/Login';
import Dashboard from './components/Dashboard';
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import PaymentHistory from "./pages/PaymentHistory";
import MediaManager from "./pages/MediaManager";


const PrivateRoute = ({ isAuthenticated }) => {
  const token = sessionStorage.getItem('accessToken');
  return isAuthenticated && token ? <Outlet /> : <Navigate replace to='/account' />
};

function App() {
  const [isAuthenticated, isUserAuthenticated] = useState(
    Boolean(sessionStorage.getItem('accessToken'))
  );

  return (
    <DataProvider>
      <BrowserRouter>
        <Header isAuthenticated={isAuthenticated} />
        <CategoryNav />
        <Box style={{ marginTop: 64 }}>
          <Routes>
            <Route path='/account' element={<Login isUserAuthenticated={isUserAuthenticated} />} />

            {/* Public Routes */}
            <Route path='/' element={<Home />} />
            <Route path='/details/:id' element={<DetailView />} />
            <Route path='/about' element={<About />} />
            <Route path='/contact' element={<Contact />} />

            {/* Protected Routes */}
            <Route path='/' element={<PrivateRoute isAuthenticated={isAuthenticated} />} >
              <Route path='/dashboard' element={<Dashboard />} />
              <Route path='/create' element={<CreatePost />} />
              <Route path='/update/:id' element={<Update />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/payment-cancel" element={<PaymentCancel />} />
              <Route path="/payments" element={<PaymentHistory />} />
              <Route path="/uploads" element={<MediaManager />} />
            </Route>

          </Routes>
        </Box>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
