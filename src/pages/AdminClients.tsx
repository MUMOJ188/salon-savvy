import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Users } from 'lucide-react';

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

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" />
          Clients
        </h1>

        <div className="salon-card overflow-x-auto">
          {loading ? (
            <p className="text-muted-foreground text-sm py-6 text-center">Loading...</p>
          ) : clients.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6 text-center">No clients registered yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-muted-foreground font-medium">Name</th>
                  <th className="pb-3 text-muted-foreground font-medium">Email</th>
                  <th className="pb-3 text-muted-foreground font-medium">Phone</th>
                  <th className="pb-3 text-muted-foreground font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-3 font-medium text-foreground">{c.name}</td>
                    <td className="py-3 text-muted-foreground">{c.email}</td>
                    <td className="py-3 text-muted-foreground">{c.phone}</td>
                    <td className="py-3 text-muted-foreground">{new Date(c.created_at).toLocaleDateString('en-KE')}</td>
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
