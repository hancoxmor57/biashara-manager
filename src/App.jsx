import { useState, useEffect } from "react";
function App() {
  const [page, setPage] = useState("Subscription");
  const [stock, setStock] = useState(() => {
    const saved = localStorage.getItem("biashara-stock");
    return saved ? JSON.parse(saved) : [
      { name: "Sugar 1kg", qty: 20, price: 180 },
      { name: "Cooking Oil 1L", qty: 15, price: 350 },
      { name: "Soap", qty: 30, price: 120 },
    ];
  });
  const [sales, setSales] = useState(() => { return Number(localStorage.getItem("biashara-sales") || 0); });
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [expense, setExpense] = useState("");
  const [expenses, setExpenses] = useState(() => { return Number(localStorage.getItem("biashara-expenses") || 0); });
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem("biashara-customers");
    return saved ? JSON.parse(saved) : [];
  });
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [plan, setPlan] = useState(() => { return localStorage.getItem("biashara-plan") || "None"; });
  const [payRef, setPayRef] = useState("");
  const [subStatus, setSubStatus] = useState(() => { return localStorage.getItem("biashara-substatus") || "Not Subscribed - LOCKED"; });
  const isActive = subStatus.includes("Active");
  useEffect(() => { localStorage.setItem("biashara-stock", JSON.stringify(stock)); }, [stock]);
  useEffect(() => { localStorage.setItem("biashara-sales", sales); }, [sales]);
  useEffect(() => { localStorage.setItem("biashara-expenses", expenses); }, [expenses]);
  useEffect(() => { localStorage.setItem("biashara-customers", JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem("biashara-plan", plan); }, [plan]);
  useEffect(() => { localStorage.setItem("biashara-substatus", subStatus); }, [subStatus]);
  function sellItem(item, index) {
    if (item.qty <= 0) { alert("Out of stock!"); return; }
    const newStock = [...stock];
    newStock[index].qty -= 1;
    setStock(newStock);
    setSales(sales + item.price);
  }
  function addStock() {
    if (!name || !qty || !price) { alert("Fill all fields!"); return; }
    setStock([...stock, { name, qty: Number(qty), price: Number(price) }]);
    setName(""); setQty(""); setPrice("");
    alert("Stock added!");
  }
  function deleteStock(index) {
    if (!confirm("Delete this product?")) return;
    setStock(stock.filter((_, i) => i !== index));
  }
  function changeQty(index, amount) {
    const newStock = [...stock];
    newStock[index].qty = Math.max(0, newStock[index].qty + amount);
    setStock(newStock);
  }
  function addCustomer() {
    if (!custName || !custPhone) { alert("Fill name and phone!"); return; }
    setCustomers([...customers, { name: custName, phone: custPhone }]);
    setCustName(""); setCustPhone("");
    alert("Customer added!");
  }
  function subscribe(selectedPlan, amount) {
    if (!payRef) { alert("Enter your Bank Reference / Transaction Code first!"); return; }
    if (confirm("Confirm you paid KSh " + amount + " to Co-operative Bank 01116818241500 with Ref: " + payRef + " for " + selectedPlan + " plan?")) {
      setPlan(selectedPlan);
      setSubStatus("Active - " + selectedPlan);
      setPage("Dashboard");
      alert("Thank you! Your payment Ref " + payRef + " is recorded. Your app is now unlocked. Please check your bank to confirm payment.");
    }
  }
  const btnStyle = (active) => ({
    padding: "10px 16px", border: "none", borderRadius: "8px", cursor: "pointer",
    background: active ? "#16a34a" : "#fff", color: active ? "#fff" : "#111",
    fontWeight: "bold", boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
  });
  const bankBox = (
    <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "14px", borderRadius: "10px", marginBottom: "16px" }}>
      <h3 style={{ margin: "0 0 8px 0" }}>🏦 Pay to Bank:</h3>
      <p style={{ margin: "4px 0" }}><b>Bank:</b> Co-operative Bank</p>
      <p style={{ margin: "4px 0" }}><b>Account Number:</b> 01116818241500</p>
      <p style={{ margin: "4px 0" }}><b>Account Name:</b> BiasharaManager</p>
      <p style={{ margin: "8px 0 0 0", fontSize: "13px", color: "#555" }}>Step 1: Send money from your bank / M-Pesa to this account. Step 2: Enter your Reference Code below. Step 3: Click Pay & Unlock.</p>
    </div>
  );
  const planCard = (title, priceText, desc, isBest) => (
    <div style={{ border: isBest ? "2px solid #16a34a" : "1px solid #eee", padding: "16px", borderRadius: "12px", flex: 1, minWidth: "180px", background: isBest ? "#f0fdf4" : "#fff" }}>
      <h3>{title} {isBest ? "⭐ BEST" : ""}</h3><h2 style={{ color: "#16a34a" }}>{priceText}</h2><p>{desc}</p>
      <button onClick={() => subscribe(title, title === "Monthly" ? 1000 : 10000)} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", width: "100%" }}>Pay & Unlock - {title}</button>
    </div>
  );
  if (!isActive) {
    return (
      <div style={{ fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", padding: "20px", display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#fff", padding: "24px", borderRadius: "12px", maxWidth: "600px", width: "100%", height: "fit-content" }}>
          <h1 style={{ color: "#16a34a" }}>🛒 Biashara Manager</h1>
          <h2 style={{ color: "#dc2626" }}>🔒 App Locked</h2>
          <p>Subscribe to unlock Biashara Manager. No free access.</p>
          {bankBox}
          <p>Enter Bank Reference / Transaction Code:</p>
          <input placeholder="e.g. QK123ABC or Bank Ref" value={payRef} onChange={(e) => setPayRef(e.target.value)} style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ccc", width: "100%", marginBottom: "16px", boxSizing: "border-box" }} />
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {planCard("Monthly", "KSh 1,000 / month", "All features. Stock, Sales, Expenses, Customers, Reports.", true)}
            {planCard("Yearly", "KSh 10,000 / year", "All features. Save KSh 2,000. Best for serious shops.", false)}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ fontFamily: "sans-serif", background: "#f8fafc", minHeight: "100vh", padding: "20px" }}>
      <h1 style={{ color: "#16a34a" }}>🛒 Biashara Manager</h1>
      <p style={{ background: "#dcfce7", padding: "8px 12px", borderRadius: "8px", display: "inline-block" }}>✅ Subscription: <b>{subStatus}</b> | Plan: <b>{plan}</b></p>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px", marginTop: "10px" }}>
        {["Dashboard", "Stock Management", "Sales", "Expenses", "Customers", "Reports", "Subscription"].map((p) => (
          <button key={p} onClick={() => setPage(p)} style={btnStyle(page === p)}>{p}</button>
        ))}
      </div>
      <div style={{ background: "#fff", padding: "20px", borderRadius: "12px", maxWidth: "700px" }}>
        {page === "Dashboard" && <div><h2>Welcome!</h2><p>Total Sales: <b>KSh {sales}</b></p><p>Total Expenses: <b>KSh {expenses}</b></p><p>Profit: <b>KSh {sales - expenses}</b></p><p>Customers: <b>{customers.length}</b></p><p>Your Plan: <b>{plan} - {subStatus}</b></p></div>}
        {page === "Stock Management" && (
          <div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
              <input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", flex: 1 }} />
              <input placeholder="Qty" type="number" value={qty} onChange={(e) => setQty(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", width: "80px" }} />
              <input placeholder="Price KSh" type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", width: "100px" }} />
              <button onClick={addStock} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>+ Add Stock</button>
            </div>
            {stock.map((item, i) => (
              <div key={i} style={{ border: "1px solid #eee", padding: "12px", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                <b>{item.name}</b><span>Qty: {item.qty} | KSh {item.price}</span>
                <div style={{ display: "flex", gap: "5px" }}>
                  <button onClick={() => changeQty(i, -1)} style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #ccc", cursor: "pointer" }}>-</button>
                  <button onClick={() => changeQty(i, 1)} style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #ccc", cursor: "pointer" }}>+</button>
                  <button onClick={() => deleteStock(i)} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {page === "Sales" && (
          <div>
            {stock.map((item, i) => (
              <button key={i} onClick={() => sellItem(item, i)} style={{ margin: "5px", padding: "12px", borderRadius: "8px", border: "1px solid #16a34a", background: "#f0fdf4", cursor: "pointer" }}>
                Sell {item.name} - KSh {item.price} (Left: {item.qty})
              </button>
            ))}
            <h3>Total Sales: KSh {sales}</h3>
          </div>
        )}
        {page === "Expenses" && (
          <div>
            <p>Total Expenses: <b>KSh {expenses}</b></p>
            <input placeholder="Expense amount KSh" type="number" value={expense} onChange={(e) => setExpense(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", marginRight: "8px" }} />
            <button onClick={() => { if (expense) { setExpenses(expenses + Number(expense)); setExpense(""); } }} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer" }}>Add Expense</button>
          </div>
        )}
        {page === "Customers" && (
          <div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
              <input placeholder="Customer name" value={custName} onChange={(e) => setCustName(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", flex: 1 }} />
              <input placeholder="Phone e.g. 0712345678" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", flex: 1 }} />
              <button onClick={addCustomer} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer" }}>+ Add Customer</button>
            </div>
            {customers.length === 0 ? <p>No customers yet.</p> : customers.map((c, i) => (
              <div key={i} style={{ border: "1px solid #eee", padding: "12px", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between" }}>
                <b>{c.name}</b><span>{c.phone}</span>
                <button onClick={() => setCustomers(customers.filter((_, idx) => idx !== i))} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer" }}>Delete</button>
              </div>
            ))}
          </div>
        )}
        {page === "Reports" && <div><p>Total Sales: <b>KSh {sales}</b></p><p>Total Expenses: <b>KSh {expenses}</b></p><p>Profit: <b>KSh {sales - expenses}</b></p><p>Total Products: <b>{stock.length}</b></p><p>Total Customers: <b>{customers.length}</b></p></div>}
        {page === "Subscription" && (
          <div>
            <h2>Your Subscription</h2>
            <p>Current: <b>{plan} - {subStatus}</b></p>
            {bankBox}
            <p>To renew, enter Bank Reference:</p>
            <input placeholder="Bank Reference Code" value={payRef} onChange={(e) => setPayRef(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc", width: "100%", marginBottom: "16px" }} />
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {planCard("Monthly", "KSh 1,000 / month", "All features. Stock, Sales, Expenses, Customers, Reports.", true)}
              {planCard("Yearly", "KSh 10,000 / year", "All features. Save KSh 2,000.", false)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default App;