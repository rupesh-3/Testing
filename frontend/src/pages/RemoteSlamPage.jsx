import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import SlamForm from "./SlamForm";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RemoteSlamPage = () => {
  const { linkId } = useParams();
  const navigate = useNavigate();
  const [link, setLink] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLinkAndOwner();
  }, [linkId]);

  const fetchLinkAndOwner = async () => {
    try {
      // Fetch link
      const linkResponse = await axios.get(`${API}/shareable-links/${linkId}`);
      const linkData = linkResponse.data;

      if (linkData.used) {
        toast.error("This link has already been used");
        navigate("/");
        return;
      }

      setLink(linkData);

      // Fetch owner
      const ownerResponse = await axios.get(`${API}/owner/profile`);
      setOwner(ownerResponse.data);
    } catch (error) {
      toast.error("Invalid or expired link");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-warm flex items-center justify-center">
        <div className="text-lg text-amber-700">Loading...</div>
      </div>
    );
  }

  if (!link || !owner) return null;

  return <SlamForm owner={owner} linkId={linkId} personalNote={link.personal_note} />;
};

export default RemoteSlamPage;
