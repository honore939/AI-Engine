import { useState, useEffect } from "react";
import { ShoppingCart, Plus, Trash2, Search, RefreshCw, CheckCircle, AlertTriangle, Package } from "lucide-react";
import { productsApi, salesApi } from "../services/api";
import Button from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import toast from "react-hot-toast";

const FMT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const fmt = v => "RWF " + FMT.format(Number(v) || 0);

export default function Sales() {
  const [products,      setProducts]      = useState([]);
  const [search,        setSearch]        = useState("");
  const [items,         setItems]         = useState([]);
  const [customerName,  setCustomerName]  = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes,         setNotes]         = useState("");
  const [submitting,    setSubmitting]    = useState(false);
  const [recentSales,   setRecentSales]   = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  useEffect(() => {
    loadProducts();
    loadRecent();
  }, []);

  async function loadProducts() {
    try {
      const res = await productsApi.list();
      if (res?.ok) setProducts(res.products || []);
    } catch {}
  }

  async function loadRecent() {
    setLoadingRecent(true);
    try {
      const res = await salesApi.list({ limit: 10, offset: 0 });
      if (res?.ok) setRecentSales(res.sales || []);
    } catch {}
    setLoadingRecent(false);
  }

  const filteredProducts = products.filter(p =>
    (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (p.sku  || "").toLowerCase().includes(search.toLowerCase())
  );

  function addToCart(product) {
    if (items.find(i => i.productId === product.id)) {
      toast("Product already in cart. Adjust qty below.", { icon: "ℹ️" });
      return;
    }
    if (product.quantity <= 0) {
      toast.error(`${product.name} is out of stock.`);
      return;
    }
    const minPrice = Number(product.min_price) || Number(product.buy_price) * 1.05 || 0;
    setItems(prev => [...prev, {
      productId:     product.id,
      productName:   product.name,
      sku:           product.sku,
      maxQty:        product.quantity,
      quantity:      1,
      unitPrice:     Number(product.sell_price),
      originalPrice: Number(product.sell_price),
      minPrice,
      lineTotal:     Number(product.sell_price),
      belowMin:      false,
    }]);
    setSearch("");
  }

  function updateItem(idx, field, raw) {
    setItems(prev => prev.map((item, i) => {
      if (i !== idx) return item;
      const value = Number(raw);
      const next  = { ...item, [field]: value };
      next.lineTotal = next.unitPrice * next.quantity;
      next.belowMin  = next.unitPrice < next.minPrice;
      return next;
    }));
  }

  function removeItem(idx) {
    setItems(prev => prev.filter((_, i) => i !== idx));
  }

  const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);
  const hasErrors   = items.some(i => i.belowMin || i.quantity <= 0 || i.quantity > i.maxQty);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!items.length) { toast.error("Add at least one product."); return; }
    if (hasErrors)     { toast.error("Fix errors before submitting."); return; }

    setSubmitting(true);
    try {
      const res = await salesApi.create({
        customerName,
        customerPhone,
        paymentMethod,
        notes,
        items: items.map(i => ({
          productId: i.productId,
          quantity:  i.quantity,
          unitPrice: i.unitPrice,
        })),
      });
      if (res?.ok) {
        toast.success(`Sale #${res.sale?.id} recorded! Total: ${fmt(totalAmount)}`);
        setItems([]);
        setCustomerName("");
        setCustomerPhone("");
        setNotes("");
        loadRecent();
        loadProducts(); // refresh stock
      } else {
        toast.error(res?.message || "Failed to record sale.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to record sale.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <ShoppingCart className="h-6 w-6 text-blue-600" />
          Record Sale
        </h1>
        <Button variant="outline" onClick={() => { loadProducts(); loadRecent(); }}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — Product Search & Cart */}
        <div className="lg:col-span-2 space-y-4">

          {/* Product Search */}
          <Card>
            <CardHeader>
              <CardTitle>Search Products</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  className="input pl-9 w-full"
                  placeholder="Search by name or SKU..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              {search && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-100 dark:divide-gray-800 max-h-56 overflow-y-auto">
                  {filteredProducts.length === 0 ? (
                    <div className="p-4 text-center text-gray-400 text-sm">No matching products</div>
                  ) : filteredProducts.map(p => (
                    <div key={p.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.sku} &bull; Stock: {p.quantity} &bull; {fmt(p.sell_price)}</p>
                      </div>
                      <Button
                        size="sm"
                        disabled={p.quantity <= 0}
                        onClick={() => addToCart(p)}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card>
            <CardHeader>
              <CardTitle>Cart ({items.length} item{items.length !== 1 ? "s" : ""})</CardTitle>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2 text-gray-400">
                  <Package className="h-8 w-8" />
                  <p className="text-sm">Search and add products above</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div key={item.productId} className={`p-3 rounded-lg border ${item.belowMin || item.quantity <= 0 ? "border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-800" : "border-gray-200 dark:border-gray-700"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{item.productName}</p>
                          <p className="text-xs text-gray-400">SKU: {item.sku} &bull; Max: {item.maxQty} &bull; Min price: {fmt(item.minPrice)}</p>
                        </div>
                        <button onClick={() => removeItem(idx)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-xs text-gray-500">Qty</label>
                          <input
                            type="number" min="1" max={item.maxQty}
                            className={`input w-full text-sm ${item.quantity <= 0 || item.quantity > item.maxQty ? "border-red-400" : ""}`}
                            value={item.quantity}
                            onChange={e => updateItem(idx, "quantity", e.target.value)}
                          />
                          {item.quantity > item.maxQty && <p className="text-xs text-red-500 mt-0.5">Max {item.maxQty}</p>}
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Unit Price</label>
                          <input
                            type="number" min="0"
                            className={`input w-full text-sm ${item.belowMin ? "border-red-400" : ""}`}
                            value={item.unitPrice}
                            onChange={e => updateItem(idx, "unitPrice", e.target.value)}
                          />
                          {item.belowMin && <p className="text-xs text-red-500 mt-0.5">Below min {fmt(item.minPrice)}</p>}
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Line Total</label>
                          <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{fmt(item.lineTotal)}</p>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-sm text-gray-500">Total Amount</span>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{fmt(totalAmount)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — Customer Info & Submit */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sale Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer Name</label>
                  <input type="text" className="input w-full" placeholder="Optional" value={customerName}
                    onChange={e => setCustomerName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer Phone</label>
                  <input type="tel" className="input w-full" placeholder="e.g. +250788..." value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method</label>
                  <select className="select w-full" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="mobile_money">Mobile Money (MoMo)</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
                  <textarea rows={2} className="input w-full resize-none" placeholder="Optional notes..."
                    value={notes} onChange={e => setNotes(e.target.value)} />
                </div>

                {hasErrors && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    Fix quantity or price errors in the cart first.
                  </div>
                )}

                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between text-sm text-gray-500 mb-3">
                    <span>Total</span>
                    <span className="font-bold text-gray-900 dark:text-white">{fmt(totalAmount)}</span>
                  </div>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    {submitting
                      ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Recording...</>
                      : <><CheckCircle className="h-4 w-4 mr-2" />Record Sale</>}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Recent Sales */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingRecent ? (
                <div className="flex items-center justify-center h-20 text-gray-400">
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />Loading...
                </div>
              ) : recentSales.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-4">No sales yet</p>
              ) : (
                <div className="space-y-2">
                  {recentSales.map(s => (
                    <div key={s.id} className="flex items-center justify-between py-1.5 text-sm">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Sale #{s.id}</p>
                        <p className="text-xs text-gray-400">{s.customer_name || "Walk-in"} &bull; {new Date(s.sale_date).toLocaleDateString()}</p>
                      </div>
                      <span className="font-semibold text-green-600 dark:text-green-400">{fmt(s.total_amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
