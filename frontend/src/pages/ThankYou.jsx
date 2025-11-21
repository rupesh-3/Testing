import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ThankYou = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { slamId } = location.state || {};
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const ratings = [
    { emoji: "😍", label: "Loved it", value: "happy" },
    { emoji: "😊", label: "Good", value: "satisfied" },
    { emoji: "😐", label: "Okay", value: "neutral" },
    { emoji: "😕", label: "Meh", value: "disappointed" },
    { emoji: "😡", label: "Poor", value: "angry" },
  ];

  const handleSubmitFeedback = async () => {
    if (!rating) {
      toast.error("Please select a rating");
      return;
    }

    try {
      await axios.post(`${API}/feedback`, {
        slam_entry_id: slamId,
        rating,
        comment: comment.trim() || null,
      });
      setSubmitted(true);
      toast.success("Thank you for your feedback!");
    } catch (error) {
      toast.error("Failed to submit feedback");
    }
  };

  return (
    <div className="min-h-screen gradient-warm paper-texture flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        {!submitted ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-amber-200 shadow-xl animate-fadeIn" data-testid="feedback-form">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">❤️</div>
              <h1 className="text-3xl font-playfair font-bold text-amber-900 mb-2">
                Your slam is now part of this Rememry
              </h1>
              <p className="text-amber-700">
                Thank you for adding a beautiful memory!
              </p>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-medium text-amber-900 mb-4 text-center">
                How was your experience?
              </h3>
              <div className="flex justify-center gap-4">
                {ratings.map((r) => (
                  <button
                    key={r.value}
                    data-testid={`rating-${r.value}`}
                    onClick={() => setRating(r.value)}
                    className={`flex flex-col items-center p-3 rounded-xl transition-all ${
                      rating === r.value
                        ? "bg-gradient-to-br from-rose-200 to-orange-200 scale-110 shadow-lg"
                        : "bg-amber-50 hover:bg-amber-100"
                    }`}
                  >
                    <span className="text-3xl mb-1">{r.emoji}</span>
                    <span className="text-xs text-amber-800">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-amber-900 mb-2">
                Any comments? (Optional)
              </label>
              <Textarea
                data-testid="feedback-comment-input"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900 resize-none"
              />
            </div>

            <Button
              data-testid="submit-feedback-btn"
              onClick={handleSubmitFeedback}
              disabled={!rating}
              className="w-full bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white py-6 rounded-xl retro-btn"
            >
              Submit Feedback
            </Button>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-amber-200 shadow-xl text-center animate-fadeIn">
            <div className="text-6xl mb-4">✨</div>
            <h1 className="text-3xl font-playfair font-bold text-amber-900 mb-2">
              All Done!
            </h1>
            <p className="text-amber-700 mb-6">
              Your feedback has been recorded. This memory will be treasured forever.
            </p>
            <Button
              data-testid="close-btn"
              onClick={() => window.close()}
              className="bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white retro-btn"
            >
              Close
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThankYou;
