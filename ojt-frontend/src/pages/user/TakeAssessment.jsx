import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HelpCircle, CheckCircle2, AlertOctagon, ArrowRight, ArrowLeft, Download } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const TakeAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Quiz runtime state
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Result overlay state
  const [result, setResult] = useState(null);
  const [downloadingCert, setDownloadingCert] = useState(false);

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

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await userAPI.getQuizDetails(id);
        if (res.success && res.data) {
          setQuiz(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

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
    // Check if all questions are filled out
    const unanswered = quiz.questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      if (!window.confirm(`You have unanswered questions (${unanswered.length}). Submit quiz anyway?`)) return;
    }

    setSubmitting(true);
    try {
      const res = await userAPI.takeAssessment(id, answers);
      if (res.success && res.data) {
        setResult(res.data);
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

  if (!quiz) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center text-red-500 italic">
        Failed to load quiz details. Please return.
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
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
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
    <div className="space-y-6 max-w-2xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Quiz Header Info */}
      <div className="flex justify-between items-center bg-neutral-100 p-4 border border-neutral-200/50 rounded-2xl">
        <div>
          <h2 className="font-extrabold text-neutral-900 text-sm">{quiz.title}</h2>
          <span className="text-[10px] text-neutral-400 font-semibold block mt-0.5">Passing Threshold: {quiz.pass_score}%</span>
        </div>
        <span className="px-3 py-1 bg-white border border-neutral-200 text-neutral-600 font-mono text-xs font-bold rounded-xl">
          Question {currentIdx + 1} of {questions.length}
        </span>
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
