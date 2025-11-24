import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Design, Quote } from '../lib/supabase';
import { Package, DollarSign, Search, Filter, Eye, Calendar, Loader2 } from 'lucide-react';

export default function ManufacturerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [myQuotes, setMyQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    if (user) {
      fetchDesigns();
      fetchMyQuotes();
    }
  }, [user]);

  const fetchDesigns = async () => {
    try {
      const { data, error } = await supabase
        .from('designs')
        .select('*, profiles(*)')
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

  const fetchMyQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*, designs(*)')
        .eq('manufacturer_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyQuotes(data || []);
    } catch (error) {
      console.error('Error fetching quotes:', error);
    }
  };

  const handleViewDesign = async (designId: string) => {
    try {
      // Record view (ignore if already viewed)
      await supabase.from('design_views').upsert(
        {
          design_id: designId,
          manufacturer_id: user?.id,
        },
        { onConflict: 'design_id,manufacturer_id', ignoreDuplicates: true }
      );

      // Increment view count manually since RPC might not exist
      // First get current count
      const { data: currentDesign } = await supabase
        .from('designs')
        .select('view_count')
        .eq('id', designId)
        .single();

      if (currentDesign) {
        await supabase
          .from('designs')
          .update({ view_count: (currentDesign.view_count || 0) + 1 })
          .eq('id', designId);
      }

      // Send notification (handle potential RLS errors gracefully)
      try {
        const design = designs.find((d) => d.id === designId);
        if (design) {
          await supabase.from('notifications').insert([
            {
              user_id: design.user_id,
              type: 'view',
              title: 'New View',
              message: `A manufacturer viewed your design "${design.title}"`,
              related_id: designId,
            },
          ]);
        }
      } catch (notifyError) {
        // Ignore notification errors (likely RLS) to not block navigation
        console.warn('Could not send notification:', notifyError);
      }

      navigate(`/design/${designId}`);
    } catch (error) {
      console.error('Error recording view:', error);
      navigate(`/design/${designId}`);
    }
  };

  const filteredDesigns = designs.filter((design) => {
    const matchesSearch =
      design.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      design.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || design.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(designs.map((d) => d.category).filter((c): c is string => !!c)));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8" style={{ marginTop: '50px' }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manufacturer Dashboard</h1>
          <p className="text-gray-600 mt-1">Browse projects and submit quotes</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Available Projects</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{designs.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">My Quotes</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{myQuotes.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Quotes</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {myQuotes.filter((q) => q.status === 'pending').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search designs..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer min-w-[180px]"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Projects</h2>

            {filteredDesigns.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No projects match your search</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredDesigns.map((design) => (
                  <div
                    key={design.id}
                    onClick={() => handleViewDesign(design.id)}
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
                          {design.title}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2">{design.description}</p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      {design.category && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Category</span>
                          <span className="font-medium text-gray-900">{design.category}</span>
                        </div>
                      )}
                      {design.material_preference && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Material</span>
                          <span className="font-medium text-gray-900">{design.material_preference}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Quantity</span>
                        <span className="font-medium text-gray-900">{design.quantity} units</span>
                      </div>
                      {design.budget_range && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Budget</span>
                          <span className="font-medium text-green-600">{design.budget_range}</span>
                        </div>
                      )}
                      {design.deadline && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Deadline</span>
                          <span className="font-medium text-gray-900">
                            {new Date(design.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Eye className="w-4 h-4" />
                        <span>{design.view_count} views</span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(design.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">My Recent Quotes</h2>
          </div>

          <div className="divide-y divide-gray-200">
            {myQuotes.length === 0 ? (
              <div className="p-12 text-center">
                <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No quotes submitted yet</p>
              </div>
            ) : (
              myQuotes.slice(0, 5).map((quote) => (
                <div key={quote.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{quote.designs?.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{quote.message}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        quote.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : quote.status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {quote.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm mt-3">
                    <div className="flex items-center space-x-1 text-green-600 font-semibold">
                      <DollarSign className="w-4 h-4" />
                      <span>{quote.price} {quote.currency}</span>
                    </div>
                    <div className="text-gray-600">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      {quote.delivery_days} days
                    </div>
                    <div className="text-gray-400 text-xs">
                      {new Date(quote.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
