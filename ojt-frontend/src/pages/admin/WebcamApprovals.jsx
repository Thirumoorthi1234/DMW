import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/admin';
import { Camera, CameraOff, ChevronDown, ChevronUp, BookOpen, Check, Award, Eye, EyeOff, Lock, Unlock, Users, Clock, ShieldAlert } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const WebcamApprovals = () => {
  const [activeTab, setActiveTab] = useState('settings'); // 'settings' or 'locks'
  
  // Quizzes list
  const [quizzes, setQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(true);
  const [expandedQuiz, setExpandedQuiz] = useState({});

  // Locked quizzes queue
  const [locks, setLocks] = useState([]);
  const [locksLoading, setLocksLoading] = useState(false);

  const fetchQuizzes = async () => {
    setQuizzesLoading(true);
    try {
      const res = await adminAPI.getWebcamRequests(); // returns all quizzes
      if (res.success && res.data) {
        setQuizzes(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load quizzes.');
    } finally {
      setQuizzesLoading(false);
    }
  };

  const fetchLocks = async () => {
    setLocksLoading(true);
    try {
      const res = await adminAPI.getQuizLocks();
      if (res.success && res.data) {
        setLocks(res.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load locked quizzes queue.');
    } finally {
      setLocksLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'settings') {
      fetchQuizzes();
    } else {
      fetchLocks();
    }
  }, [activeTab]);

  const handleToggleWebcam = async (id, currentStatus) => {
    const targetStatus = !currentStatus;
    try {
      const res = await adminAPI.toggleWebcamRequest(id, targetStatus);
      if (res.success && res.data) {
        setQuizzes(prev => prev.map(q => q.id === id ? res.data : q));
        toast.success(`Webcam monitoring ${targetStatus ? 'ENABLED' : 'DISABLED'} successfully!`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update webcam status.');
    }
  };

  const handleUnlock = async (lockId) => {
    if (!window.confirm('Are you sure you want to unlock this quiz attempt for the trainee?')) return;
    try {
      const res = await adminAPI.unlockQuiz(lockId);
      if (res.success) {
        toast.success('Quiz attempt unlocked successfully. Trainee notified.');
        fetchLocks();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to unlock quiz.');
    }
  };

  const toggleExpand = (id) => {
    setExpandedQuiz(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-neutral-100 pb-4 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-3">
            <Camera className="w-8 h-8 text-primary" />
            Webcam Proctoring Manager
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Toggle webcam monitoring requirements on any quiz and manage locked quiz sessions for security violations.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('settings')}
          className={`py-2.5 px-5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'settings' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          Quiz Webcam Settings
        </button>
        <button
          onClick={() => setActiveTab('locks')}
          className={`py-2.5 px-5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'locks' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          Locked Quizzes Queue
          {locks.length > 0 && (
            <span className="bg-red-500 text-white rounded-full text-[9px] px-1.5 py-0.5">
              {locks.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab Content 1: settings */}
      {activeTab === 'settings' && (
        <>
          {quizzesLoading ? (
            <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>
          ) : quizzes.length === 0 ? (
            <div className="dashboard-card py-16 flex flex-col items-center justify-center text-center space-y-3">
              <CameraOff className="w-12 h-12 text-neutral-300 animate-pulse" />
              <h3 className="font-extrabold text-neutral-800 text-sm">No Quizzes Found</h3>
              <p className="text-xs text-neutral-500 max-w-sm">
                There are no quizzes created in the system yet. Ask trainers to compile syllabus quizzes first.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {quizzes.map((quiz) => {
                const isExpanded = !!expandedQuiz[quiz.id];
                const hasWebcam = quiz.webcam_required;
                const qCount = quiz.questions?.length || 0;

                return (
                  <div 
                    key={quiz.id} 
                    className={`dashboard-card border transition-all duration-300 ${
                      hasWebcam 
                        ? 'border-l-4 border-l-primary bg-orange-50/10 border-neutral-200' 
                        : 'border-neutral-200 hover:border-neutral-350'
                    }`}
                  >
                    {/* Main Card Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-extrabold text-neutral-900 text-sm">{quiz.title}</h2>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border ${
                            hasWebcam 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : 'bg-neutral-50 text-neutral-500 border-neutral-200'
                          }`}>
                            {hasWebcam ? 'Webcam Active' : 'No Webcam'}
                          </span>
                        </div>

                        <p className="text-[10px] text-neutral-400 font-semibold flex items-center gap-1.5 flex-wrap">
                          <BookOpen className="w-3.5 h-3.5" />
                          {quiz.module?.program?.title || 'Unknown Program'} &nbsp;•&nbsp; {quiz.module?.title || 'General'}
                        </p>

                        <div className="flex items-center gap-4 text-[10px] text-neutral-500 font-semibold pt-1">
                          <span>Questions: <strong className="text-neutral-700">{qCount}</strong></span>
                          <span>Pass threshold: <strong className="text-neutral-700">{quiz.pass_score} pts</strong></span>
                          {quiz.createdBy && (
                            <span>By: <strong className="text-neutral-700">{quiz.createdBy.name}</strong></span>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-neutral-100">
                        {/* Inline Cams Toggle Switch */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Webcam Proctoring</span>
                          <button
                            onClick={() => handleToggleWebcam(quiz.id, hasWebcam)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              hasWebcam ? 'bg-primary' : 'bg-neutral-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                hasWebcam ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Expand Questions Button */}
                        <button
                          onClick={() => toggleExpand(quiz.id)}
                          className="btn-secondary py-1.5 px-3 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                        >
                          {isExpanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {isExpanded ? 'Hide Details' : 'View QA'}
                        </button>
                      </div>
                    </div>

                    {/* Expanded: Questions and Answers List */}
                    {isExpanded && (
                      <div className="mt-5 pt-5 border-t border-neutral-150 space-y-4 animate-fade-in">
                        <div className="flex items-center justify-between">
                          <h4 className="font-extrabold text-neutral-800 text-[10px] uppercase tracking-widest">
                            Quiz Syllabus Q&amp;A Sheet
                          </h4>
                          <span className="text-[9px] text-neutral-400 font-semibold italic">
                            Click "View QA" to close sheet review
                          </span>
                        </div>

                        {qCount === 0 ? (
                          <p className="text-xs text-neutral-400 italic py-2">No compiled questions in this quiz.</p>
                        ) : (
                          <div className="space-y-3">
                            {quiz.questions.map((q, idx) => {
                              const options = q.options ? (typeof q.options === 'string' ? JSON.parse(q.options) : q.options) : null;
                              return (
                                <div key={q.id} className="bg-neutral-50 border border-neutral-200/60 rounded-2xl p-4 space-y-3">
                                  <div className="flex items-start gap-2.5">
                                    <span className="w-5 h-5 bg-neutral-200 text-neutral-700 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                                      {idx + 1}
                                    </span>
                                    <div>
                                      <span className="font-bold text-neutral-800 text-xs block leading-relaxed">{q.question_text}</span>
                                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mt-1 block">
                                        Format: {q.question_type?.replace(/_/g, ' ')} &nbsp;•&nbsp; Weight: {q.points}pts
                                      </span>
                                    </div>
                                  </div>

                                  {options ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-7">
                                      {Object.entries(options).map(([key, val]) => {
                                        const isCorrect = q.correct_answer === key;
                                        return (
                                          <div 
                                            key={key} 
                                            className={`flex items-center justify-between p-2.5 rounded-xl border text-[11px] font-semibold ${
                                              isCorrect 
                                                ? 'bg-green-50 border-green-200 text-green-800' 
                                                : 'bg-white border-neutral-200 text-neutral-600'
                                            }`}
                                          >
                                            <span>{key}. {val}</span>
                                            {isCorrect && (
                                              <span className="bg-green-600 text-white rounded-full p-0.5">
                                                <Check className="w-2.5 h-2.5" />
                                              </span>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="pl-7">
                                      <div className="inline-flex gap-2">
                                        <span className="text-[11px] font-bold text-neutral-500">Correct Answer:</span>
                                        <span className="font-bold px-2 py-0.5 rounded-lg text-green-700 bg-green-100">
                                          {q.correct_answer}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tab Content 2: Locks Queue */}
      {activeTab === 'locks' && (
        <>
          {locksLoading ? (
            <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>
          ) : locks.length === 0 ? (
            <div className="dashboard-card py-16 flex flex-col items-center justify-center text-center space-y-3">
              <Check className="w-12 h-12 text-green-500 bg-green-50 p-2.5 rounded-full shadow" />
              <h3 className="font-extrabold text-neutral-800 text-sm">Secure and Lock Free</h3>
              <p className="text-xs text-neutral-500 max-w-sm">
                No quiz accounts are currently locked due to proctoring or security violations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in">
              {locks.map((lock) => (
                <div key={lock.id} className="dashboard-card border border-red-100 bg-red-50/5 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-red-500 bg-red-150 px-2 py-0.5 rounded">
                          Violations Lock
                        </span>
                        <h3 className="font-extrabold text-neutral-800 text-sm mt-2">{lock.assessment?.title}</h3>
                      </div>
                      <ShieldAlert className="w-7 h-7 text-red-500" />
                    </div>

                    <div className="bg-white rounded-xl p-3 border border-neutral-100 text-xs space-y-2">
                      <div className="flex items-center gap-1.5 text-neutral-700">
                        <Users className="w-4 h-4 text-neutral-400" />
                        <span className="font-bold text-neutral-800">Trainee Name:</span> {lock.user?.name}
                      </div>
                      <div className="text-[11px] text-neutral-400 font-semibold pl-5">
                        Email: {lock.user?.email} &nbsp;|&nbsp; ID: {lock.user?.employee_id || 'N/A'}
                      </div>
                      <div className="flex items-center gap-1.5 text-neutral-700 pt-1">
                        <Clock className="w-4 h-4 text-neutral-400" />
                        <span className="font-bold text-neutral-800">Locked At:</span> {new Date(lock.locked_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-neutral-100 mt-4">
                    <button
                      onClick={() => handleUnlock(lock.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
                    >
                      <Unlock className="w-4 h-4" /> Authorize &amp; Unlock Quiz
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WebcamApprovals;
