import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles, Music, Heart, Smile, MessageCircle } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SlamView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [slam, setSlam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlam();
  }, [id]);

  const fetchSlam = async () => {
    try {
      const response = await axios.get(`${API}/slams/${id}`);
      setSlam(response.data);
    } catch (error) {
      toast.error("Failed to load slam entry");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const getThemeStyles = (theme) => {
    switch (theme) {
      case "polaroid":
        return "bg-white p-6 pb-16 shadow-2xl";
      case "cassette":
        return "bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100";
      case "diary":
        return "bg-amber-50 border-l-8 border-rose-400";
      case "scrapbook":
        return "bg-gradient-to-br from-blue-50 via-pink-50 to-yellow-50";
      default:
        return "bg-gradient-to-br from-amber-50 to-rose-50 notebook-lines";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-warm flex items-center justify-center">
        <div className="text-lg text-amber-700">Loading memory...</div>
      </div>
    );
  }

  if (!slam) return null;

  return (
    <div className="min-h-screen gradient-warm paper-texture py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Button
          data-testid="back-to-home-btn"
          onClick={() => navigate("/")}
          variant="ghost"
          className="mb-6 text-amber-700 hover:text-amber-900 hover:bg-amber-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Slam Book
        </Button>

        <div className={`${getThemeStyles(slam.theme)} rounded-2xl p-8 border-2 border-amber-200 shadow-2xl animate-fadeIn`} data-testid="slam-view-card">
          {/* Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-amber-200">
            <div className="text-5xl mb-3">
              {slam.theme === "polaroid" ? "📷" :
               slam.theme === "cassette" ? "📼" :
               slam.theme === "diary" ? "📔" :
               slam.theme === "scrapbook" ? "✂️" : "📝"}
            </div>
            <h1 className="text-4xl font-playfair font-bold text-amber-900 mb-2" data-testid="slam-friend-name">
              {slam.friend_name}
            </h1>
            <p className="text-sm text-amber-600">
              {new Date(slam.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Vibe Summary */}
          {slam.vibe_summary && (
            <div className="bg-gradient-to-r from-rose-100/80 to-orange-100/80 rounded-xl p-5 mb-8 border-2 border-rose-200" data-testid="vibe-summary">
              <div className="flex items-start gap-3">
                <Sparkles className="w-6 h-6 text-rose-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-medium text-rose-900 mb-1">AI Vibe Summary</h3>
                  <p className="text-amber-800 italic">{slam.vibe_summary}</p>
                </div>
              </div>
            </div>
          )}

          {/* Content Sections */}
          <div className="space-y-6">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-5 border-2 border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <Heart className="w-5 h-5 text-rose-500" />
                <h3 className="font-semibold text-amber-900">Favorite Memory</h3>
              </div>
              <p className="text-amber-800" data-testid="favorite-memory">{slam.favorite_memory}</p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-5 border-2 border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <Smile className="w-5 h-5 text-orange-500" />
                <h3 className="font-semibold text-amber-900">Funniest Moment</h3>
              </div>
              <p className="text-amber-800" data-testid="funniest-moment">{slam.funniest_moment}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-5 border-2 border-amber-200">
                <h3 className="font-semibold text-amber-900 mb-2">Describing Word</h3>
                <p className="text-2xl font-playfair text-rose-600" data-testid="describing-word">{slam.describing_word}</p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-5 border-2 border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <Music className="w-5 h-5 text-purple-500" />
                  <h3 className="font-semibold text-amber-900">Their Song</h3>
                </div>
                <p className="text-amber-800" data-testid="song">{slam.song}</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-100/80 to-rose-100/80 rounded-xl p-5 border-2 border-amber-300">
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-5 h-5 text-amber-700" />
                <h3 className="font-semibold text-amber-900">Message to Future Self</h3>
              </div>
              <p className="text-amber-800 italic" data-testid="message-future">{slam.message_to_future}</p>
            </div>

            <div className="text-right pt-4 border-t-2 border-amber-200">
              <p className="text-xl font-playfair text-amber-900" data-testid="signature">
                - {slam.signature}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlamView;
