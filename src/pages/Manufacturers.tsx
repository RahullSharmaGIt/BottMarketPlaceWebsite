
import { Search, MapPin, Star, Shield, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function Manufacturers() {
  // Placeholder data for manufacturers
  const manufacturers = [
    {
      id: 1,
      name: 'Precision Machining Co.',
      location: 'Detroit, MI',
      rating: 4.9,
      verified: true,
      specialties: ['CNC Machining', 'Turning', 'Milling'],
      description: 'Specializing in high-precision aerospace and automotive components.',
    },
    {
      id: 2,
      name: 'Global Fabrication Ltd.',
      location: 'Shenzhen, China',
      rating: 4.7,
      verified: true,
      specialties: ['Injection Molding', '3D Printing', 'Rapid Prototyping'],
      description: 'Full-service manufacturing partner for consumer electronics and plastic parts.',
    },
    {
      id: 3,
      name: 'EuroMetal Works',
      location: 'Munich, Germany',
      rating: 4.8,
      verified: true,
      specialties: ['Sheet Metal', 'Laser Cutting', 'Welding'],
      description: 'Expert craftsmanship in custom metal fabrication and finishing.',
    },
  ];

  return (
    <div className="min-h-screen bg-industrial-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white-900">Find Manufacturers</h1>
            <p className="text-orange-600 mt-1">Connect with verified suppliers for your production needs.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, capability, or location..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-orange/50"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {manufacturers.map((manufacturer) => (
            <div key={manufacturer.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      {manufacturer.name}
                      {manufacturer.verified && (
                        <Shield className="w-4 h-4 text-blue-500" fill="currentColor" />
                      )}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {manufacturer.location}
                    </div>
                  </div>
                  <div className="flex items-center bg-yellow-50 px-2 py-1 rounded text-yellow-700 text-sm font-medium">
                    <Star className="w-3 h-3 mr-1 fill-current" />
                    {manufacturer.rating}
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {manufacturer.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {manufacturer.specialties.map((specialty, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                      {specialty}
                    </span>
                  ))}
                </div>

                <Button className="w-full">View Profile</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
