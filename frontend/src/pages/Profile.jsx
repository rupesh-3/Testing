import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles, Heart, Smile, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = ({ owner }) => {
  const navigate = useNavigate();
  const [slams, setSlams] = useState([]);
  const [nostalgia, setNostalgia] = useState(null);
  const [loadingNostalgia, setLoadingNostalgia] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlams();
  }, []);

  const fetchSlams = async () => {
    try {
      const response = await axios.get(`${API}/slams?owner_id=${owner.id}`);
      setSlams(response.data);
    } catch (error) {
      toast.error("Failed to load slam entries");
    } finally {
      setLoading(false);
    }
  };

  const generateNostalgiaMode = async () => {
    if (slams.length === 0) {
      toast.error("You need at least one slam entry for nostalgia mode");
      return;
    }

    setLoadingNostalgia(true);
    try {
      const response = await axios.get(`${API}/ai/nostalgia-mode?owner_id=${owner.id}`);
      setNostalgia(response.data);
      toast.success("Nostalgia mode activated!");
    } catch (error) {
      toast.error("Failed to generate nostalgia mode");
    } finally {
      setLoadingNostalgia(false);
    }
  };

  return (
    <div className="min-h-screen gradient-warm paper-texture py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <Button
          data-testid="back-to-home-btn"
          onClick={() => navigate("/")}
          variant="ghost"
          className="mb-6 text-amber-700 hover:text-amber-900 hover:bg-amber-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Owner Profile Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-amber-200 shadow-lg mb-8 animate-fadeIn" data-testid="owner-profile-card">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-rose-300 to-orange-300 rounded-full flex items-center justify-center mb-4">
              <span className="text-5xl">🌼</span>
            </div>
            <h1 className="text-4xl font-playfair font-bold text-amber-900 mb-2" data-testid="owner-name">
              {owner.name}
            </h1>
            <p className="text-lg text-amber-700 mb-6" data-testid="owner-bio">{owner.bio}</p>
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-rose-600" data-testid="slam-count">{slams.length}</div>
                <div className="text-sm text-amber-600">Slam Entries</div>
              </div>
            </div>
          </div>
        </div>

        {/* Nostalgia Mode */}
        <div className="bg-gradient-to-br from-purple-100/80 to-pink-100/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-purple-200 shadow-lg mb-8 animate-slideUp">
          <div className="text-center mb-6">
            <Sparkles className="w-12 h-12 text-purple-600 mx-auto mb-3" />
            <h2 className="text-3xl font-playfair font-bold text-purple-900 mb-2">
              Nostalgia Mode
            </h2>
            <p className="text-purple-700">
              Let AI capture your essence through your friends' eyes
            </p>
          </div>

          {!nostalgia ? (
            <Button
              data-testid="activate-nostalgia-btn"
              onClick={generateNostalgiaMode}
              disabled={loadingNostalgia || slams.length === 0}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-6 rounded-xl retro-btn"
            >
              {loadingNostalgia ? "Generating Magic..." : "Activate Nostalgia Mode"}
            </Button>
          ) : (
            <div className="space-y-6" data-testid="nostalgia-results">
              {/* Nostalgia Story */}
              <div className="bg-white/70 rounded-xl p-6 border-2 border-purple-200">
                <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" />
                  Your Story
                </h3>
                <p className="text-amber-800 italic leading-relaxed" data-testid="nostalgia-story">
                  {nostalgia.nostalgia_story}
                </p>
              </div>

              {/* Top Messages */}
              {nostalgia.top_messages.length > 0 && (
                <div className="bg-white/70 rounded-xl p-6 border-2 border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-purple-500" />
                    Sweetest Messages
                  </h3>
                  <ul className="space-y-2" data-testid="top-messages">
                    {nostalgia.top_messages.map((msg, idx) => (
                      <li key={idx} className="text-amber-800 pl-4 border-l-2 border-rose-300">
                        {msg}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Funniest Moments */}
              {nostalgia.funniest_moments.length > 0 && (
                <div className="bg-white/70 rounded-xl p-6 border-2 border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                    <Smile className="w-5 h-5 text-orange-500" />
                    Funniest Incidents
                  </h3>
                  <ul className="space-y-2" data-testid="funniest-moments">
                    {nostalgia.funniest_moments.map((moment, idx) => (
                      <li key={idx} className="text-amber-800 pl-4 border-l-2 border-orange-300">
                        {moment}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Common Words */}
              {nostalgia.common_words.length > 0 && (
                <div className="bg-white/70 rounded-xl p-6 border-2 border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-3">Words That Define You</h3>
                  <div className="flex flex-wrap gap-3" data-testid="common-words">
                    {nostalgia.common_words.map((word, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-gradient-to-r from-rose-200 to-orange-200 rounded-full text-amber-900 font-medium"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <Button
                onClick={() => setNostalgia(null)}
                variant="outline"
                className="w-full border-2 border-purple-300 text-purple-700 hover:bg-purple-50"
              >
                Regenerate
              </Button>
            </div>
          )}
        </div>

        {/* All Slams Timeline */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-amber-200 shadow-lg">
          <h2 className="text-2xl font-playfair font-bold text-amber-900 mb-6">Your Memory Timeline</h2>
          {loading ? (
            <div className="text-center py-8 text-amber-700">Loading...</div>
          ) : slams.length === 0 ? (
            <div className="text-center py-8 text-amber-700" data-testid="no-slams-message">
              No slam entries yet. Start collecting memories!
            </div>
          ) : (
            <div className="space-y-4">
              {slams.map((slam, idx) => (
                <div key={slam.id}>
                  <div
                    data-testid={`profile-slam-${idx}`}
                    onClick={() => navigate(`/slam/${slam.id}`)}
                    className="flex items-start justify-between p-4 hover:bg-amber-50 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-amber-900">{slam.friend_name}</h3>
                      <p className="text-sm text-amber-700 line-clamp-2">{slam.favorite_memory}</p>
                    </div>
                    <div className="text-xs text-amber-600 whitespace-nowrap ml-4">
                      {new Date(slam.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  {idx < slams.length - 1 && <Separator className="bg-amber-200" />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
