import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload, Settings, Shield, Zap, Globe, Cpu } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

// Use the generated hero image (assuming it's placed in public or imported)
// For now, using a placeholder URL that points to the concept
const HERO_IMAGE = "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&q=80&w=2070";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-industrial-900 text-industrial-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={HERO_IMAGE}
            alt="Industrial Workshop"
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-industrial-900/80 via-industrial-900/50 to-industrial-900" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
              Precision Manufacturing <br />
              <span className="text-accent-orange">On Demand</span>
            </h1>
            <p className="mt-6 text-xl text-industrial-300">
              Connect with elite manufacturers for CNC machining, 3D printing, and rapid prototyping. 
              Professional grade hardware, delivered to your spec.
            </p>
            <div className="mt-10 flex gap-4">
              <Link to="/marketplace">
                <Button size="lg" className="group">
                  Start Prototyping
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Button variant="outline" size="lg">
                View Capabilities
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="bg-industrial-800 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Industrial Grade Infrastructure
            </h2>
            <p className="mt-4 text-lg text-industrial-400">
              Built for engineers, designers, and manufacturers who demand precision.
            </p>
          </div>

          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="p-8">
              <div className="mb-4 inline-flex rounded-lg bg-accent-orange/10 p-3 text-accent-orange">
                <Upload className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-white">Instant Quotes</h3>
              <p className="text-industrial-400">
                Upload your CAD files (STL, OBJ, STEP) and get AI-driven cost estimates in seconds.
              </p>
            </Card>

            <Card className="p-8">
              <div className="mb-4 inline-flex rounded-lg bg-blue-500/10 p-3 text-blue-500">
                <Settings className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-white">Advanced Machining</h3>
              <p className="text-industrial-400">
                Access 5-axis CNC, industrial SLA/SLS 3D printing, and injection molding.
              </p>
            </Card>

            <Card className="p-8">
              <div className="mb-4 inline-flex rounded-lg bg-green-500/10 p-3 text-green-500">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-white">IP Protection</h3>
              <p className="text-industrial-400">
                Military-grade encryption and strict NDAs ensure your designs remain secure.
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="bg-industrial-900 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
            <Card className="col-span-1 row-span-2 flex flex-col justify-between p-8 lg:col-span-2">
              <div>
                <h3 className="text-2xl font-bold text-white">Global Network</h3>
                <p className="mt-2 text-industrial-400">
                  Access manufacturers across 50+ countries. From local machine shops to industrial giants.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-center">
                <Globe className="h-48 w-48 text-industrial-700 opacity-50" />
              </div>
            </Card>

            <Card className="col-span-1 p-8">
              <Zap className="mb-4 h-8 w-8 text-yellow-500" />
              <div className="text-3xl font-bold text-white">24h</div>
              <div className="text-sm text-industrial-400">Fastest Turnaround</div>
            </Card>

            <Card className="col-span-1 p-8">
              <Cpu className="mb-4 h-8 w-8 text-purple-500" />
              <div className="text-3xl font-bold text-white">±0.01mm</div>
              <div className="text-sm text-industrial-400">Precision Tolerance</div>
            </Card>

            <Card className="col-span-1 lg:col-span-2 p-8 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Material Library</h3>
                <p className="text-industrial-400">Aluminum, Titanium, ABS, Nylon, and more.</p>
              </div>
              <Button variant="secondary">Browse Materials</Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
