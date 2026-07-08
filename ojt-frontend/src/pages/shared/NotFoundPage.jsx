import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-6 space-y-5 animate-scale-up">
      <div className="w-16 h-16 bg-orange-100 text-primary rounded-2xl flex items-center justify-center shadow-premium shadow-orange-500/10">
        <AlertCircle className="w-8 h-8" />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight">404</h1>
        <p className="text-sm font-semibold text-neutral-500 mt-1.5">The page you requested could not be located.</p>
      </div>
      <button
        onClick={() => navigate(-1)}
        className="btn-primary py-2.5 px-6 text-xs uppercase font-bold tracking-wider flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        Return back
      </button>
    </div>
  );
};

export default NotFoundPage;
