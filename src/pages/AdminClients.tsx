import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, Plus, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

const AdminClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [deleteClient, setDeleteClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [saving, setSaving] = useState(false);

  const fetchClients = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'client')
      .order('created_at', { ascending: false });
    setClients((data as Client[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchClients(); }, []);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Sign up the user via Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: { name: formData.name, phone: formData.phone, role: 'client' },
        },
      });

      if (authError) {
        toast.error(authError.message);
        setSaving(false);
        return;
      }

      if (authData.user) {
        // Insert into users table
        const { error: profileError } = await supabase.from('users').insert({
          id: authData.user.id,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: 'client',
        });

        if (profileError) {
          toast.error('User created but profile failed: ' + profileError.message);
        } else {
          toast.success('Client added successfully!');
        }
      }

      setShowAddDialog(false);
      setFormData({ name: '', email: '', phone: '', password: '' });
      fetchClients();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add client');
    }
    setSaving(false);
  };

  const handleDeleteClient = async () => {
    if (!deleteClient) return;
    setSaving(true);
    try {
      // Delete from users table (auth user remains but profile is removed)
      const { error } = await supabase.from('users').delete().eq('id', deleteClient.id);
      if (error) {
        toast.error('Failed to delete: ' + error.message);
      } else {
        toast.success(`${deleteClient.name} has been removed.`);
        fetchClients();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete client');
    }
    setDeleteClient(null);
    setSaving(false);
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Clients
          </h1>
          <button onClick={() => setShowAddDialog(true)} className="salon-btn-primary">
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>

        <div className="salon-card overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : clients.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center font-medium">No clients registered yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Client</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Email</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Phone</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Joined</th>
                  <th className="pb-3 text-right text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary">
                          {getInitials(c.name)}
                        </div>
                        <span className="font-semibold text-foreground">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-4 text-muted-foreground">{c.email}</td>
                    <td className="py-4 text-muted-foreground">{c.phone}</td>
                    <td className="py-4 text-muted-foreground">{new Date(c.created_at).toLocaleDateString('en-KE')}</td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => setDeleteClient(c)}
                        className="salon-btn-ghost text-destructive hover:bg-destructive/10"
                        title="Delete client"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Client Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddClient} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <input
                type="text"
                className="salon-input w-full mt-1"
                placeholder="Full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                className="salon-input w-full mt-1"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Phone</label>
              <input
                type="text"
                className="salon-input w-full mt-1"
                placeholder="0712345678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Password</label>
              <input
                type="password"
                className="salon-input w-full mt-1"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Adding...' : 'Add Client'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteClient} onOpenChange={(open) => !open && setDeleteClient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Client</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove <strong>{deleteClient?.name}</strong>? This will delete their profile from the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteClient} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {saving ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default AdminClients;
