import { useState, useEffect } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function QAInbox() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const [answering, setAnswering] = useState(null); // question id currently being answered
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const { data } = await api.get('/questions/unanswered');
      setQuestions(data.questions || data.data?.questions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAnswerBox = (q) => { setAnswering(q._id); setAnswerText(''); };

  const handleSubmitAnswer = async (id) => {
    if (!answerText.trim()) return;
    setSubmitting(true);
    try {
      await api.put(`/questions/${id}/answer`, { answer: answerText.trim() });
      toast.success('Answer posted');
      setQuestions(prev => prev.filter(q => q._id !== id));
      setAnswering(null);
    } catch (err) {
      toast.error('Could not post answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || questions.length === 0) return null;

  return (
    <div className="card overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
        <span className="font-semibold text-slate-800 flex items-center gap-2">
          <HelpCircle size={18} className="text-amber-500" />
          {questions.length} Unanswered Customer Question{questions.length !== 1 ? 's' : ''}
        </span>
        {expanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
      </button>

      {expanded && (
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {questions.map(q => (
            <div key={q._id} className="p-4">
              <div className="flex items-center gap-2 mb-1">
                {q.product?.image && <img src={q.product.image} alt="" className="w-8 h-8 rounded-lg object-cover" />}
                <span className="text-xs font-medium text-slate-500">{q.product?.name}</span>
              </div>
              <p className="text-sm text-slate-800 mb-1">{q.question}</p>
              <p className="text-xs text-slate-400 mb-2">
                Asked by {q.user?.name || 'Anonymous'} · {new Date(q.createdAt).toLocaleDateString('en-IN')}
              </p>

              {answering === q._id ? (
                <div className="space-y-2">
                  <textarea
                    className="input-field text-sm"
                    rows={2}
                    placeholder="Type your answer..."
                    value={answerText}
                    onChange={e => setAnswerText(e.target.value)}
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setAnswering(null)} className="btn-outline text-xs py-1.5 px-3">Cancel</button>
                    <button onClick={() => handleSubmitAnswer(q._id)} disabled={submitting} className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60">
                      {submitting ? 'Posting...' : 'Post Answer'}
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => openAnswerBox(q)} className="text-xs text-sky-600 hover:text-sky-700 font-medium">
                  Answer this question
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
