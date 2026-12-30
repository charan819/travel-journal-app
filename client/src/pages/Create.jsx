import { useNavigate } from "react-router-dom";
import axios from "../axios";
import Navbar from "../components/Navbar";
import EntryForm from "../components/EntryForm";

const Create = () => {
  const navigate = useNavigate();

  const save = async (entry) => {
    const res = await axios.post("/entries", entry);
    navigate(`/view/${res.data._id}`);
  };

  return (
    <>
      <Navbar />
      <main className="page narrow">
        <h1>New entry</h1>
        <EntryForm submitLabel="Create Entry" onSave={save} />
      </main>
    </>
  );
};

export default Create;
