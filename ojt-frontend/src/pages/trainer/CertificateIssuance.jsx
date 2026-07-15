import React, { useState, useEffect } from 'react';
import { Award, Download, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const CertificateIssuance = () => {
  const [activeTab, setActiveTab] = useState('issued'); // 'issued' or 'pending'
  const [eligibles, setEligibles] = useState([]);
  const [issued, setIssued] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const currentData = activeTab === 'pending' ? eligibles : issued;

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(currentData, 6);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [eligRes, issuedRes] = await Promise.all([
        trainerAPI.getEligibles(),
        trainerAPI.getIssuedCertificates()
      ]);

      if (eligRes.success && eligRes.data) {
        setEligibles(eligRes.data);
      }
      if (issuedRes.success && issuedRes.data) {
        setIssued(issuedRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleIssue = async (userId, programId) => {
    if (!window.confirm('Generate and dispatch formal digital certificate of OJT completion for this trainee?')) return;
    setSubmitting(true);
    try {
      const res = await trainerAPI.issueCertificate(userId, programId);
      if (res.success) {
        toast.success(res.message || 'Completion certificate generated successfully!');
        fetchData();
        setActiveTab('issued');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (cert) => {
    setDownloadingId(cert.id);
    try {
      const res = await trainerAPI.downloadCertificate(cert.id);
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Certificate_${cert.cert_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`Downloaded Certificate ${cert.cert_number}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to download certificate PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Certificates Center</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit issued certificates and issue formal digital OJT completion certificates to eligible trainees.</p>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-neutral-200 gap-2">
        <button
          onClick={() => { setActiveTab('issued'); setCurrentPage(1); }}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'issued' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <Award className="w-4 h-4" />
          Issued Certificates ({issued.length})
        </button>
        <button
          onClick={() => { setActiveTab('pending'); setCurrentPage(1); }}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'pending' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          Pending Issuance ({eligibles.length})
        </button>
      </div>

      {/* Content Card */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : activeTab === 'issued' ? (
          /* Issued Certificates Tab */
          issued.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 space-y-2">
              <Award className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
              <p className="text-sm font-semibold">No certificates have been issued yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                    <th className="py-3 px-4">Certificate #</th>
                    <th className="py-3 px-4">Trainee Name</th>
                    <th className="py-3 px-4">Program Title</th>
                    <th className="py-3 px-4">Issued Date</th>
                    <th className="py-3 px-4">Issued By</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((cert) => (
                    <tr key={cert.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                      <td className="py-3.5 px-4 font-mono font-bold text-primary">{cert.cert_number}</td>
                      <td className="py-3.5 px-4 font-bold text-neutral-900">
                        {cert.user?.name || 'N/A'}
                        {cert.user?.employee_id && <span className="block text-[10px] text-neutral-400 font-normal font-mono">{cert.user.employee_id}</span>}
                      </td>
                      <td className="py-3.5 px-4 font-semibold">{cert.program?.title || 'OJT Program'}</td>
                      <td className="py-3.5 px-4 font-semibold text-neutral-600">
                        {cert.issued_date ? cert.issued_date.split('T')[0] : ''}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-500">{cert.issued_by?.name || cert.issued_by_name || 'System Admin'}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-green-100 text-green-700 border border-green-200">
                          <CheckCircle className="w-3 h-3" /> {cert.status || 'Issued'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDownload(cert)}
                          disabled={downloadingId === cert.id}
                          className="btn-secondary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto hover:bg-neutral-100"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloadingId === cert.id ? 'Downloading...' : 'PDF'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <TablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                onChangePage={setCurrentPage}
              />
            </div>
          )
        ) : (
          /* Pending Issuance Tab */
          eligibles.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 space-y-2">
              <CheckCircle className="w-8 h-8 mx-auto text-green-400" />
              <p className="text-sm font-semibold text-neutral-600">All eligible certificates have been issued!</p>
              <p className="text-xs text-neutral-400">No pending trainees currently waiting for certificate generation.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                    <th className="py-3 px-4">Trainee Name</th>
                    <th className="py-3 px-4">Employee ID</th>
                    <th className="py-3 px-4">Completed OJT Program</th>
                    <th className="py-3 px-4">Syllabus Progress</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((el) => (
                    <tr key={el.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                      <td className="py-3.5 px-4 font-bold text-neutral-900">{el.name}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold">{el.employee_id || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-semibold">{el.program?.title}</td>
                      <td className="py-3.5 px-4 w-1/4">
                        <div className="flex items-center gap-3">
                          <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full" style={{ width: '100%' }} />
                          </div>
                          <span className="font-extrabold text-neutral-800 text-[10px]">100%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleIssue(el.id, el.program_id)}
                          disabled={submitting}
                          className="btn-primary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto"
                        >
                          <Award className="w-3.5 h-3.5 text-white" />
                          Issue Certificate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <TablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                onChangePage={setCurrentPage}
              />
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default CertificateIssuance;
