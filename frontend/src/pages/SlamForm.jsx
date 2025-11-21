import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SlamForm = ({ owner }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { linkId, personalNote } = location.state || {};

  const [formData, setFormData] = useState({
    friend_name: "",
    favorite_memory: "",
    funniest_moment: "",
    describing_word: "",
    song: "",
    message_to_future: "",
    signature: "",
    theme: "notebook",
  });
  const [loading, setLoading] = useState(false);
  const [polishing, setPolishing] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const polishMessage = async () => {
    if (!formData.message_to_future.trim()) {
      toast.error("Please write a message first");
      return;
    }

    setPolishing(true);
    try {
      const response = await axios.post(`${API}/ai/polish-message`, {
        message: formData.message_to_future,
      });
      handleChange("message_to_future", response.data.polished);
      toast.success("Message polished with AI!");
    } catch (error) {
      toast.error("Failed to polish message");
    } finally {
      setPolishing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const requiredFields = [
      "friend_name",
      "favorite_memory",
      "funniest_moment",
      "describing_word",
      "song",
      "message_to_future",
      "signature",
    ];
    for (const field of requiredFields) {
      if (!formData[field].trim()) {
        toast.error("Please fill in all fields");
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        owner_id: owner.id,
        shareable_link_id: linkId || null,
      };
      const response = await axios.post(`${API}/slams`, payload, {
        timeout: 15000, // 15 second timeout
      });
      toast.success("Slam entry created!");
      // Navigate immediately after success
      setTimeout(() => {
        navigate("/thank-you", { state: { slamId: response.data.id } });
      }, 500);
    } catch (error) {
      console.error("Slam submission error:", error);
      if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else {
        toast.error("Failed to create slam entry");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-warm paper-texture py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Button
            data-testid="back-btn"
            onClick={() => navigate(-1)}
            variant="ghost"
            className="mb-4 text-amber-700 hover:text-amber-900 hover:bg-amber-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-amber-200 shadow-lg">
            <div className="text-center">
              <div className="text-4xl mb-3">🌼</div>
              <h1 className="text-3xl font-playfair font-bold text-amber-900 mb-2">
                You're filling a slam page in
              </h1>
              <p className="text-2xl font-playfair text-rose-600">{owner.name}'s Rememry</p>
              <p className="text-sm text-amber-700 mt-2">
                {personalNote || "This will stay as a memory forever."}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-amber-200 shadow-lg space-y-6" data-testid="slam-form">
            <div>
              <Label className="text-amber-900 font-medium">Your Name</Label>
              <Input
                data-testid="friend-name-input"
                value={formData.friend_name}
                onChange={(e) => handleChange("friend_name", e.target.value)}
                placeholder="Enter your name"
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">Favorite Memory with {owner.name}</Label>
              <Textarea
                data-testid="favorite-memory-input"
                value={formData.favorite_memory}
                onChange={(e) => handleChange("favorite_memory", e.target.value)}
                placeholder="Share a special moment you both cherish..."
                rows={3}
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900 resize-none"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">Funniest Shared Moment</Label>
              <Textarea
                data-testid="funniest-moment-input"
                value={formData.funniest_moment}
                onChange={(e) => handleChange("funniest_moment", e.target.value)}
                placeholder="What made you both laugh the hardest?"
                rows={3}
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900 resize-none"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">A Word That Describes {owner.name}</Label>
              <Input
                data-testid="describing-word-input"
                value={formData.describing_word}
                onChange={(e) => handleChange("describing_word", e.target.value)}
                placeholder="One word that captures their essence"
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">A Song That Reminds You of Them</Label>
              <Input
                data-testid="song-input"
                value={formData.song}
                onChange={(e) => handleChange("song", e.target.value)}
                placeholder="Song name or artist"
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">Message to Their Future Self</Label>
              <Textarea
                data-testid="message-future-input"
                value={formData.message_to_future}
                onChange={(e) => handleChange("message_to_future", e.target.value)}
                placeholder="Write something they'll treasure years from now..."
                rows={4}
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900 resize-none"
              />
              <Button
                data-testid="polish-message-btn"
                type="button"
                onClick={polishMessage}
                disabled={polishing}
                variant="outline"
                className="mt-2 border-2 border-rose-300 text-rose-600 hover:bg-rose-50"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {polishing ? "Polishing..." : "Polish with AI"}
              </Button>
            </div>

            <div>
              <Label className="text-amber-900 font-medium">Your Signature / Doodle</Label>
              <Input
                data-testid="signature-input"
                value={formData.signature}
                onChange={(e) => handleChange("signature", e.target.value)}
                placeholder="Sign off in your style"
                className="mt-2 bg-amber-50/50 border-amber-300 focus:border-rose-400 text-amber-900"
              />
            </div>

            <div>
              <Label className="text-amber-900 font-medium">Choose a Theme</Label>
              <Select value={formData.theme} onValueChange={(val) => handleChange("theme", val)}>
                <SelectTrigger data-testid="theme-select" className="mt-2 bg-amber-50/50 border-amber-300 text-amber-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50 bg-white">
                  <SelectItem value="notebook">📝 Notebook</SelectItem>
                  <SelectItem value="polaroid">📷 Polaroid</SelectItem>
                  <SelectItem value="cassette">📼 Cassette</SelectItem>
                  <SelectItem value="diary">📔 Diary</SelectItem>
                  <SelectItem value="scrapbook">✂️ Scrapbook</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            data-testid="submit-slam-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white py-6 rounded-xl retro-btn text-lg font-medium"
          >
            {loading ? "Saving Memory..." : "Submit Slam Entry"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SlamForm;
