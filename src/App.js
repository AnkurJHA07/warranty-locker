import React, { useState, useEffect } from "react";
import "./App.css";

const WarrantyLocker = () => {
  // --- STATE MANAGEMENT ---
  const [appliances, setAppliances] = useState(() => {
    const saved = localStorage.getItem("myAppliances");
    return saved ? JSON.parse(saved) : [];
  });

  const [formData, setFormData] = useState({
    name: "",
    purchaseDate: "",
    warrantyMonths: "",
    servicePhone: "",
    image: null,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Save to LocalStorage whenever appliances change
  useEffect(() => {
    localStorage.setItem("myAppliances", JSON.stringify(appliances));
  }, [appliances]);

  // --- HANDLERS ---

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2000000) {
        // 2MB limit
        alert("File is too big! Please use an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.purchaseDate)
      return alert("Please fill details!");

    if (isEditing) {
      // Update existing item
      const updatedList = appliances.map((item) =>
        item.id === editId ? { ...formData, id: editId } : item
      );
      setAppliances(updatedList);
      setIsEditing(false);
      setEditId(null);
    } else {
      // Add new item
      const newAppliance = {
        id: Date.now(),
        ...formData,
      };
      setAppliances([...appliances, newAppliance]);
    }

    // Reset Form
    setFormData({
      name: "",
      purchaseDate: "",
      warrantyMonths: "",
      servicePhone: "",
      image: null,
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      const updatedList = appliances.filter((item) => item.id !== id);
      setAppliances(updatedList);
    }
  };

  const handleEdit = (item) => {
    setFormData(item);
    setIsEditing(true);
    setEditId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExport = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(appliances));
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "warranty_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // --- GOOGLE CALENDAR LOGIC ---
  const handleAddToCalendar = (item) => {
    const purchaseDate = new Date(item.purchaseDate);
    const expiryDate = new Date(
      purchaseDate.setMonth(
        purchaseDate.getMonth() + parseInt(item.warrantyMonths)
      )
    );

    const formatDate = (date) => {
      return date
        .toISOString()
        .replace(/-|:|\.\d\d\d/g, "")
        .split("T")[0];
    };

    const startStr = formatDate(expiryDate);
    const endStr = formatDate(
      new Date(expiryDate.setDate(expiryDate.getDate() + 1))
    );

    const title = encodeURIComponent(`⚠️ Warranty Expiring: ${item.name}`);
    const details = encodeURIComponent(
      `The warranty for your ${item.name} is expiring today! Check the Warranty Locker app.`
    );
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startStr}/${endStr}&details=${details}`;

    window.open(url, "_blank");
  };

  // --- HELPER FUNCTIONS ---

  const calculateDaysLeft = (purchaseDate, months) => {
    const start = new Date(purchaseDate);
    const end = new Date(start.setMonth(start.getMonth() + parseInt(months)));
    const today = new Date();
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredAppliances = appliances.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <header className="header">
        <h1>🛡️ Warranty Locker</h1>
        <div className="header-controls">
          <button onClick={handleExport} className="btn-secondary">
            ⬇ Backup
          </button>
        </div>
      </header>

      {/* Input Section */}
      <section className="card form-section">
        <h2>{isEditing ? "✏️ Edit Appliance" : "➕ Add New Appliance"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              name="name"
              placeholder="Appliance Name (e.g., Samsung TV)"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="row">
            <div className="input-group half">
              <label>Purchase Date</label>
              <input
                type="date"
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="input-group half">
              <label>Warranty (Months)</label>
              <input
                type="number"
                name="warrantyMonths"
                placeholder="Months"
                value={formData.warrantyMonths}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <input
              type="tel"
              name="servicePhone"
              placeholder="Service Center Number (Optional)"
              value={formData.servicePhone}
              onChange={handleInputChange}
            />
          </div>

          <div className="input-group">
            <label className="file-upload">
              {formData.image ? "✅ Image Selected" : "📸 Upload Bill"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>
          </div>

          <button
            type="submit"
            className={`btn-primary ${isEditing ? "btn-warning" : ""}`}
          >
            {isEditing ? "Update Item" : "Save to Locker"}
          </button>

          {isEditing && (
            <button
              type="button"
              className="btn-cancel"
              onClick={() => {
                setIsEditing(false);
                setFormData({
                  name: "",
                  purchaseDate: "",
                  warrantyMonths: "",
                  servicePhone: "",
                  image: null,
                });
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search your appliances..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* List Section */}
      <section className="list-section">
        <div className="grid">
          {filteredAppliances.map((item) => {
            const daysLeft = calculateDaysLeft(
              item.purchaseDate,
              item.warrantyMonths
            );
            const isExpired = daysLeft < 0;
            const isUrgent = daysLeft > 0 && daysLeft < 30;

            return (
              <div
                key={item.id}
                className={`card item-card ${isExpired ? "expired-card" : ""}`}
              >
                <div className="card-actions">
                  <button
                    onClick={() => handleAddToCalendar(item)}
                    className="icon-btn calendar-btn"
                    title="Add Reminder"
                  >
                    📅
                  </button>
                  <button
                    onClick={() => handleEdit(item)}
                    className="icon-btn edit-btn"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="icon-btn delete-btn"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>

                <div
                  className={`status-badge ${
                    isExpired ? "bg-red" : isUrgent ? "bg-orange" : "bg-green"
                  }`}
                >
                  {isExpired ? "EXPIRED" : `${daysLeft} DAYS LEFT`}
                </div>

                {item.image && (
                  <img src={item.image} alt="Bill" className="bill-img" />
                )}

                <h3>{item.name}</h3>
                <p>Purchased: {item.purchaseDate}</p>

                {item.servicePhone && (
                  <a href={`tel:${item.servicePhone}`} className="call-btn">
                    📞 Call Service: {item.servicePhone}
                  </a>
                )}
              </div>
            );
          })}

          {filteredAppliances.length === 0 && (
            <p className="empty-msg">No items found.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default WarrantyLocker;
