import { useState, useEffect } from 'react';
import { HelpCircle, MessageCircle, Trash2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export default function ProductQA({ productId }) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const fetchQuestions = async () => {
    try {
      const { data } = await api.get(`/questions/product/${productId}`);
      setQuestions(data.questions || data.data?.questions || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/questions', { productId, question: questionText.trim() });
      toast.success('Question submitted! Our team will answer soon.');
      setQuestionText('');
      setShowForm(false);
      fetchQuestions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit question');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      toast.success('Question deleted');
      fetchQuestions();
    } catch (err) {
      toast.error('Could not delete question');
    }
  };

  if (loading) return <div className="text-center py-8 text-slate-400">Loading questions...</div>;

  return (
    <div className="space-y-6">
      {user && !showForm && (
        <button onClick={() => setShowForm(true)} className="btn-primary w-full flex items-center justify-center gap-2">
          <HelpCircle size={16} /> Ask a Question
        </button>
      )}

      {!user && (
        <p className="text-sm text-slate-500 text-center py-2">Sign in to ask a question about this product.</p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-3">
          <h3 className="font-semibold text-slate-800">Ask a Question</h3>
          <textarea
            className="input-field"
            rows={3}
            placeholder="e.g. Does this fit an NSK handpiece?"
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            maxLength={300}
            required
          />
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {questions.length === 0 ? (
          <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-2">
            <MessageCircle size={28} className="opacity-50" />
            No questions yet. Be the first to ask!
          </div>
        ) : (
          questions.map(q => (
            <div key={q._id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-9 h-9 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold shrink-0">
                    {q.user?.avatar || q.user?.name?.[0] || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800 text-sm">{q.question}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {q.user?.name || 'Anonymous'} · {new Date(q.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
                {user?._id === q.user?._id && (
                  <button onClick={() => handleDelete(q._id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg shrink-0">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {q.answer ? (
                <div className="mt-3 ml-12 pl-3 border-l-2 border-teal-200">
                  <p className="text-sm text-slate-600">{q.answer}</p>
                  <p className="text-xs text-teal-600 font-medium mt-1 flex items-center gap-1">
                    <CheckCircle size={12} /> Answered by {q.answeredBy?.name || 'Kanha Dental Team'}
                  </p>
                </div>
              ) : (
                <p className="mt-3 ml-12 text-xs text-amber-600 italic">Awaiting an answer from our team...</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
