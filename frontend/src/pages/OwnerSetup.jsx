import { useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OwnerSetup = ({ onSetupComplete }) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSetup = async (e) => {
    e.preventDefault();
    if (!name.trim() || !bio.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/owner/profile`, { name, bio });
      toast.success("Welcome to Rememry!");
      setTimeout(() => onSetupComplete(), 1000);
    } catch (error) {
      toast.error("Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-warm paper-texture">
      <div className="max-w-lg w-full">
        <div className="text-center mb-8 animate-fadeIn">
          <h1 className="text-5xl sm:text-6xl font-playfair font-bold text-amber-900 mb-3">
            Welcome to Rememry
          </h1>
          <p className="text-lg text-amber-700 font-inter">
            Your personal slam book, reimagined
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border-2 border-amber-200 animate-slideUp" style={{animationDelay: '0.2s'}}>
          <div className="mb-6">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-rose-300 to-orange-300 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">🌼</span>
            </div>
            <h2 className="text-2xl font-playfair font-semibold text-amber-900 text-center mb-2">
              Let's Create Your Slam Book
            </h2>
            <p className="text-sm text-amber-700 text-center">
              This is your space to collect memories from the people who matter
            </p>
          </div>

          <form onSubmit={handleSetup} className="space-y-5">
            <div data-testid="owner-setup-form">
              <label className="block text-sm font-medium text-amber-900 mb-2">
                Your Name
              </label>
              <Input
                data-testid="owner-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="bg-amber-50/50 border-amber-300 focus:border-rose-400 focus:ring-rose-400 text-amber-900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-amber-900 mb-2">
                A Line About You
              </label>
              <Textarea
                data-testid="owner-bio-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell your friends something about yourself..."
                rows={3}
                className="bg-amber-50/50 border-amber-300 focus:border-rose-400 focus:ring-rose-400 text-amber-900 resize-none"
              />
            </div>

            <Button
              data-testid="create-slam-book-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white font-medium py-6 rounded-xl retro-btn"
            >
              {loading ? "Creating Your Slam Book..." : "Create My Slam Book"}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-amber-600 mt-6">
          Just like the good old days, but better ✨
        </p>
      </div>
    </div>
  );
};

export default OwnerSetup;
