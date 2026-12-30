import { useNavigate, useParams } from "react-router-dom";
import axios from "../axios";
import useFetch from "../useFetch";
import Navbar from "../components/Navbar";
import EntryForm from "../components/EntryForm";

const Edit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(`/entries/${id}`);

  const save = async (entry) => {
    await axios.put(`/entries/${id}`, entry);
    navigate(`/view/${id}`);
  };

  return (
    <>
      <Navbar />
      <main className="page narrow">
        <h1>Edit entry</h1>
        {loading ? (
          <p className="note">Loading...</p>
        ) : error ? (
          <p className="error" role="alert">{error}</p>
        ) : (
          <EntryForm key={data._id} entry={data} submitLabel="Save Changes" onSave={save} />
        )}
      </main>
    </>
  );
};

export default Edit;
