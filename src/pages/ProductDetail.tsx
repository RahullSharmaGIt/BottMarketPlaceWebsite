import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Design, Quote } from '../lib/supabase';
import {
  Package,
  Clock,
  DollarSign,
  FileText,
  MessageSquare,
  Send,
  Loader2,
  ChevronLeft,
  Download,
  CheckCircle,
  XCircle,
  User,
  Calendar,
  Eye,
} from 'lucide-react';

import { useParams, useNavigate } from 'react-router-dom';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const designId = id;
  const { user, profile } = useAuth();
  const [design, setDesign] = useState<Design | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [quoteForm, setQuoteForm] = useState({
    price: '',
    delivery_days: '',
    message: '',
    feasibility: 'feasible' as 'feasible' | 'challenging' | 'not-feasible',
  });

  useEffect(() => {
    if (designId) {
      fetchDesignDetails();
      fetchQuotes();
    }
  }, [designId]);

  const fetchDesignDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('designs')
        .select('*, profiles(*)')
        .eq('id', designId)
        .maybeSingle();

      if (error) throw error;
      setDesign(data);
    } catch (error) {
      console.error('Error fetching design:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*, profiles(*)')
        .eq('design_id', designId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuotes(data || []);
    } catch (error) {
      console.error('Error fetching quotes:', error);
    }
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase.from('quotes').insert([
        {
          design_id: designId,
          manufacturer_id: user?.id,
          price: parseFloat(quoteForm.price),
          delivery_days: parseInt(quoteForm.delivery_days),
          message: quoteForm.message,
          feasibility: quoteForm.feasibility,
        },
      ]);

      if (error) throw error;

      if (design) {
        await supabase.from('notifications').insert([
          {
            user_id: design.user_id,
            type: 'quote',
            title: 'New Quote Received',
            message: `You received a quote for "${design.title}" - $${quoteForm.price}`,
            related_id: designId,
          },
        ]);

        await supabase
          .from('designs')
          .update({ status: 'quoted' })
          .eq('id', designId);
      }

      setShowQuoteModal(false);
      setQuoteForm({
        price: '',
        delivery_days: '',
        message: '',
        feasibility: 'feasible',
      });
      fetchQuotes();
      fetchDesignDetails();
    } catch (error) {
      console.error('Error submitting quote:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!design) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Design Not Found</h2>
          <button
            onClick={() => navigate('/marketplace')}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === design.user_id;
  const isManufacturer = profile?.user_role === 'manufacturer';
  const hasQuoted = quotes.some((q) => q.manufacturer_id === user?.id);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate('/marketplace')}
          className="text-gray-600 hover:text-gray-900 mb-6 flex items-center space-x-2"
        >
          <span>←</span>
          <span>Back to Marketplace</span>
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                <Package className="w-32 h-32 text-blue-400" />
              </div>

              <div className="p-8">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{design.title}</h1>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{design.profiles?.full_name || 'Anonymous'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(design.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{design.view_count} views</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      design.status === 'open'
                        ? 'bg-green-100 text-green-700'
                        : design.status === 'quoted'
                        ? 'bg-blue-100 text-blue-700'
                        : design.status === 'in-progress'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {design.status}
                  </span>
                </div>

                <div className="prose max-w-none mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-600 leading-relaxed">
                    {design.description || 'No description provided for this design.'}
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 p-6 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-3">Project Details</h3>
                    <div className="space-y-2">
                      {design.category && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Category</span>
                          <span className="text-sm font-medium text-gray-900">{design.category}</span>
                        </div>
                      )}
                      {design.material_preference && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Material</span>
                          <span className="text-sm font-medium text-gray-900">{design.material_preference}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Quantity</span>
                        <span className="text-sm font-medium text-gray-900">{design.quantity} units</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-600 mb-3">Requirements</h3>
                    <div className="space-y-2">
                      {design.budget_range && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Budget Range</span>
                          <span className="text-sm font-medium text-green-600">{design.budget_range}</span>
                        </div>
                      )}
                      {design.deadline && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Deadline</span>
                          <span className="text-sm font-medium text-gray-900">
                            {new Date(design.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {design.file_type && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">File Type</span>
                          <span className="text-sm font-medium text-gray-900">{design.file_type}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Quotes ({quotes.length})
                </h2>
                {isManufacturer && !isOwner && (
                  <button
                    onClick={() => setShowQuoteModal(true)}
                    disabled={hasQuoted}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    <span>{hasQuoted ? 'Quote Submitted' : 'Send Quote'}</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-gray-200">
                {quotes.length === 0 ? (
                  <div className="p-12 text-center">
                    <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No quotes yet</p>
                    {isManufacturer && !isOwner && (
                      <button
                        onClick={() => setShowQuoteModal(true)}
                        className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Be the first to quote
                      </button>
                    )}
                  </div>
                ) : (
                  quotes.map((quote) => (
                    <div key={quote.id} className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-gray-900">
                              {quote.profiles?.company_name || quote.profiles?.full_name || 'Manufacturer'}
                            </h3>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                quote.feasibility === 'feasible'
                                  ? 'bg-green-100 text-green-700'
                                  : quote.feasibility === 'challenging'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {quote.feasibility}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{quote.message}</p>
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

                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2 text-green-600 font-semibold">
                          <DollarSign className="w-5 h-5" />
                          <span className="text-xl">{quote.price} {quote.currency}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="w-5 h-5" />
                          <span>{quote.delivery_days} days delivery</span>
                        </div>
                        <span className="text-sm text-gray-400">
                          {new Date(quote.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {isManufacturer && !isOwner && (
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-semibold mb-3">Interested in this project?</h3>
                <p className="text-blue-50 mb-4">
                  Submit a competitive quote with your pricing and delivery timeline.
                </p>
                <button
                  onClick={() => setShowQuoteModal(true)}
                  disabled={hasQuoted}
                  className="w-full px-4 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {hasQuoted ? 'Quote Submitted' : 'Send Quote Now'}
                </button>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Quotes</span>
                  <span className="text-lg font-semibold text-gray-900">{quotes.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Average Price</span>
                  <span className="text-lg font-semibold text-green-600">
                    {quotes.length > 0
                      ? `$${(quotes.reduce((sum, q) => sum + q.price, 0) / quotes.length).toFixed(2)}`
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Lowest Quote</span>
                  <span className="text-lg font-semibold text-green-600">
                    {quotes.length > 0 ? `$${Math.min(...quotes.map((q) => q.price))}` : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Views</span>
                  <span className="text-lg font-semibold text-gray-900">{design.view_count}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit Your Quote</h2>

              <form onSubmit={handleSubmitQuote} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (USD)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={quoteForm.price}
                      onChange={(e) => setQuoteForm({ ...quoteForm, price: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1500.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Time (Days)
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      min="1"
                      required
                      value={quoteForm.delivery_days}
                      onChange={(e) => setQuoteForm({ ...quoteForm, delivery_days: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="14"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feasibility Assessment
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setQuoteForm({ ...quoteForm, feasibility: 'feasible' })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        quoteForm.feasibility === 'feasible'
                          ? 'border-green-600 bg-green-50 text-green-700'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <CheckCircle className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Feasible</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteForm({ ...quoteForm, feasibility: 'challenging' })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        quoteForm.feasibility === 'challenging'
                          ? 'border-yellow-600 bg-yellow-50 text-yellow-700'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <FileText className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Challenging</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteForm({ ...quoteForm, feasibility: 'not-feasible' })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        quoteForm.feasibility === 'not-feasible'
                          ? 'border-red-600 bg-red-50 text-red-700'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <XCircle className="w-5 h-5 mx-auto mb-1" />
                      <span className="text-xs">Not Feasible</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    value={quoteForm.message}
                    onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your capabilities, materials available, and any special considerations..."
                  />
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2" />
                        Submit Quote
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuoteModal(false)}
                    className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
