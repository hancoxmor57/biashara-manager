import { useState, useEffect } from "react";

export default function App() {
  const [account, setAccount] = useState(() => JSON.parse(localStorage.getItem("bm_account") || "null"));
  const [workers, setWorkers] = useState(() => JSON.parse(localStorage.getItem("bm_workers") || "[]"));
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("Owner");
  const [pin, setPin] = useState("");
  const [page, setPage] = useState("dashboard");
  const [stock, setStock] = useState(() => JSON.parse(localStorage.getItem("bm_stock") || "[]"));
  const [sales, setSales] = useState(() => JSON.parse(localStorage.getItem("bm_sales") || "[]"));
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem("bm_expenses") || "[]"));
  const [customers, setCustomers] = useState(() => JSON.parse(localStorage.getItem("bm_customers") || "[]"));
  const [debts, setDebts] = useState(() => JSON.parse(localStorage.getItem("bm_debts") || "[]"));
  const [shopName, setShopName] = useState("");
  const [shopPhone, setShopPhone] = useState("");
  const [shopPass, setShopPass] = useState("");
  const [shopPass2, setShopPass2] = useState("");
  const [shopSecret, setShopSecret] = useState("");
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [expName, setExpName] = useState("");
  const [expAmt, setExpAmt] = useState("");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [payMethod, setPayMethod] = useState("Cash");
  const [unlockCode, setUnlockCode] = useState("");
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem("bm_unlocked") === "yes");
  const [showPay, setShowPay] = useState(false);
  const [deniName, setDeniName] = useState("");
  const [workerName, setWorkerName] = useState("");
  const [workerPin, setWorkerPin] = useState("");
  // --- RESET STATES (Owner A) ---
  const [showReset, setShowReset] = useState(false);
  const [resetPhone, setResetPhone] = useState("");
  const [resetSecret, setResetSecret] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");
  const [resetNewPass2, setResetNewPass2] = useState("");
  const [trialStart] = useState(() => {
    let t = localStorage.getItem("bm_trial");
    if (!t) { t = Date.now().toString(); localStorage.setItem("bm_trial", t); }
    return parseInt(t);
  });

  useEffect(() => { if (account) localStorage.setItem("bm_account", JSON.stringify(account)); }, [account]);
  useEffect(() => { localStorage.setItem("bm_workers", JSON.stringify(workers)); }, [workers]);
  useEffect(() => { localStorage.setItem("bm_stock", JSON.stringify(stock)); }, [stock]);
  useEffect(() => { localStorage.setItem("bm_sales", JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem("bm_expenses", JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem("bm_customers", JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem("bm_debts", JSON.stringify(debts)); }, [debts]);

  const daysLeft = 7 - Math.floor((Date.now() - trialStart) / (1000 * 60 * 60 * 24));
  const isLocked = !unlocked && daysLeft <= 0;
  const totalSales = sales.reduce((s, x) => s + x.total, 0);
  const cashSales = sales.filter(s => s.method === "Cash").reduce((s, x) => s + x.total, 0);
  const mpesaSales = sales.filter(s => s.method === "M-Pesa").reduce((s, x) => s + x.total, 0);
  const totalExp = expenses.reduce((s, x) => s + x.amount, 0);
  const profit = totalSales - totalExp;
  const lowStock = stock.filter(s => s.qty <= 5);
  const todayStr = new Date().toDateString();
  const todaySales = sales.filter(s => s.date === todayStr);
  const todayTotal = todaySales.reduce((s, x) => s + x.total, 0);
  const todayCash = todaySales.filter(s => s.method === "Cash").reduce((s, x) => s + x.total, 0);
  const todayMpesa = todaySales.filter(s => s.method === "M-Pesa").reduce((s, x) => s + x.total, 0);
  const totalDeni = debts.filter(d => !d.paid).reduce((s, x) => s + x.total, 0);

  function createAccount() {
    if (!shopName || !shopPhone || !shopPass) return alert("Fill Shop Name, Phone and Password");
    if (!shopSecret) return alert("Fill Secret Answer - you need it if you forget password!");
    if (shopPass !== shopPass2) return alert("Passwords do not match! Type same password twice");
    if (shopPass.length < 4) return alert("Password must be at least 4 numbers/letters");
    const acc = { shopName, phone: shopPhone.trim(), password: shopPass, secret: shopSecret.trim().toLowerCase() };
    setAccount(acc); localStorage.setItem("bm_account", JSON.stringify(acc));
    setUser({ name: "Owner" }); setRole("Owner");
    alert(`Welcome ${shopName}! Your shop account is created. 7 Days FREE Trial started. Remember your Phone + Secret Answer for reset.`);
  }
  function login() {
    if (role === "Owner") {
      if (pin === account.password) setUser({ name: "Owner" });
      else alert("Wrong Owner Password! Only Owner knows this password.");
    } else {
      const w = workers.find(x => x.pin === pin);
      if (w) setUser({ name: w.name });
      else alert("Wrong Worker PIN! Ask Owner for your PIN. Owner cannot be accessed by Worker PIN.");
    }
  }
  function doResetPassword() {
    if (!account) return;
    if (!account.secret) return alert("This old account has no Secret saved. Use F12 > localStorage.clear() to start fresh and set a Secret.");
    if (resetPhone.trim() !== (account.phone || "").trim()) return alert("Wrong Phone! Use the phone number you used when creating shop.");
    if (resetSecret.trim().toLowerCase() !== (account.secret || "").toLowerCase()) return alert("Wrong Secret Answer! Try again.");
    if (!resetNewPass || resetNewPass.length < 4) return alert("New Password must be at least 4 characters");
    if (resetNewPass !== resetNewPass2) return alert("New passwords do not match!");
    const newAcc = { ...account, password: resetNewPass };
    setAccount(newAcc); localStorage.setItem("bm_account", JSON.stringify(newAcc));
    setShowReset(false); setResetPhone(""); setResetSecret(""); setResetNewPass(""); setResetNewPass2(""); setPin("");
    alert("Password reset success! Now login with your NEW password. Your sales and stock are safe.");
  }
  function addStock() {
    if (!name || !qty || !price) return alert("Fill name, qty, price");
    setStock([...stock, { name, qty: parseInt(qty), price: parseFloat(price), cost: parseFloat(cost || price) }]);
    setName(""); setQty(""); setPrice(""); setCost("");
  }
  function sell(item, idx) {
    if (item.qty <= 0) return alert("Out of stock!");
    const updated = [...stock]; updated[idx].qty -= 1; setStock(updated);
    setSales([...sales, { name: item.name, price: item.price, total: item.price, method: payMethod, date: todayStr, time: new Date().toLocaleTimeString(), seller: user?.name || role }]);
  }
  function sellDeni(item, idx) {
    if (item.qty <= 0) return alert("Out of stock!");
    if (!deniName) return alert("Type customer name for Deni first - in the box above");
    const updated = [...stock]; updated[idx].qty -= 1; setStock(updated);
    setDebts([...debts, { customer: deniName, item: item.name, amount: item.price, date: todayStr, paid: false }]);
    alert(`${item.name} given on Deni to ${deniName} - KSh ${item.price}`);
  }
  function addExpense() {
    if (!expName || !expAmt) return;
    setExpenses([...expenses, { name: expName, amount: parseFloat(expAmt), date: todayStr }]);
    setExpName(""); setExpAmt("");
  }
  function addCustomer() {
    if (!custName) return;
    setCustomers([...customers, { name: custName, phone: custPhone }]);
    setCustName(""); setCustPhone("");
  }
  function addWorker() {
    if (!workerName || !workerPin) return alert("Fill Worker Name and PIN");
    setWorkers([...workers, { name: workerName, pin: workerPin }]);
    setWorkerName(""); setWorkerPin("");
    alert(`Worker ${workerName} created with PIN ${workerPin}. Tell them to login as Worker with that PIN.`);
  }
  function checkCode() {
    if (unlockCode.trim().length >= 4) { setUnlocked(true); localStorage.setItem("bm_unlocked", "yes"); setShowPay(false); alert("Unlocked for 1 Month! Asante! KSh 1000 received."); }
    else alert("Enter valid M-Pesa code");
  }

  if (!account) {
    return (
      <div style={{ maxWidth: "400px", margin: "30px auto", padding: "20px", fontFamily: "sans-serif", textAlign: "center" }}>
        <h1 style={{ color: "#16a34a" }}>🏪 Biashara Manager</h1>
        <p>Create Your Shop Account - FREE 7 Days Trial</p>
        <div style={{ background: "#fefce8", padding: "10px", borderRadius: "8px", fontSize: "14px", marginBottom: "12px" }}>🎁 7 Days FREE<br />Then <b>KSh 1000 / Month</b><br />Pay Till: <b>123456</b> (example)</div>
        <input placeholder="Shop Name e.g. Kevin Shop" value={shopName} onChange={e => setShopName(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input placeholder="Your Phone e.g. 0712345678" value={shopPhone} onChange={e => setShopPhone(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input type="password" placeholder="Create Password (keep secret)" value={shopPass} onChange={e => setShopPass(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input type="password" placeholder="Confirm Password - type same again" value={shopPass2} onChange={e => setShopPass2(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input placeholder="Secret Answer e.g. Your mother's name - for password reset" value={shopSecret} onChange={e => setShopSecret(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #f59e0b", boxSizing: "border-box", background: "#fffbeb" }} />
        <button onClick={createAccount} style={{ width: "100%", padding: "14px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", fontSize: "16px", cursor: "pointer" }}>Create My Shop Account</button>
        <p style={{ fontSize: "12px", color: "#666" }}>Only you will know your password. Worker cannot login as Owner without it. Remember Phone + Secret Answer!</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ maxWidth: "400px", margin: "40px auto", padding: "20px", fontFamily: "sans-serif", textAlign: "center" }}>
        <h1 style={{ color: "#16a34a" }}>🏪 {account.shopName}</h1>
        <p>Welcome back! Login to continue</p>
        {!showReset ? (
          <>
            <select value={role} onChange={e => setRole(e.target.value)} style={{ width: "100%", padding: "12px", margin: "10px 0", borderRadius: "8px" }}>
              <option>Owner</option><option>Worker</option>
            </select>
            <input type="password" placeholder={role === "Owner" ? "Owner Password" : "Worker PIN - Ask Owner"} value={pin} onChange={e => setPin(e.target.value)} style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <button onClick={login} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", marginTop: "12px", fontSize: "16px", cursor: "pointer" }}>Login as {role}</button>
            {role === "Owner" && <button onClick={() => setShowReset(true)} style={{ background: "none", border: "none", color: "#dc2626", textDecoration: "underline", cursor: "pointer", marginTop: "12px", fontSize: "13px", width: "100%" }}>Forgot Password? Reset with Phone + Secret</button>}
            <p style={{ fontSize: "13px", color: "#666" }}>{unlocked ? "✅ Paid - 1 Month Active" : daysLeft > 0 ? `Trial: ${daysLeft} days left | KSh 1000 / Month after` : "Trial ended - Pay KSh 1000"}</p>
            {role === "Worker" && workers.length === 0 && <p style={{ background: "#fefce8", padding: "8px", borderRadius: "8px", fontSize: "13px" }}>No Worker yet. Owner must create Worker first in Workers page.</p>}
          </>
        ) : (
          <div style={{ background: "#fefce8", padding: "14px", borderRadius: "10px", marginTop: "10px", textAlign: "left" }}>
            <h3 style={{ margin: "0 0 8px 0", textAlign: "center" }}>🔐 Reset Owner Password</h3>
            <p style={{ fontSize: "13px" }}>Enter Phone + Secret you used when creating shop. Sales & stock will NOT be deleted.</p>
            <input placeholder="Your Registered Phone e.g. 0712345678" value={resetPhone} onChange={e => setResetPhone(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <input placeholder="Secret Answer" value={resetSecret} onChange={e => setResetSecret(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <input type="password" placeholder="New Password" value={resetNewPass} onChange={e => setResetNewPass(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <input type="password" placeholder="Confirm New Password" value={resetNewPass2} onChange={e => setResetNewPass2(e.target.value)} style={{ width: "100%", padding: "12px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
            <button onClick={doResetPassword} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "15px" }}>Reset Password - Keep My Data</button>
            <button onClick={() => setShowReset(false)} style={{ width: "100%", padding: "10px", background: "#eee", border: "none", borderRadius: "8px", marginTop: "8px", cursor: "pointer" }}>Back to Login</button>
          </div>
        )}
      </div>
    );
  }

  if (isLocked) {
    return (
      <div style={{ maxWidth: "400px", margin: "40px auto", padding: "20px", fontFamily: "sans-serif", textAlign: "center" }}>
        <h2>🔒 Trial Ended - {account.shopName}</h2>
        <p>Pay <b>KSh 1000</b> to Till <b>123456</b> then enter M-Pesa code:</p>
        <input placeholder="e.g. QK123ABC" value={unlockCode} onChange={e => setUnlockCode(e.target.value)} style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
        <button onClick={checkCode} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", marginTop: "12px", cursor: "pointer" }}>Unlock for 1 Month - KSh 1000</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "500px", margin: "0 auto", padding: "16px", fontFamily: "sans-serif", paddingBottom: "80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>🏪 {account.shopName}</h2>
        <button onClick={() => setUser(null)} style={{ background: "#eee", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" }}>Logout</button>
      </div>
      <p style={{ color: "#666", margin: "4px 0" }}>Welcome {role === "Owner" ? "Owner" : user.name} • {unlocked ? "✅ Paid - 1 Month" : `Trial: ${daysLeft} days left`}</p>

      {role === "Owner" && (
        <button onClick={() => setShowPay(!showPay)} style={{ width: "100%", padding: "12px", background: unlocked ? "#16a34a" : "#f59e0b", color: "#fff", border: "none", borderRadius: "8px", marginTop: "8px", fontWeight: "bold", cursor: "pointer" }}>
          {unlocked ? "✅ Subscription Active - KSh 1000 / Month" : `⭐ Subscribe Now - KSh 1000 / Month - ${daysLeft} days left`}
        </button>
      )}
      {showPay && (
        <div style={{ background: "#fefce8", padding: "14px", borderRadius: "10px", marginTop: "10px", textAlign: "center" }}>
          <b>Pay KSh 1000 to Till: 123456</b><br /><span style={{ fontSize: "13px" }}>1. M-Pesa - Buy Goods - Till 123456<br />2. Pay KSh 1000<br />3. Enter Code Below</span>
          <input placeholder="M-Pesa Code e.g. QK123ABC" value={unlockCode} onChange={e => setUnlockCode(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "10px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <button onClick={checkCode} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", marginTop: "8px", cursor: "pointer" }}>I Have Paid - Unlock</button>
        </div>
      )}

      {lowStock.length > 0 && role === "Owner" && (
        <div style={{ background: "#fee2e2", border: "1px solid #dc2626", padding: "12px", borderRadius: "8px", marginTop: "12px" }}>
          <b style={{ color: "#dc2626" }}>⚠️ LOW STOCK ALERT - {lowStock.length} items running low:</b>
          {lowStock.map((s, idx) => <div key={idx} style={{ fontSize: "14px" }}>• {s.name} - Only {s.qty} left</div>)}
        </div>
      )}
      {totalDeni > 0 && (
        <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", padding: "12px", borderRadius: "8px", marginTop: "12px" }}>
          <b>💳 Total Deni Owed: KSh {totalDeni}</b><br /><span style={{ fontSize: "13px" }}>Go to Deni page to collect.</span>
        </div>
      )}

      <div style={{ display: "flex", gap: "8px", margin: "16px 0", flexWrap: "wrap" }}>
        {["dashboard", "stock", "sales", "deni", "expenses", "customers", ...(role === "Owner" ? ["workers"] : [])].map(p => (
          <button key={p} onClick={() => setPage(p)} style={{ padding: "8px 12px", borderRadius: "20px", border: "none", background: page === p ? "#16a34a" : "#eee", color: page === p ? "#fff" : "#000", cursor: "pointer", textTransform: "capitalize" }}>{p}</button>
        ))}
      </div>

      {page === "dashboard" && (
        <div>
          <div style={{ background: "#16a34a", color: "#fff", padding: "16px", borderRadius: "12px" }}>
            <div>Today Sales: <b>KSh {todayTotal}</b></div>
            <div style={{ fontSize: "13px" }}>Cash: KSh {todayCash} | M-Pesa: KSh {todayMpesa} | Items: {todaySales.length}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "12px" }}>
            <div style={{ background: "#f0fdf4", padding: "12px", borderRadius: "10px" }}><small>Total Sales</small><br /><b>KSh {totalSales}</b></div>
            <div style={{ background: "#fefce8", padding: "12px", borderRadius: "10px" }}><small>Cash</small><br /><b>KSh {cashSales}</b></div>
            <div style={{ background: "#eff6ff", padding: "12px", borderRadius: "10px" }}><small>M-Pesa</small><br /><b>KSh {mpesaSales}</b></div>
            <div style={{ background: "#fef2f2", padding: "12px", borderRadius: "10px" }}><small>Expenses</small><br /><b>KSh {totalExp}</b></div>
          </div>
          {role === "Owner" && <div style={{ background: "#000", color: "#fff", padding: "14px", borderRadius: "10px", marginTop: "12px", textAlign: "center" }}>Profit: <b>KSh {profit}</b> | Deni Owed: <b>KSh {totalDeni}</b></div>}
          {role !== "Owner" && <div style={{ background: "#000", color: "#fff", padding: "14px", borderRadius: "10px", marginTop: "12px", textAlign: "center" }}>Today Sales: <b>KSh {todayTotal}</b></div>}
          <h3>📊 Today's Report - {todayStr}</h3>
          <div style={{ background: "#f9fafb", padding: "12px", borderRadius: "10px" }}>
            <div>Today Sales: KSh {todayTotal}</div>
            <div>Cash Today: KSh {todayCash} | M-Pesa Today: KSh {todayMpesa}</div>
            <div>Items Sold Today: {todaySales.length}</div>
            {role === "Owner" && <div>Profit (All Time): KSh {profit}</div>}
          </div>
          <h3>Recent Sales</h3>
          {sales.slice(-5).reverse().map((s, i) => <div key={i} style={{ padding: "8px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}><span>{s.name} - {s.method} - {s.seller || ""}</span><b>KSh {s.total}</b></div>)}
        </div>
      )}

      {page === "stock" && (
        <div>
          <h3>📦 Stock Management</h3>
          {role === "Owner" ? (
            <div style={{ background: "#f9fafb", padding: "12px", borderRadius: "10px", marginBottom: "12px" }}>
              <input placeholder="Product Name e.g. Sugar" value={name} onChange={e => setName(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
              <input placeholder="Qty e.g. 20" type="number" value={qty} onChange={e => setQty(e.target.value)} style={{ width: "48%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd", marginRight: "4%" }} />
              <input placeholder="Price e.g. 150" type="number" value={price} onChange={e => setPrice(e.target.value)} style={{ width: "48%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <input placeholder="Cost (optional)" type="number" value={cost} onChange={e => setCost(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
              <button onClick={addStock} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", marginTop: "10px", cursor: "pointer" }}>+ Add Stock</button>
            </div>
          ) : <p style={{ background: "#fefce8", padding: "10px", borderRadius: "8px" }}>Only Owner can add stock. You can view and sell.</p>}
          {stock.length === 0 && <p>No stock yet. Owner, add stock above.</p>}
          {stock.map((item, i) => (
            <div key={i} style={{ border: item.qty <= 5 ? "2px solid #dc2626" : "1px solid #eee", background: item.qty <= 5 ? "#fef2f2" : "#fff", padding: "12px", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <b>{item.name}</b><br />
                <span>Qty: {item.qty} | KSh {item.price}</span>
                {item.qty <= 5 && <div style={{ color: "#dc2626", fontWeight: "bold", fontSize: "13px" }}>⚠️ LOW STOCK! Only {item.qty} left - Add more!</div>}
                {item.qty === 0 && <div style={{ color: "#dc2626", fontWeight: "bold", fontSize: "13px" }}>🚫 OUT OF STOCK!</div>}
              </div>
              {role === "Owner" && <button onClick={() => setStock(stock.filter((_, idx) => idx !== i))} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer" }}>Delete</button>}
            </div>
          ))}
        </div>
      )}

      {page === "sales" && (
        <div>
          <h3>🛒 Sell - {user.name}</h3>
          <label>Payment: </label>
          <select value={payMethod} onChange={e => setPayMethod(e.target.value)} style={{ padding: "8px", borderRadius: "8px", marginBottom: "8px" }}>
            <option>Cash</option><option>M-Pesa</option>
          </select>
          <input placeholder="For Deni: Type Customer Name Here First e.g. Kevin" value={deniName} onChange={e => setDeniName(e.target.value)} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #f59e0b", boxSizing: "border-box", marginBottom: "12px", background: "#fffbeb" }} />
          {stock.length === 0 && <p>No stock to sell. Add stock first.</p>}
          {stock.map((item, i) => (
            <div key={i} style={{ border: "1px solid #eee", padding: "12px", borderRadius: "8px", marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><b>{item.name}</b><br /><span>Qty: {item.qty} | KSh {item.price}</span></div>
                <button onClick={() => sell(item, i)} disabled={item.qty <= 0} style={{ background: item.qty <= 0 ? "#ccc" : "#16a34a", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "6px", cursor: "pointer" }}>Sell {payMethod}</button>
              </div>
              <button onClick={() => sellDeni(item, i)} disabled={item.qty <= 0} style={{ width: "100%", padding: "8px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: "6px", marginTop: "6px", cursor: "pointer" }}>💳 Sell on Deni / Credit</button>
            </div>
          ))}
        </div>
      )}

      {page === "deni" && (
        <div>
          <h3>💳 Deni - Who Owes You</h3>
          <div style={{ background: "#fef3c7", padding: "12px", borderRadius: "10px", marginBottom: "12px" }}><b>Total Owed: KSh {totalDeni}</b></div>
          {debts.length === 0 && <p>No Deni yet. To add Deni: Go to Sales, type customer name, press "Sell on Deni".</p>}
          {debts.map((d, i) => (
            <div key={i} style={{ padding: "12px", border: "1px solid #eee", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", background: d.paid ? "#f0fdf4" : "#fff" }}>
              <div><b>{d.customer}</b> - {d.item}<br /><span>KSh {d.amount} | {d.date} | {d.paid ? "✅ PAID" : "⏳ NOT PAID"}</span></div>
              {!d.paid && <button onClick={() => { const nd = [...debts]; nd[i].paid = true; setDebts(nd); setSales([...sales, { name: d.item + " (Deni Paid)", total: d.amount, method: "Cash", date: todayStr, time: new Date().toLocaleTimeString(), seller: user?.name }]); }} style={{ background: "#16a34a", color: "#fff", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer" }}>Mark Paid</button>}
            </div>
          ))}
        </div>
      )}

      {page === "expenses" && (
        <div>
          <h3>💸 Expenses</h3>
          <input placeholder="Expense e.g. Transport" value={expName} onChange={e => setExpName(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <input placeholder="Amount" type="number" value={expAmt} onChange={e => setExpAmt(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <button onClick={addExpense} style={{ width: "100%", padding: "12px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>+ Add Expense</button>
          <div style={{ marginTop: "12px" }}>{expenses.map((x, i) => <div key={i} style={{ padding: "8px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between" }}><span>{x.name} - {x.date}</span><b>KSh {x.amount}</b></div>)}</div>
        </div>
      )}

      {page === "customers" && (
        <div>
          <h3>👥 Customers</h3>
          <input placeholder="Customer Name" value={custName} onChange={e => setCustName(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <input placeholder="Phone" value={custPhone} onChange={e => setCustPhone(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <button onClick={addCustomer} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>+ Add Customer</button>
          <div style={{ marginTop: "12px" }}>{customers.map((c, i) => <div key={i} style={{ padding: "10px", border: "1px solid #eee", borderRadius: "8px", marginBottom: "8px" }}><b>{c.name}</b><br />{c.phone}</div>)}</div>
        </div>
      )}

      {page === "workers" && role === "Owner" && (
        <div>
          <h3>👷 Workers - Created by Owner Only</h3>
          <p style={{ fontSize: "13px", background: "#fefce8", padding: "10px", borderRadius: "8px" }}>Worker can ONLY sell. Worker cannot see Profit, cannot delete stock, cannot see Subscription. Worker needs PIN to login.</p>
          <input placeholder="Worker Name e.g. John" value={workerName} onChange={e => setWorkerName(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <input placeholder="Worker PIN e.g. 5555 - Tell worker this PIN" value={workerPin} onChange={e => setWorkerPin(e.target.value)} style={{ width: "100%", padding: "10px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ddd", boxSizing: "border-box" }} />
          <button onClick={addWorker} style={{ width: "100%", padding: "12px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>+ Add Worker</button>
          <div style={{ marginTop: "12px" }}>{workers.map((w, i) => <div key={i} style={{ padding: "10px", border: "1px solid #eee", borderRadius: "8px", marginBottom: "8px", display: "flex", justifyContent: "space-between" }}><span><b>{w.name}</b> - PIN: {w.pin}</span><button onClick={() => setWorkers(workers.filter((_, idx) => idx !== i))} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer" }}>Remove</button></div>)}</div>
        </div>
      )}
    </div>
  );
}