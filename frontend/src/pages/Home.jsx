import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Plus, Share2, User, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = ({ owner }) => {
  const navigate = useNavigate();
  const [slams, setSlams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [personalNote, setPersonalNote] = useState("");
  const [shareableLink, setShareableLink] = useState("");
  const [generating, setGenerating] = useState(false);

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

  const generateShareableLink = async () => {
    if (!personalNote.trim()) {
      toast.error("Please write a personal note first");
      return;
    }

    setGenerating(true);
    try {
      const response = await axios.post(`${API}/shareable-links`, {
        owner_id: owner.id,
        personal_note: personalNote,
      });
      const link = `${window.location.origin}/remote/${response.data.id}`;
      setShareableLink(link);
      toast.success("Shareable link created!");
    } catch (error) {
      toast.error("Failed to create link");
    } finally {
      setGenerating(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareableLink);
    toast.success("Link copied to clipboard!");
  };

  const getThemeStyles = (theme) => {
    switch (theme) {
      case "polaroid":
        return "bg-white p-4 pb-12";
      case "cassette":
        return "bg-gradient-to-br from-purple-100 to-pink-100";
      case "diary":
        return "bg-amber-50 border-l-4 border-rose-300";
      case "scrapbook":
        return "bg-gradient-to-br from-blue-50 to-pink-50";
      default:
        return "bg-gradient-to-br from-amber-50 to-rose-50";
    }
  };

  return (
    <div className="min-h-screen gradient-warm paper-texture">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-md border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-amber-900">
              {owner.name}'s Rememry
            </h1>
            <p className="text-sm text-amber-700">{owner.bio}</p>
          </div>
          <Button
            data-testid="profile-btn"
            onClick={() => navigate("/profile")}
            variant="outline"
            className="border-2 border-amber-300 bg-white hover:bg-amber-50"
          >
            <User className="w-4 h-4 mr-2" />
            Profile
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button
            data-testid="new-slam-btn"
            onClick={() => navigate("/slam/new")}
            className="flex-1 bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white py-6 rounded-xl retro-btn"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Slam Entry
          </Button>
          <Button
            data-testid="share-link-btn"
            onClick={() => {
              setShowShareDialog(true);
              setShareableLink("");
              setPersonalNote("");
            }}
            className="flex-1 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white py-6 rounded-xl retro-btn"
          >
            <Share2 className="w-5 h-5 mr-2" />
            Share Link
          </Button>
        </div>

        {/* Slam Entries */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-lg text-amber-700">Loading memories...</div>
          </div>
        ) : slams.length === 0 ? (
          <div className="text-center py-16" data-testid="empty-state">
            <div className="text-6xl mb-4">📖</div>
            <h2 className="text-2xl font-playfair font-semibold text-amber-900 mb-2">
              Your Slam Book Awaits
            </h2>
            <p className="text-amber-700 mb-6">
              Start collecting memories from your friends
            </p>
            <Button
              onClick={() => navigate("/slam/new")}
              className="bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white retro-btn"
            >
              Add First Entry
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {slams.map((slam, index) => (
              <div
                key={slam.id}
                data-testid={`slam-card-${index}`}
                onClick={() => navigate(`/slam/${slam.id}`)}
                className={`${getThemeStyles(slam.theme)} rounded-xl p-6 cursor-pointer slam-card shadow-lg border-2 border-amber-200`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-playfair font-semibold text-amber-900">
                    {slam.friend_name}
                  </h3>
                  <span className="text-2xl">
                    {slam.theme === "polaroid" ? "📷" :
                     slam.theme === "cassette" ? "📼" :
                     slam.theme === "diary" ? "📔" :
                     slam.theme === "scrapbook" ? "✂️" : "📝"}
                  </span>
                </div>
                <p className="text-sm text-amber-700 line-clamp-3 mb-3">
                  {slam.favorite_memory}
                </p>
                {slam.vibe_summary && (
                  <div className="mt-3 pt-3 border-t border-amber-200/50">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-600 italic">
                        {slam.vibe_summary}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="bg-gradient-to-br from-amber-50 to-rose-50 border-2 border-amber-200">
          <DialogHeader>
            <DialogTitle className="text-2xl font-playfair text-amber-900">
              Create a Shareable Link
            </DialogTitle>
            <DialogDescription className="text-amber-700">
              Write a personal note for your friend before sharing
            </DialogDescription>
          </DialogHeader>
          {!shareableLink ? (
            <div className="space-y-4">
              <Textarea
                data-testid="personal-note-input"
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Your page will make this book complete ❤️"
                rows={4}
                className="bg-white/50 border-amber-300 focus:border-rose-400 text-amber-900"
              />
              <Button
                data-testid="generate-link-btn"
                onClick={generateShareableLink}
                disabled={generating}
                className="w-full bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white retro-btn"
              >
                {generating ? "Generating..." : "Generate Link"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white/70 p-4 rounded-lg border-2 border-amber-200">
                <p className="text-sm text-amber-900 break-all" data-testid="generated-link">{shareableLink}</p>
              </div>
              <Button
                data-testid="copy-link-btn"
                onClick={copyLink}
                className="w-full bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white retro-btn"
              >
                Copy Link
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Home;
