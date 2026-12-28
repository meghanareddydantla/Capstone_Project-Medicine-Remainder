
import React, { useState, useEffect } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate,
    useNavigate,
    useParams
} from "react-router-dom";

import { apiRequest } from './services/apiservices';
import "./index.css";

// PROTECTED ROUTE
function ProtectedRoute({ children }) {
    const token = localStorage.getItem("token");

    return token ? children : <Navigate to="/login" />;
}

// NAVBAR
function Navbar({ onLogout }) {
    return (
        <nav className="navbar">
            <h2>💊 MediReminder</h2>

            <div>
                <Link to="/">Dashboard</Link>
                <Link to="/medicines/new">Add Medicine</Link>
                <button onClick={onLogout}>Logout</button>
            </div>
        </nav>
    );
}

// REGISTER PAGE
function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            await apiRequest("/register", "POST", form);

            alert("Registration successful!");
            navigate("/login");

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h2>Create Account</h2>

                {error && <p className="error">{error}</p>}

                <input
                    name="name"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    name="password"
                    type="password"
                    placeholder="Password (minimum 8 characters)"
                    value={form.password}
                    onChange={handleChange}
                    minLength="8"
                    required
                />

                <button type="submit">Register</button>

                <p>
                    Already registered? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
}

// LOGIN PAGE
function Login({ onLogin }) {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const result = await apiRequest(
                "/api/auth/login",
                "POST",
                form
            );

            localStorage.setItem("token", result.token);
            localStorage.setItem("user", JSON.stringify(result.user));

            onLogin();
            navigate("/");

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h2>Welcome Back</h2>

                {error && <p className="error">{error}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                    }
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                    }
                    required
                />

                <button type="submit">Login</button>

                <p>
                    New user? <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}

// DASHBOARD
function Dashboard() {
    const [medicines, setMedicines] = useState([]);
    const [error, setError] = useState("");
    const [currentTime, setCurrentTime] = useState(new Date());

    const loadMedicines = async () => {
        try {
            const result = await apiRequest("/api/medicines");
            setMedicines(result);
            setError("");
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        loadMedicines();

        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    const markTaken = async (id) => {
        try {
            await apiRequest(
                `/api/medicines/${id}/taken`,
                "PATCH"
            );

            loadMedicines();

        } catch (err) {
            alert(err.message);
        }
    };

    const deleteMedicine = async (id) => {
        if (!window.confirm("Delete this medicine?")) return;

        try {
            await apiRequest(`/api/medicines/${id}`, "DELETE");
            loadMedicines();

        } catch (err) {
            alert(err.message);
        }
    };

   
const getReminderLabel = (medicine) => {

    // 1. Check whether medicine is already taken
    if (medicine.status === "Taken") {
        return "Taken";
    }

    // 2. Validate date and time
    if (!medicine.date || !medicine.time) {
        return "Schedule unavailable";
    }

    const date = new Date(medicine.date);

    if (isNaN(date.getTime())) {
        return "Schedule unavailable";
    }

    const [hours, minutes] = medicine.time.split(":").map(Number);

    if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 || hours > 23 ||
        minutes < 0 || minutes > 59
    ) {
        return "Schedule unavailable";
    }

    // 3. Create scheduled date and time in local time
    const scheduledTime = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        hours,
        minutes,
        0
    );

    // 4. Get current time
    const now = currentTime;

    // 5. Compare scheduled time with current time
    if (scheduledTime > now) {
        return "Upcoming";
    }

    // 6. Check whether the scheduled time is in the current minute
    const sameMinute =
        scheduledTime.getFullYear() === now.getFullYear() &&
        scheduledTime.getMonth() === now.getMonth() &&
        scheduledTime.getDate() === now.getDate() &&
        scheduledTime.getHours() === now.getHours() &&
        scheduledTime.getMinutes() === now.getMinutes();

    if (sameMinute) {
        return "Due Now";
    }

    // 7. Scheduled time has passed
    return "Missed";
};
    return (
        <div className="container">
            <h1>Medicine Dashboard</h1>

            <div className="welcome-card">
                <h2>Welcome to MediReminder!</h2>
                <p>Manage your medicine schedule and track your doses.</p>
            </div>

            <div className="dashboard-heading">
                <h2>My Medicines</h2>
                <Link className="add-btn" to="/medicines/new">
                    + Add Medicine
                </Link>
            </div>

            {error && <p className="error">{error}</p>}

            {medicines.length === 0 ? (
                <p>No medicines added yet.</p>
            ) : (
                <div className="medicine-grid">
                    {medicines.map((medicine) => {
                        const label = getReminderLabel(medicine);
                        return (
                            <div className="medicine-card" key={medicine._id}>
                                <h3>{medicine.medicineName}</h3>
                                <p><strong>Dosage:</strong> {medicine.dosage}</p>
                                <p>
                                    <strong>Date:</strong>{" "}
                                    {new Date(medicine.date).toLocaleDateString()}
                                </p>
                                <p><strong>Time:</strong> {medicine.time}</p>
                                <p><strong>Notes:</strong>{" "}{medicine.notes || "No notes"}</p>
                                <p className="status"> Status: {medicine.status}</p>

                                <p className="reminder"> Reminder: {label} </p>
                                {medicine.status !== "Taken" && (
                                    <button onClick={() => markTaken(medicine._id)}>
                                        Mark as Taken
                                    </button>
                                )}

                                <div className="card-actions">
                                    <Link to={`/medicines/${medicine._id}/edit`}>
                                        Edit
                                    </Link>
                                    <button className="delete-btn" onClick={() => deleteMedicine(medicine._id)}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
// ADD / EDIT MEDICINE
function MedicineForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [form, setForm] = useState({
        medicineName: "",
        dosage: "",
        date: "",
        time: "",
        notes: ""
    });
    const [error, setError] = useState("");
    useEffect(() => {
        if (id) {
            apiRequest(`/api/medicines/${id}`)
                .then((medicine) => {
                    setForm({
                        medicineName: medicine.medicineName,
                        dosage: medicine.dosage,
                        date: String(medicine.date).slice(0, 10),
                        time: medicine.time,
                        notes: medicine.notes || ""
                    });
                })
                .catch((err) => setError(err.message));
        }
    }, [id]);
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            const endpoint = id
                ? `/api/medicines/${id}`
                : "/api/medicines";
            const method = id ? "PUT" : "POST";
            await apiRequest(endpoint, method, {
                ...form,
                date: new Date(`${form.date}T00:00:00`).toISOString()
            });
            alert(id
                ? "Medicine updated successfully!"
                : "Medicine added successfully!"
            );
            navigate("/");
        } catch (err) {
            setError(err.message);
        }
    };
    return (
        <div className="auth-container">
            <form className="form-card" onSubmit={handleSubmit}>
                <h2>{id ? "Edit Medicine" : "Add Medicine"}</h2>
                {error && <p className="error">{error}</p>}
                <input
                    name="medicineName"
                    placeholder="Medicine Name"
                    value={form.medicineName}
                    onChange={handleChange}
                    required
                />
                <input
                    name="dosage"
                    placeholder="Dosage (e.g. 1 tablet)"
                    value={form.dosage}
                    onChange={handleChange}
                    required
                />
                <label>Medicine Date</label>
                <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                />
                <label>Medicine Time</label>
                <input type="time" name="time" value={form.time} onChange={handleChange} required />
                <textarea name="notes" placeholder="Additional Notes" value={form.notes} onChange={handleChange} />
                <button type="submit">
                    {id ? "Update Medicine" : "Save Medicine"}
                </button>

                <button type="button" className="secondary-btn" onClick={() => navigate("/")}>
                    Cancel
                </button>
            </form>
        </div>
    );
}
// MAIN APP
function AppContent() {
    const [loggedIn, setLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setLoggedIn(false);
    };
    return (
        <>
            {loggedIn && <Navbar onLogout={handleLogout} />}
            <Routes>
                <Route
                    path="/register"
                    element={<Register />}
                />
                <Route
                    path="/login"
                    element={<Login onLogin={() => setLoggedIn(true)} />}
                />
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/medicines/new"
                    element={
                        <ProtectedRoute>
                            <MedicineForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/medicines/:id/edit"
                    element={
                        <ProtectedRoute>
                            <MedicineForm />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="*"
                    element={<Navigate to="/" />}
                />
            </Routes>
        </>
    );
}
function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}
export default App;
