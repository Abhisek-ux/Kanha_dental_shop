import { useState, useEffect } from 'react';
import { Star, Edit2, Trash2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export default function ProductReviews({ productId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ total: 0, distribution: {} });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ rating: 5, title: '', comment: '' });

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      const { data } = await api.get(`/reviews/product/${productId}`);
      setReviews(data.reviews || data.data?.reviews || []);
      setStats({
        total: data.total || data.data?.total || 0,
        distribution: (data.distribution || data.data?.distribution || []).reduce((acc, d) => ({ ...acc, [d._id]: d.count }), {}),
      });
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        productId,
        ...formData,
      });
      toast.success('Review submitted successfully!');
      setShowForm(false);
      setFormData({ rating: 5, title: '', comment: '' });
      fetchReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review deleted');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to delete review');
    }
  };

  const StarRating = ({ rating, size = 16, interactive = false, onChange }) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onChange && onChange(star)}
            className={interactive ? 'cursor-pointer' : 'cursor-default'}
            disabled={!interactive}
          >
            <Star
              size={size}
              className={`${
                star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              } transition-colors`}
            />
          </button>
        ))}
      </div>
    );
  };

  const RatingBar = ({ stars, count, total }) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-600 w-8">{stars} ★</span>
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-400 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-xs text-slate-500 w-8 text-right">{count || 0}</span>
      </div>
    );
  };

  if (loading) {
    return <div className="text-center py-8 text-slate-400">Loading reviews...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="text-center p-6 bg-slate-50 rounded-xl">
          <div className="text-4xl font-bold text-slate-800 mb-2">
            {stats.total > 0
              ? (
                  Object.entries(stats.distribution).reduce(
                    (acc, [rating, count]) => acc + rating * count,
                    0
                  ) / stats.total
                ).toFixed(1)
              : '0.0'}
          </div>
          <StarRating
            rating={
              stats.total > 0
                ? Math.round(
                    Object.entries(stats.distribution).reduce(
                      (acc, [rating, count]) => acc + rating * count,
                      0
                    ) / stats.total
                  )
                : 0
            }
            size={20}
          />
          <div className="text-sm text-slate-500 mt-2">{stats.total} reviews</div>
        </div>

        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => (
            <RatingBar
              key={stars}
              stars={stars}
              count={stats.distribution[stars] || 0}
              total={stats.total}
            />
          ))}
        </div>
      </div>

      {/* Write Review Button */}
      {user && !showForm && (
        <button onClick={() => setShowForm(true)} className="btn-primary w-full">
          Write a Review
        </button>
      )}

      {/* Review Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800">Write Your Review</h3>

          <div>
            <label className="block text-sm text-slate-600 mb-2">Your Rating</label>
            <StarRating
              rating={formData.rating}
              size={24}
              interactive
              onChange={(rating) => setFormData({ ...formData, rating })}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="Sum up your review..."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Review</label>
            <textarea
              className="input-field"
              rows={4}
              placeholder="Share your experience..."
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              maxLength={500}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Submit Review
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            No reviews yet. Be the first to review!
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold">
                    {review.user?.avatar || review.user?.name?.[0] || 'U'}
                  </div>
                  <div>
                    <div className="font-medium text-slate-800 flex items-center gap-2">
                      {review.user?.name || 'Anonymous'}
                      {review.isVerified && (
                        <CheckCircle size={14} className="text-teal-500" title="Verified Purchase" />
                      )}
                    </div>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">
                    {new Date(review.createdAt).toLocaleDateString('en-IN')}
                  </span>
                  {user?._id === review.user?._id && (
                    <button
                      onClick={() => handleDelete(review._id)}
                      className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {review.title && (
                <h4 className="font-semibold text-slate-800 mb-2">{review.title}</h4>
              )}
              {review.comment && <p className="text-slate-600 text-sm">{review.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
