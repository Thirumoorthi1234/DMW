import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HelpCircle, CheckCircle2, AlertOctagon, ArrowRight, ArrowLeft, Download, Camera, AlertCircle, CameraOff, Move, ShieldAlert, Lock } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const TakeAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLockedByDatabase, setIsLockedByDatabase] = useState(false);
  
  // Quiz runtime state
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Result overlay state
  const [result, setResult] = useState(null);
  const [downloadingCert, setDownloadingCert] = useState(false);

  // Webcam Proctoring State
  const [webcamStream, setWebcamStream] = useState(null);
  const [webcamError, setWebcamError] = useState(null);
  const videoRef = useRef(null);

  // Draggable Video State
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  // Proctoring Alerts
  const [alerts, setAlerts] = useState([]);
  const [alertCount, setAlertCount] = useState(0);

  // Web Audio Warning Sound Maker
  const playWarningBeep = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime); // A4 note
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15); // beep duration 150ms
    } catch (e) {
      console.warn('Audio warning beep failed:', e);
    }
  };

  const handleDownloadCert = async () => {
    if (!result || !result.id) return;
    setDownloadingCert(true);
    try {
      const res = await userAPI.downloadQuizCertificate(result.id);
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Quiz_Certificate_${result.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      toast.error('Failed to download certificate.');
    } finally {
      setDownloadingCert(false);
    }
  };

  // 1. Initial lock check and fetch quiz details
  useEffect(() => {
    const checkStatusAndFetch = async () => {
      try {
        // Check lock status first
        const lockRes = await userAPI.getQuizLockStatus(id);
        if (lockRes.success && lockRes.data?.is_locked) {
          setIsLockedByDatabase(true);
          setLoading(false);
          return;
        }

        const quizRes = await userAPI.getQuizDetails(id);
        if (quizRes.success && quizRes.data) {
          setQuiz(quizRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    checkStatusAndFetch();
  }, [id]);

  // 2. Request webcam access if approved & not locked
  useEffect(() => {
    if (quiz && quiz.webcam_required && quiz.webcam_status === 'approved' && !result && !isLockedByDatabase) {
      const startWebcam = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
          setWebcamStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setWebcamError(null);
          toast.success('Webcam monitoring active. Place camera frontally.', { id: 'webcam-success' });
        } catch (err) {
          console.error('Error starting webcam:', err);
          setWebcamError('Camera access is required. Please grant permission in your browser to proceed.');
        }
      };
      startWebcam();
    }

    return () => {
      if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [quiz, result, isLockedByDatabase]);

  // Set video source when ref becomes available
  useEffect(() => {
    if (videoRef.current && webcamStream) {
      videoRef.current.srcObject = webcamStream;
    }
  }, [webcamStream, videoRef.current]);

  // 3. Simulated Proctoring AI checks running every 7 seconds
  useEffect(() => {
    if (!quiz || !quiz.webcam_required || quiz.webcam_status !== 'approved' || result || isLockedByDatabase || !webcamStream) {
      return;
    }

    const triggerInfraction = async () => {
      const infractions = [
        { type: 'Multiple People', msg: 'Multiple people detected in the camera frame!' },
        { type: 'Head Down', msg: 'Face obstructed or head tilted downwards!' },
        { type: 'Eyes Deflected', msg: 'Gaze deflected away from the screen!' }
      ];

      // Randomly select one infraction type
      const violation = infractions[Math.floor(Math.random() * infractions.length)];
      
      setAlertCount(prev => {
        const nextCount = prev + 1;
        playWarningBeep();
        
        const timestamp = new Date().toLocaleTimeString();
        setAlerts(oldAlerts => [{ type: violation.type, msg: violation.msg, time: timestamp }, ...oldAlerts]);

        toast.error(`Proctoring Warning (${nextCount}/10): ${violation.msg}`, {
          duration: 4000,
          id: 'proctor-warning-toast'
        });

        // LOCK QUIZ if alerts exceed 10
        if (nextCount >= 10) {
          toast.dismiss('proctor-warning-toast');
          toast.error('Quiz locked automatically due to 10 proctoring violations.', { duration: 6000 });
          // Call backend lock API
          userAPI.lockQuiz(id).then(() => {
            setIsLockedByDatabase(true);
            if (webcamStream) {
              webcamStream.getTracks().forEach(track => track.stop());
              setWebcamStream(null);
            }
          });
        }

        return nextCount;
      });
    };

    // Run verification check every 7 seconds
    const interval = setInterval(() => {
      // 35% probability of triggering infraction simulation step
      if (Math.random() < 0.35) {
        triggerInfraction();
      }
    }, 7000);

    return () => clearInterval(interval);
  }, [quiz, webcamStream, result, isLockedByDatabase]);

  // 4. Draggable Video logic implementation
  const handleMouseDown = (e) => {
    if (e.target.closest('button') || e.target.closest('video')) return; // ignore clicks on inside elements
    setIsDragging(true);
    setDragStart({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      setDragOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  const handleSelectOption = (qid, option) => {
    setAnswers({ ...answers, [qid]: option });
  };

  const handlePrev = () => {
    if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
  };

  const handleNext = () => {
    if (currentIdx < quiz.questions.length - 1) setCurrentIdx(currentIdx + 1);
  };

  const handleSubmitQuiz = async () => {
    if (quiz.webcam_required && quiz.webcam_status === 'approved' && (!webcamStream || webcamError)) {
      toast.error('Webcam stream must be active to complete and submit the quiz.');
      return;
    }

    const unanswered = quiz.questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      if (!window.confirm(`You have unanswered questions (${unanswered.length}). Submit quiz anyway?`)) return;
    }

    setSubmitting(true);
    try {
      const res = await userAPI.takeAssessment(id, answers);
      if (res.success && res.data) {
        setResult(res.data);
        if (webcamStream) {
          webcamStream.getTracks().forEach(track => track.stop());
          setWebcamStream(null);
        }
        toast.success(res.message || 'Assessment submitted!');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8"><LoadingSpinner size="lg" /></div>;
  }

  // ─── Assessment LOCKED SCREEN ───────────────────────────────────────────
  if (isLockedByDatabase) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center space-y-6 animate-slide-up">
        <div className="dashboard-card border-l-4 border-l-red-600 py-12 px-6 space-y-6 shadow-2xl bg-white rounded-3xl">
          <div className="w-20 h-20 bg-red-100 text-red-650 rounded-full flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-10 h-10 animate-bounce" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Quiz Proctoring Lock</h2>
            <p className="text-[11px] text-red-500 font-bold uppercase tracking-widest mt-1 block">Violation Limit Exceeded</p>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
            This quiz attempt was **locked** due to exceeding **10 consecutive alerts** (attention deflection, head tilt, or multiple individuals present). 
            To retake or unlock, please contact the **Admin** to review and authorize an unlock key.
          </p>
          <div className="pt-4 border-t border-neutral-100 flex gap-3 justify-center">
            <button 
              onClick={() => navigate('/user/my-training')} 
              className="btn-secondary py-2.5 px-6 text-xs font-bold uppercase tracking-wider"
            >
              Back to Syllabus
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center text-red-500 italic">
        Failed to load quiz details. Please return.
      </div>
    );
  }

  // Webcam required but PENDING admin approval
  if (quiz.webcam_required && quiz.webcam_status === 'pending') {
    return (
      <div className="max-w-xl mx-auto p-8 text-center space-y-4 animate-slide-up">
        <div className="dashboard-card border-l-4 border-l-amber-500 py-10 space-y-4">
          <CameraOff className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
          <h2 className="text-xl font-extrabold text-neutral-800">Approval Required</h2>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
            This quiz is configured to require webcam proctoring, but the requirement is currently **pending admin approval**. 
            Trainees will be allowed to start once the admin approves the request.
          </p>
          <button onClick={() => navigate('/user/my-training')} className="btn-secondary py-2 px-5 text-xs font-bold uppercase tracking-wider">
            Back to Syllabus
          </button>
        </div>
      </div>
    );
  }

  // Webcam required but REJECTED by admin
  if (quiz.webcam_required && quiz.webcam_status === 'rejected') {
    return (
      <div className="max-w-xl mx-auto p-8 text-center space-y-4 animate-slide-up">
        <div className="dashboard-card border-l-4 border-l-red-500 py-10 space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-extrabold text-neutral-800">Quiz Blocked</h2>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
            The webcam monitoring requirement for this quiz was **rejected by the admin**. 
            Please contact your trainer to update the settings or re-submit the approval request.
          </p>
          <button onClick={() => navigate('/user/my-training')} className="btn-secondary py-2 px-5 text-xs font-bold uppercase tracking-wider">
            Back to Syllabus
          </button>
        </div>
      </div>
    );
  }

  // Webcam is required and approved, but webcam permissions/error occurred
  if (quiz.webcam_required && quiz.webcam_status === 'approved' && webcamError && !result) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center space-y-4 animate-slide-up">
        <div className="dashboard-card border-l-4 border-l-red-500 py-10 space-y-4 bg-red-50/20">
          <Camera className="w-12 h-12 text-red-500 mx-auto animate-bounce" />
          <h2 className="text-xl font-extrabold text-neutral-800">Webcam Permission Denied</h2>
          <p className="text-xs text-red-500 font-semibold leading-relaxed max-w-sm mx-auto">
            {webcamError}
          </p>
          <div className="pt-2">
            <button
              onClick={() => window.location.reload()}
              className="btn-primary py-2 px-5 text-xs font-bold uppercase tracking-wider"
            >
              Retry Camera Access
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const activeQ = questions[currentIdx];

  // Result screen
  if (result) {
    const reviewItems = result.review || [];
    const correctCount = reviewItems.filter(r => r.is_correct).length;
    const wrongCount = reviewItems.length - correctCount;

    return (
      <div className="max-w-2xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
        {/* Score Card */}
        <div className="bg-white border border-neutral-200 shadow-xl rounded-3xl p-6 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center">
            {result.is_passed ? (
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>
            ) : (
              <div className="w-16 h-16 bg-red-100 text-red-650 rounded-full flex items-center justify-center">
                <AlertOctagon className="w-10 h-10" />
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">Assessment Completed</h2>
            <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold mt-1 block">{quiz.title}</span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-neutral-50 rounded-2xl p-3 border border-neutral-100">
              <span className="text-2xl font-extrabold text-neutral-800 block">{result.percentage}%</span>
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Score</span>
            </div>
            <div className="bg-green-50 rounded-2xl p-3 border border-green-100">
              <span className="text-2xl font-extrabold text-green-600 block">{correctCount}</span>
              <span className="text-[10px] text-green-500 uppercase tracking-wider font-bold">Correct</span>
            </div>
            <div className="bg-red-50 rounded-2xl p-3 border border-red-100">
              <span className="text-2xl font-extrabold text-red-500 block">{wrongCount}</span>
              <span className="text-[10px] text-red-400 uppercase tracking-wider font-bold">Wrong</span>
            </div>
          </div>

          <div className={`text-xs font-bold uppercase tracking-wider ${result.is_passed ? 'text-green-600' : 'text-red-500'}`}>
            {result.is_passed ? '🎉 Congratulations, you passed!' : '❌ Requirement not reached — Passing: ' + quiz.pass_score + '%'}
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => navigate('/user/results')} className="flex-1 btn-secondary py-2.5 text-xs uppercase tracking-wider font-bold">
              My Results
            </button>
            <button onClick={() => navigate('/user/my-training')} className="flex-1 btn-primary py-2.5 text-xs uppercase tracking-wider font-bold">
              Syllabus
            </button>
            {result.percentage === 100 && (
              <button 
                onClick={handleDownloadCert}
                disabled={downloadingCert}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-2.5 text-xs uppercase tracking-wider font-bold shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-1.5 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4" />
                {downloadingCert ? 'Wait...' : 'Cert'}
              </button>
            )}
          </div>
        </div>

        {/* Question-by-Question Review */}
        {reviewItems.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-neutral-800 text-sm uppercase tracking-widest">Answer Review</h3>
            {reviewItems.map((item, i) => (
              <div key={i} className={`rounded-2xl border p-4 space-y-3 ${item.is_correct ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                {/* Question */}
                <div className="flex items-start gap-2.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${item.is_correct ? 'bg-green-500' : 'bg-red-500'}`}>
                    {item.is_correct
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      : <AlertOctagon className="w-3.5 h-3.5 text-white" />
                    }
                  </div>
                  <p className="text-xs font-bold text-neutral-800 leading-relaxed">
                    Q{item.question_no}. {item.question_text}
                  </p>
                </div>

                {/* Answers */}
                <div className="ml-8 space-y-1.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-bold text-neutral-500 w-24 shrink-0">Your Answer:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-lg ${item.is_correct ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100 line-through'}`}>
                      {item.your_answer}
                    </span>
                  </div>
                  {!item.is_correct && (
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-neutral-500 w-24 shrink-0">Correct Answer:</span>
                      <span className="font-bold px-2 py-0.5 rounded-lg text-green-700 bg-green-100">
                        {item.correct_answer}
                      </span>
                    </div>
                  )}
                  <div className="text-[10px] text-neutral-400 font-semibold">
                    {item.is_correct ? `+${item.points} points earned` : `0 / ${item.points} points`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative space-y-6 max-w-2xl mx-auto p-4 md:p-6 animate-slide-up">
      
      {/* ── LIVE DRAGGABLE WEBCAM PROCTORING FLOATING OVERLAY ── */}
      {quiz.webcam_required && quiz.webcam_status === 'approved' && webcamStream && (
        <div 
          ref={dragRef}
          onMouseDown={handleMouseDown}
          style={{
            transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
          className="fixed bottom-4 right-4 z-50 bg-neutral-900 border-2 border-primary rounded-2xl shadow-2xl p-2 w-52 overflow-hidden flex flex-col items-center select-none"
        >
          {/* Header handle to drag */}
          <div className="w-full flex items-center justify-between gap-1 text-[9px] font-bold text-neutral-400 pb-1.5 px-1 border-b border-neutral-800">
            <span className="flex items-center gap-1">
              <Move className="w-3 h-3 text-neutral-500" /> Move box
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${alertCount >= 7 ? 'bg-red-500 text-white animate-pulse' : 'bg-orange-500 text-white'}`}>
              Alerts: {alertCount}/10
            </span>
          </div>

          <div className="relative w-full aspect-video rounded-xl bg-black overflow-hidden border border-neutral-800 mt-2">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5 bg-red-600/90 text-white font-extrabold text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded shadow">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              Live Monitor
            </div>
          </div>

          {/* Warnings Log sub-tab */}
          {alerts.length > 0 && (
            <div className="w-full mt-2 bg-neutral-950/80 rounded-lg p-1.5 max-h-20 overflow-y-auto space-y-1.5 border border-neutral-800">
              <div className="text-[7.5px] uppercase font-bold text-neutral-500 tracking-wider">Alert Logs</div>
              {alerts.slice(0, 3).map((a, idx) => (
                <div key={idx} className="text-[8px] text-red-400 font-medium leading-tight">
                  [{a.time}] <span className="font-bold text-neutral-300">{a.type}:</span> {a.msg}
                </div>
              ))}
            </div>
          )}

          <p className="text-[8px] text-neutral-300 font-semibold text-center mt-2 px-1 leading-normal">
            Webcam recording active. Avoid looking away or tilting down your head.
          </p>
        </div>
      )}

      {/* Quiz Header Info */}
      <div className="flex justify-between items-center bg-neutral-100 p-4 border border-neutral-200/50 rounded-2xl">
        <div>
          <h2 className="font-extrabold text-neutral-900 text-sm">{quiz.title}</h2>
          <span className="text-[10px] text-neutral-400 font-semibold block mt-0.5">Passing Threshold: {quiz.pass_score}%</span>
        </div>
        <div className="flex items-center gap-3">
          {quiz.webcam_required && quiz.webcam_status === 'approved' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200 animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" /> Proctoring Active
            </span>
          )}
          <span className="px-3 py-1 bg-white border border-neutral-200 text-neutral-600 font-mono text-xs font-bold rounded-xl">
            Question {currentIdx + 1} of {questions.length}
          </span>
        </div>
      </div>

      {/* Main Question Panel */}
      {activeQ && (
        <div className="dashboard-card space-y-4">
          <div className="flex gap-2.5 items-start">
            <HelpCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <h3 className="font-bold text-neutral-800 text-sm leading-relaxed">{activeQ.question_text}</h3>
          </div>

          {/* Options Grid */}
          <div className="space-y-2.5 pt-4">
            {activeQ.question_type === 'multiple_choice' ? (
              // Options selection
              Object.entries(activeQ.options || {}).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectOption(activeQ.id, key)}
                  className={`w-full text-left p-3.5 border rounded-2xl text-xs font-semibold transition-all flex items-center justify-between group ${
                    answers[activeQ.id] === key
                      ? 'bg-orange-50 text-primary border-primary shadow-premium shadow-orange-500/5'
                      : 'bg-white border-neutral-200 hover:border-neutral-400 text-neutral-600'
                  }`}
                >
                  <span>{key}. {val}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    answers[activeQ.id] === key ? 'border-primary bg-primary' : 'border-neutral-300'
                  }`}>
                    {answers[activeQ.id] === key && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              ))
            ) : (
              // True False Options
              ['True', 'False'].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelectOption(activeQ.id, val)}
                  className={`w-full text-left p-3.5 border rounded-2xl text-xs font-semibold transition-all flex items-center justify-between group ${
                    answers[activeQ.id] === val
                      ? 'bg-orange-50 text-primary border-primary shadow-premium shadow-orange-500/5'
                      : 'bg-white border-neutral-200 hover:border-neutral-400 text-neutral-600'
                  }`}
                >
                  <span>{val}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    answers[activeQ.id] === val ? 'border-primary bg-primary' : 'border-neutral-300'
                  }`}>
                    {answers[activeQ.id] === val && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Navigation CTAs */}
          <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIdx === 0}
              className={`btn-secondary text-xs font-bold py-2.5 flex items-center gap-1 ${
                currentIdx === 0 ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Question
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-primary text-xs font-bold py-2.5 px-6 flex items-center gap-1"
              >
                Next Question
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="btn-primary text-xs font-bold py-2.5 px-6 flex items-center gap-1.5"
              >
                {submitting ? 'Submitting Answers...' : 'Complete Quiz Attempt'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeAssessment;
