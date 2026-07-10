import React, { useState, useEffect } from 'react';
import { Award, Download, BadgeCheck, AlertCircle } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const MyCertificates = () => {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const res = await userAPI.getCertificates();
        if (res.success && res.data) {
          setCerts(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  const handleDownload = (certId) => {
    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
    const token = localStorage.getItem('ojt_token');
    
    // Open direct PDF stream download in new tab
    window.open(`${API_BASE}/user/certificates/${certId}/download?token=${token}`, '_blank');
    toast.success('Dispatched certificate PDF download.');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">My Certificates</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit and download your signed OJT completion certifications.</p>
      </div>

      {loading ? (
        <div className="py-12"><LoadingSpinner size="lg" /></div>
      ) : certs.length === 0 ? (
        <div className="py-12 text-center text-neutral-400 space-y-2 glass-panel rounded-3xl">
          <AlertCircle className="w-12 h-12 mx-auto text-neutral-300 animate-pulse" />
          <p className="text-sm font-semibold">You have not been issued any completion certificates yet.</p>
          <span className="text-[10px] text-neutral-400 block max-w-xs mx-auto leading-normal">
            Complete 100% of curriculum syllabus modules and clear all assessments to become eligible for issuance.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certs.map((cert) => (
            <div key={cert.id} className="dashboard-card flex flex-col justify-between hover:shadow-lg transition-shadow bg-white border border-neutral-200/60 p-5 rounded-3xl">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-orange-100 text-primary border border-orange-200">
                    OJT Certified
                  </span>
                  <span className="text-[10px] text-neutral-400 font-mono font-bold"># {cert.cert_number}</span>
                </div>
                <h3 className="font-extrabold text-neutral-900 text-xs line-clamp-1">{cert.program?.title}</h3>
                <span className="text-[10px] text-neutral-400 block mt-1">Issued on: {new Date(cert.issued_date).toLocaleDateString()}</span>
              </div>

              {/* Status and Signatures */}
              <div className="pt-4 mt-4 border-t border-neutral-100/50 space-y-3.5">
                <div className="flex items-center gap-1.5 text-[9px] text-green-600 font-bold uppercase tracking-widest bg-green-50 border border-green-100 px-2 py-1 rounded-xl w-fit">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Supervisor & Manager Signed
                </div>

                <button
                  onClick={() => handleDownload(cert.id)}
                  className="w-full btn-primary py-2 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-white" />
                  Download PDF Certificate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCertificates;
