import { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Search, RefreshCw, Package, ImagePlus, X } from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { productsApi } from '../services/api';
import { API_BASE } from '../services/baseUrl';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics','Accessories','Fashion','Footwear','Construction','Food & Beverage','Office','Stationery','Healthcare','Other'];
const EMPTY_FORM = { name: '', category: '', sku: '', buyPrice: '', sellPrice: '', minPrice: '', quantity: '', reorderLevel: '5', description: '', supplier: '' };

function StockBadge({ quantity, reorderLevel }) {
  if (quantity <= 0) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Out of Stock</span>;
  if (quantity <= reorderLevel) return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Low Stock</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">In Stock</span>;
}

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(Number(v) || 0);

export default function Products() {
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm,    setShowForm]    = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [formData,    setFormData]    = useState(EMPTY_FORM);
  const [imageFile,   setImageFile]   = useState(null);
  const [imagePreview,setImagePreview]= useState(null);
  const [saving,      setSaving]      = useState(false);
  const fileRef = useRef();

  async function load() {
    setLoading(true);
    try {
      const res = await productsApi.list();
      if (res?.ok) setProducts(res.products || []);
      else toast.error(res?.message || 'Failed to load products.');
    } catch (err) {
      toast.error(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openAdd() {
    setEditing(null);
    setFormData(EMPTY_FORM);
    setImageFile(null);
    setImagePreview(null);
    setShowForm(true);
  }

  function openEdit(p) {
    setEditing(p);
    setFormData({
      name:        p.name || '',
      category:    p.category || '',
      sku:         p.sku || '',
      buyPrice:    String(p.buy_price || ''),
      sellPrice:   String(p.sell_price || ''),
      minPrice:    String(p.min_price || ''),
      quantity:    String(p.quantity || '0'),
      reorderLevel:String(p.reorder_level || '5'),
      description: p.description || '',
      supplier:    p.supplier || '',
    });
    setImageFile(null);
    setImagePreview(p.image_url ? `${API_BASE}${p.image_url}` : null);
    setShowForm(true);
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function field(key, value) {
    setFormData(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.sku || !formData.sellPrice) {
      return toast.error('Name, category, SKU and sell price are required.');
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name',         formData.name);
      fd.append('category',     formData.category);
      fd.append('sku',          formData.sku);
      fd.append('buyPrice',     formData.buyPrice);
      fd.append('sellPrice',    formData.sellPrice);
      fd.append('minPrice',     formData.minPrice);
      fd.append('quantity',     formData.quantity || '0');
      fd.append('reorderLevel', formData.reorderLevel || '5');
      fd.append('description',  formData.description);
      fd.append('supplier',     formData.supplier);
      if (imageFile) fd.append('image', imageFile);

      let res;
      if (editing) {
        res = await productsApi.update(editing.id, fd);
        if (res?.ok) {
          await load();
          toast.success('Product updated successfully.');
        } else {
          toast.error(res?.message || 'Failed to update product.');
        }
      } else {
        res = await productsApi.create(fd);
        if (res?.ok) {
          await load();
          toast.success('Product added successfully.');
        } else {
          toast.error(res?.message || 'Failed to add product.');
        }
      }
      if (res?.ok) {
        setShowForm(false);
        setImageFile(null);
        setImagePreview(null);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      const res = await productsApi.delete(id);
      if (res?.ok) {
        await load();
        toast.success('Product deleted.');
      } else {
        toast.error(res?.message || 'Failed to delete product.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete product.');
    }
  }

  const filtered = products.filter(p =>
    (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.sku || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalValue = products.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.sell_price || 0), 0);
  const lowStock   = products.filter(p => p.quantity > 0 && p.quantity <= p.reorder_level).length;
  const outOfStock = products.filter(p => p.quantity <= 0).length;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Products</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{products.length}</p>
          <p className="text-xs text-gray-400 mt-1">Inventory value: {fmt(totalValue)}</p>
        </div>
        <div className="p-5 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{lowStock}</p>
          <p className="text-xs text-gray-400 mt-1">Need reordering soon</p>
        </div>
        <div className="p-5 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{outOfStock}</p>
          <p className="text-xs text-gray-400 mt-1">Requires immediate action</p>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{editing ? 'Edit Product' : 'Add New Product'}</CardTitle>
              <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* Image upload */}
              <div className="sm:col-span-2 lg:col-span-3">
                <div className="flex items-center gap-4">
                  <div
                    className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors overflow-hidden"
                    onClick={() => fileRef.current?.click()}>
                    {imagePreview
                      ? <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                      : <ImagePlus className="h-8 w-8 text-gray-400" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Product Image</p>
                    <p className="text-xs text-gray-400 mb-2">Click to upload (optional, max 5MB)</p>
                    <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                      Choose Image
                    </Button>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name *</label>
                <input type="text" className="input w-full" value={formData.name}
                  onChange={e => field('name', e.target.value)} placeholder="e.g. Solar Panel 200W" required />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                <select className="select w-full" value={formData.category}
                  onChange={e => field('category', e.target.value)} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* SKU */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU *</label>
                <input type="text" className="input w-full" value={formData.sku}
                  onChange={e => field('sku', e.target.value)} placeholder="e.g. ELEC-SOL-001" required />
              </div>

              {/* Buy Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Buy Price (RWF)</label>
                <input type="number" min="0" className="input w-full" value={formData.buyPrice}
                  onChange={e => field('buyPrice', e.target.value)} placeholder="0" />
              </div>

              {/* Sell Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sell Price (RWF) *</label>
                <input type="number" min="0" className="input w-full" value={formData.sellPrice}
                  onChange={e => field('sellPrice', e.target.value)} placeholder="0" required />
              </div>

              {/* Min Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Min Price (RWF)</label>
                <input type="number" min="0" className="input w-full" value={formData.minPrice}
                  onChange={e => field('minPrice', e.target.value)} placeholder="Lowest allowed" />
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Quantity</label>
                <input type="number" min="0" className="input w-full" value={formData.quantity}
                  onChange={e => field('quantity', e.target.value)} placeholder="0" />
              </div>

              {/* Reorder Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reorder Level</label>
                <input type="number" min="0" className="input w-full" value={formData.reorderLevel}
                  onChange={e => field('reorderLevel', e.target.value)} placeholder="5" />
              </div>

              {/* Supplier */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Supplier</label>
                <input type="text" className="input w-full" value={formData.supplier}
                  onChange={e => field('supplier', e.target.value)} placeholder="Supplier name" />
              </div>

              {/* Description */}
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea rows={2} className="input w-full resize-none" value={formData.description}
                  onChange={e => field('description', e.target.value)} placeholder="Optional product description" />
              </div>

              {/* Actions */}
              <div className="sm:col-span-2 lg:col-span-3 flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]">
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Products List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle>All Products ({filtered.length})</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="text" className="input pl-9 w-64" placeholder="Search by name, category, SKU..."
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              Loading products...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3 text-gray-400">
              <Package className="h-10 w-10" />
              <p>{searchQuery ? 'No products match your search.' : 'No products yet. Add your first product!'}</p>
              {!searchQuery && (
                <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 tracking-wide text-left">
                    <th className="pb-3 pr-4">Product</th>
                    <th className="pb-3 pr-4">Category</th>
                    <th className="pb-3 pr-4">SKU</th>
                    <th className="pb-3 pr-4 text-right">Buy Price</th>
                    <th className="pb-3 pr-4 text-right">Sell Price</th>
                    <th className="pb-3 pr-4 text-right">Stock</th>
                    <th className="pb-3 pr-4 text-center">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {p.image_url
                            ? <img src={`${API_BASE}${p.image_url}`} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                            : <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                <Package className="h-4 w-4 text-gray-400" />
                              </div>}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                            {p.supplier && <p className="text-xs text-gray-400">{p.supplier}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-block px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 font-mono text-xs">{p.sku}</td>
                      <td className="py-3 pr-4 text-right text-gray-600 dark:text-gray-400">{fmt(p.buy_price)}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-gray-900 dark:text-white">{fmt(p.sell_price)}</td>
                      <td className="py-3 pr-4 text-right">
                        <span className={`font-semibold ${p.quantity <= 0 ? 'text-red-600' : p.quantity <= p.reorder_level ? 'text-amber-600' : 'text-gray-900 dark:text-white'}`}>
                          {p.quantity}
                        </span>
                        <span className="text-xs text-gray-400 ml-1">/ {p.reorder_level} min</span>
                      </td>
                      <td className="py-3 pr-4 text-center">
                        <StockBadge quantity={p.quantity} reorderLevel={p.reorder_level} />
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openEdit(p)}
                            className="p-1.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500" title="Edit">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
