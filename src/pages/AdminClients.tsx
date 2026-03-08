import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Users } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
}

const AdminClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'client')
        .order('created_at', { ascending: false });
      setClients((data as Client[]) || []);
      setLoading(false);
    };
    fetchClients();
  }, []);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" />
          Clients
        </h1>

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
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Role</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Date Registered</th>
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
                    <td className="py-4 text-muted-foreground">{c.phone || '—'}</td>
                    <td className="py-4">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-accent/15 text-accent text-xs font-semibold capitalize">{c.role}</span>
                    </td>
                    <td className="py-4 text-muted-foreground">{new Date(c.created_at).toLocaleDateString('en-KE')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminClients;
