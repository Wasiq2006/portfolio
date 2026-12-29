import BlogDetail from './pages/BlogDetail';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import LoadingPage from './components/LoadingPage';
import SmoothScroll from './components/SmoothScroll';
import ThemeProvider from './components/ThemeProvider';

const AppContent = () => {
  return (
    <BrowserRouter>
      <SmoothScroll>
        <div className="relative">
          <LoadingPage />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/blog/:id" element={<BlogDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          <Analytics />
        </div>
      </SmoothScroll>
    </BrowserRouter>
  );
};

const App = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
);

export default App;
