import React, { useState, useEffect } from 'react';
import { BookOpen, AlertCircle, Award, Check, X, Download } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(results, 6);

  const [downloading, setDownloading] = useState(null);

  const handleDownloadQuizCert = async (resultId) => {
    setDownloading(resultId);
    try {
      const res = await userAPI.downloadQuizCertificate(resultId);
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Quiz_Certificate_${resultId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      toast.error('Failed to download certificate.');
    } finally {
      setDownloading(null);
    }
  };

  useEffect(() => {
    const fetchMyResults = async () => {
      try {
        const res = await userAPI.getMyResults();
        if (res.success && res.data) {
          setResults(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyResults();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Assessment History</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit your completed modular assessment quiz scores and attempts status.</p>
      </div>

      {/* Results Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : results.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
            <p className="text-sm font-semibold">You have not completed any modular quizzes yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Quiz Title</th>
                  <th className="py-3 px-4">OJT Program</th>
                  <th className="py-3 px-4">Score Obtained</th>
                  <th className="py-3 px-4">Result Threshold</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Submission Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((res) => (
                  <tr key={res.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-800">{res.assessment?.title}</td>
                    <td className="py-3.5 px-4 font-semibold">{res.assessment?.module?.program?.title || res.assessment?.program?.title || '—'}</td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-primary">
                      {res.score} / {res.total_score} ({res.percentage}%)
                    </td>
                    <td className="py-3.5 px-4 font-semibold">Passing: {res.assessment?.pass_score}%</td>
                    <td className="py-3.5 px-4">
                      {res.is_passed ? (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 border border-green-200 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 w-fit">
                          <Check className="w-3 h-3" />
                          Passed
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 border border-red-200 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 w-fit">
                          <X className="w-3 h-3" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-400">
                      {new Date(res.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {res.percentage === 100 && (
                        <button
                          onClick={() => handleDownloadQuizCert(res.id)}
                          disabled={downloading === res.id}
                          className="btn-primary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloading === res.id ? 'Downloading...' : 'Certificate'}
                        </button>
                      )}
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
        )}
      </div>
    </div>
  );
};

export default MyResults;
