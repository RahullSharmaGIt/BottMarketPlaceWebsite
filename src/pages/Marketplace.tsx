import React, { useEffect, useState } from 'react';
import { supabase, Design } from '../lib/supabase';
import { Search, Filter, Box, Clock, DollarSign } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Link } from 'react-router-dom';

export default function Marketplace() {
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchDesigns();
  }, []);

  const fetchDesigns = async () => {
    try {
      const { data, error } = await supabase
        .from('designs')
        .select('*, profiles(full_name, company_name)')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDesigns(data || []);
    } catch (error) {
      console.error('Error fetching designs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDesigns = designs.filter(design => {
    const matchesSearch = design.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         design.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || design.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-industrial-900 pt-20 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Marketplace</h1>
            <p className="mt-1 text-industrial-400">Browse open requests for manufacturing</p>
          </div>
          
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-industrial-500" />
              <Input
                placeholder="Search designs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-industrial-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-full w-full appearance-none rounded-lg border border-industrial-600 bg-industrial-800/50 pl-10 pr-8 py-2 text-white focus:border-accent-orange focus:outline-none focus:ring-1 focus:ring-accent-orange sm:w-48"
              >
                <option value="all">All Categories</option>
                <option value="cnc">CNC Machining</option>
                <option value="3d-print">3D Printing</option>
                <option value="sheet-metal">Sheet Metal</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-orange border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDesigns.map((design) => (
              <Link key={design.id} to={`/design/${design.id}`}>
                <Card className="h-full p-6 group hover:border-accent-orange/50 transition-colors">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="rounded-lg bg-industrial-800 p-3 text-accent-orange group-hover:bg-accent-orange/10 transition-colors">
                      <Box className="h-6 w-6" />
                    </div>
                    <Badge variant="default">{design.category || 'General'}</Badge>
                  </div>

                  <h3 className="mb-2 text-xl font-bold text-white group-hover:text-accent-orange transition-colors">
                    {design.title}
                  </h3>
                  <p className="mb-4 line-clamp-2 text-sm text-industrial-400">
                    {design.description || 'No description provided'}
                  </p>

                  <div className="mt-auto space-y-3 border-t border-industrial-700 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-industrial-300">
                        <Clock className="mr-2 h-4 w-4" />
                        <span>{design.deadline ? new Date(design.deadline).toLocaleDateString() : 'No deadline'}</span>
                      </div>
                      <div className="flex items-center text-industrial-300">
                        <DollarSign className="mr-2 h-4 w-4" />
                        <span>{design.budget_range || 'Negotiable'}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-industrial-500">
                      <span>Qty: {design.quantity}</span>
                      <span>{design.material_preference || 'Any Material'}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}

            {filteredDesigns.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <Box className="mx-auto h-12 w-12 text-industrial-600" />
                <h3 className="mt-2 text-lg font-medium text-white">No designs found</h3>
                <p className="text-industrial-400">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
