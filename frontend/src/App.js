import { useEffect, useState } from "react";

function App() {

  const [search, setSearch] = useState("");

  const [donors, setDonors] = useState([]);

  const [requests, setRequests] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    bloodGroup: "",
    city: "",
    phone: ""
  });

  const [requestData, setRequestData] = useState({
    patientName: "",
    bloodGroup: "",
    hospital: "",
    city: ""
  });

  const fetchDonors = () => {
    fetch("http://localhost:5000/api/donors")
      .then((res) => res.json())
      .then((data) => setDonors(data));
  };

  const fetchRequests = () => {
    fetch("http://localhost:5000/api/requests")
      .then((res) => res.json())
      .then((data) => setRequests(data));
  };

  useEffect(() => {
    fetchDonors();
    fetchRequests();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:5000/api/donors/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...formData,
        available: true
      })
    });

    setFormData({
      name: "",
      bloodGroup: "",
      city: "",
      phone: ""
    });

    fetchDonors();
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:5000/api/requests/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestData)
    });

    setRequestData({
      patientName: "",
      bloodGroup: "",
      hospital: "",
      city: ""
    });

    fetchRequests();
  };

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "Arial",
        backgroundColor: "#f5f5f5",
        minHeight: "100vh"
      }}
    >

      <h1 style={{ color: "darkred" }}>
        🩸 Smart Blood Donation System
      </h1>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "30px"
        }}
      >

        <h2>Add Donor</h2>

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="text"
          name="bloodGroup"
          placeholder="Blood Group"
          value={formData.bloodGroup}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={formData.city}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="text"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <button style={buttonStyle}>
          Add Donor
        </button>

      </form>

      <h2 style={{ color: "red" }}>
        🚨 Emergency Blood Requests
      </h2>

      <form
        onSubmit={handleRequestSubmit}
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "10px",
          marginBottom: "30px"
        }}
      >

        <input
          type="text"
          placeholder="Patient Name"
          value={requestData.patientName}
          onChange={(e) =>
            setRequestData({
              ...requestData,
              patientName: e.target.value
            })
          }
          style={inputStyle}
        />

        <input
          type="text"
          placeholder="Blood Group Needed"
          value={requestData.bloodGroup}
          onChange={(e) =>
            setRequestData({
              ...requestData,
              bloodGroup: e.target.value
            })
          }
          style={inputStyle}
        />

        <input
          type="text"
          placeholder="Hospital Name"
          value={requestData.hospital}
          onChange={(e) =>
            setRequestData({
              ...requestData,
              hospital: e.target.value
            })
          }
          style={inputStyle}
        />

        <input
          type="text"
          placeholder="City"
          value={requestData.city}
          onChange={(e) =>
            setRequestData({
              ...requestData,
              city: e.target.value
            })
          }
          style={inputStyle}
        />

        <button style={buttonStyle}>
          Send Emergency Request
        </button>

      </form>

      {requests.map((request) => (
        <div
          key={request._id}
          style={{
            background: "#ffe6e6",
            padding: "15px",
            marginBottom: "15px",
            borderRadius: "10px"
          }}
        >
          <h3>{request.patientName}</h3>

          <p>🩸 Blood Needed: {request.bloodGroup}</p>
          <p>🏥 Hospital: {request.hospital}</p>
          <p>📍 City: {request.city}</p>
        </div>
      ))}

      <h2>Available Donors</h2>

      <input
        type="text"
        placeholder="Search by Blood Group..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "20px",
          borderRadius: "5px",
          border: "1px solid gray"
        }}
      />

      {donors
        .filter((donor) =>
          donor.bloodGroup.toLowerCase().includes(search.toLowerCase())
        )
        .map((donor) => (
          <div
            key={donor._id}
            style={{
              background: "white",
              padding: "15px",
              marginBottom: "15px",
              borderRadius: "10px"
            }}
          >
            <h3>{donor.name}</h3>

            <p>🩸 Blood Group: {donor.bloodGroup}</p>
            <p>📍 City: {donor.city}</p>
            <p>📞 Phone: {donor.phone}</p>
          </div>
        ))}

    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  borderRadius: "5px",
  border: "1px solid gray"
};

const buttonStyle = {
  backgroundColor: "darkred",
  color: "white",
  padding: "10px 20px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer"
};

export default App;