import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Settings, Plus, Trash2, Edit } from 'lucide-react';

interface Service {
  id: string;
  service_name: string;
  price: number;
}

const AdminServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const fetchServices = async () => {
    const { data } = await supabase.from('services').select('*').order('service_name');
    setServices((data as Service[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await supabase.from('services').update({ service_name: name, price: Number(price) }).eq('id', editingId);
    } else {
      await supabase.from('services').insert({ service_name: name, price: Number(price) });
    }
    setName('');
    setPrice('');
    setEditingId(null);
    setShowForm(false);
    fetchServices();
  };

  const handleEdit = (s: Service) => {
    setName(s.service_name);
    setPrice(String(s.price));
    setEditingId(s.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service?')) return;
    await supabase.from('services').delete().eq('id', id);
    fetchServices();
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Services
          </h1>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setName(''); setPrice(''); }} className="salon-btn-primary">
            <Plus className="w-4 h-4" />
            Add Service
          </button>
        </div>

        {showForm && (
          <div className="salon-card mb-6">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4">
              {editingId ? 'Edit Service' : 'New Service'}
            </h2>
            <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-3">
              <input type="text" className="salon-input flex-1" placeholder="Service name" value={name} onChange={(e) => setName(e.target.value)} required />
              <input type="number" className="salon-input w-full sm:w-40" placeholder="Price (KSh)" value={price} onChange={(e) => setPrice(e.target.value)} required />
              <button type="submit" className="salon-btn-primary whitespace-nowrap">
                {editingId ? 'Update' : 'Add'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="salon-btn-outline">Cancel</button>
            </form>
          </div>
        )}

        <div className="salon-card">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : services.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center font-medium">No services yet. Add your first service!</p>
          ) : (
            <div className="space-y-3">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border/50 transition-all duration-200 hover:shadow-md">
                  <div>
                    <p className="font-semibold text-foreground">{s.service_name}</p>
                    <p className="text-sm text-primary font-bold">KSh {s.price}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(s)} className="salon-btn-ghost"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(s.id)} className="salon-btn-ghost text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminServices;
