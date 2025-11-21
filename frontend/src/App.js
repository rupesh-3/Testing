import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import OwnerSetup from "@/pages/OwnerSetup";
import Home from "@/pages/Home";
import SlamForm from "@/pages/SlamForm";
import SlamView from "@/pages/SlamView";
import Profile from "@/pages/Profile";
import RemoteSlamPage from "@/pages/RemoteSlamPage";
import ThankYou from "@/pages/ThankYou";
import { Toaster } from "@/components/ui/sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkOwnerProfile();
  }, []);

  const checkOwnerProfile = async () => {
    try {
      const response = await axios.get(`${API}/owner/profile`);
      setOwner(response.data);
    } catch (error) {
      console.log("No owner profile found");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-rose-50 to-orange-50">
        <div className="text-center">
          <div className="animate-pulse text-2xl text-amber-800 font-playfair">Loading Rememry...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-center" />
      <BrowserRouter>
        <Routes>
          {!owner ? (
            <Route path="*" element={<OwnerSetup onSetupComplete={checkOwnerProfile} />} />
          ) : (
            <>
              <Route path="/" element={<Home owner={owner} />} />
              <Route path="/slam/new" element={<SlamForm owner={owner} />} />
              <Route path="/slam/:id" element={<SlamView owner={owner} />} />
              <Route path="/profile" element={<Profile owner={owner} />} />
              <Route path="/remote/:linkId" element={<RemoteSlamPage />} />
              <Route path="/thank-you" element={<ThankYou />} />
            </>
          )}
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
