
import { ArrowRight, Upload, Search, MessageSquare, Truck, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function HowItWorks() {
  const steps = [
    {
      icon: Upload,
      title: 'Upload Your Design',
      description: 'Share your CAD files, technical drawings, or sketches. Specify materials, quantities, and requirements.',
    },
    {
      icon: Search,
      title: 'Connect with Manufacturers',
      description: 'Our AI matches you with verified manufacturers who have the right capabilities for your project.',
    },
    {
      icon: MessageSquare,
      title: 'Compare Quotes',
      description: 'Receive competitive quotes. Chat directly with manufacturers to clarify details and negotiate terms.',
    },
    {
      icon: CheckCircle,
      title: 'Production & Quality',
      description: 'Track production progress. Payments are held in escrow until you verify the quality of the delivered parts.',
    },
    {
      icon: Truck,
      title: 'Delivery',
      description: 'Receive your custom parts. We handle logistics and customs to ensure smooth delivery to your door.',
    },
  ];

  return (
    <div className="min-h-screen bg-industrial-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">How BoltMarket Works</h1>
          <p className="text-xl text-orange-600 max-w-2xl mx-auto">
            From design to delivery, we streamline the custom manufacturing process.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-3 lg:gap-8 mb-16">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 h-full hover:shadow-md transition-shadow">
                <div className="absolute -top-6 left-8 bg-accent-orange text-white w-12 h-12 rounded-lg flex items-center justify-center shadow-lg">
                  <step.icon className="w-6 h-6" />
                </div>
                <div className="mt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                  <ArrowRight className="w-8 h-8 text-gray-300" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-industrial-900 rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to start your project?</h2>
          <p className="text-industrial-300 mb-8 max-w-2xl mx-auto">
            Join thousands of engineers and businesses building the future with BoltMarket.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/marketplace">
              <Button size="lg" className="w-full sm:w-auto">
                Browse Marketplace
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
